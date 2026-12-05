import os
import re
import json
import sqlite3
from flask import Flask, render_template, request, jsonify

try:
    from docx import Document
    HAS_DOCX = True
except ImportError:
    HAS_DOCX = False

app = Flask(__name__)
DB_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "royal_dice.db")
ADMIN_PIN = os.environ.get("ADMIN_PIN", "ROYAL2026")


def init_db():
    conn = sqlite3.connect(DB_PATH)
    conn.execute(
        """
        CREATE TABLE IF NOT EXISTS app_state (
            id INTEGER PRIMARY KEY CHECK (id = 1),
            payload TEXT NOT NULL
        )
        """
    )
    conn.commit()
    conn.close()


def parse_english_exam_text(raw_text: str, filename: str):
    """Tách câu hỏi A/B/C/D và ghép bảng đáp án kiểu 1.A 2.B 3.C hoặc 1A 2B 3C."""
    letter_map = {"A": 0, "B": 1, "C": 2, "D": 3}
    parsed = []

    # 1. Tìm bảng đáp án ở cuối đề
    answer_key_map = {}
    header_match = re.search(
        r"(?:ĐÁP\s*ÁN|ANSWER\s*KEY|BẢNG\s*ĐÁP\s*ÁN|KEY)\s*[:\-]?",
        raw_text,
        flags=re.IGNORECASE,
    )
    if header_match and header_match.start() > len(raw_text) * 0.35:
        question_section = raw_text[: header_match.start()]
        answer_section = raw_text[header_match.start() :]
    else:
        question_section = raw_text
        answer_section = raw_text[len(raw_text) // 2 :]

    for m in re.finditer(
        r"(\d{1,3})\s*[\.\-\):]?\s*([A-D])(?=[\s,;|\t\d\.]|$)",
        answer_section,
        flags=re.IGNORECASE,
    ):
        q_num = int(m.group(1))
        ans_char = m.group(2).upper()
        if q_num > 0 and ans_char in letter_map:
            answer_key_map[q_num] = letter_map[ans_char]

    # 2. Tách từng câu hỏi: Câu 1:, Question 1., 1., 1)
    normalized = question_section.replace("\r\n", "\n")
    markers = list(
        re.finditer(
            r"(?:^|\n)\s*(?:Câu|Question|Bài)?\s*(\d{1,3})\s*[\.\):\-]\s+",
            normalized,
            flags=re.IGNORECASE,
        )
    )

    for i, cur in enumerate(markers):
        q_num = int(cur.group(1))
        next_start = markers[i + 1].start() if i + 1 < len(markers) else len(normalized)
        block = normalized[cur.end() : next_start].strip()

        opt_matches = list(
            re.finditer(
                r"(?:^|\s|\n)([A-D])[\.\)]\s+([\s\S]*?)(?=(?:\s|\n)[A-D][\.\)]\s+|(?:\s|\n)(?:Đáp án|Key|Giải thích)\s*:|$)",
                block,
                flags=re.IGNORECASE,
            )
        )
        if not opt_matches:
            continue

        opts = [None, None, None, None]
        first_opt_pos = opt_matches[0].start()
        for om in opt_matches:
            idx = letter_map[om.group(1).upper()]
            opts[idx] = re.sub(r"\s+", " ", om.group(2)).strip()

        clean_opts = [o for o in opts if o]
        if first_opt_pos > 0 and len(clean_opts) >= 2:
            q_text = re.sub(r"\s+", " ", block[:first_opt_pos]).strip()
            inline_ans = re.search(
                r"(?:Đáp\s*án|Answer|Key)\s*[:\-]?\s*([A-D])",
                block,
                flags=re.IGNORECASE,
            )
            ans_idx = (
                letter_map[inline_ans.group(1).upper()]
                if inline_ans
                else answer_key_map.get(q_num)
            )
            if q_text and isinstance(ans_idx, int) and 0 <= ans_idx < len(clean_opts):
                parsed.append(
                    {
                        "q": q_text,
                        "options": clean_opts,
                        "answer": ans_idx,
                        "explain": f"Câu {q_num} (từ file {filename}) — Đáp án khớp tự động bởi Python.",
                        "grammar": os.path.splitext(filename)[0],
                    }
                )
    return parsed


@app.route("/")
def index():
    return render_template("index.html")


@app.route("/api/state", methods=["GET", "POST"])
def api_state():
    conn = sqlite3.connect(DB_PATH)
    if request.method == "POST":
        payload = request.get_json(silent=True)
        if not isinstance(payload, dict):
            conn.close()
            return jsonify({"ok": False, "error": "Invalid JSON"}), 400
        conn.execute(
            "INSERT OR REPLACE INTO app_state (id, payload) VALUES (1, ?)",
            (json.dumps(payload, ensure_ascii=False),),
        )
        conn.commit()
        conn.close()
        return jsonify({"ok": True})

    row = conn.execute("SELECT payload FROM app_state WHERE id = 1").fetchone()
    conn.close()
    if row:
        return jsonify(json.loads(row[0]))
    return jsonify({})


@app.route("/api/admin/verify", methods=["POST"])
def api_admin_verify():
    body = request.get_json(silent=True) or {}
    pin = str(body.get("pin", "")).strip()
    return jsonify({"ok": pin == ADMIN_PIN})


@app.route("/api/upload-docx", methods=["POST"])
def api_upload_docx():
    if not HAS_DOCX:
        return jsonify(
            {
                "ok": False,
                "error": "Chưa cài thư viện python-docx. Hãy chạy: pip install python-docx",
            }
        ), 500

    uploaded = request.files.get("file")
    if not uploaded or not uploaded.filename:
        return jsonify({"ok": False, "error": "Chưa chọn file Word (.docx)"}), 400

    doc = Document(uploaded)
    chunks = []
    # Đọc toàn bộ đoạn văn bản
    for p in doc.paragraphs:
        if p.text.strip():
            chunks.append(p.text.strip())
    # Đọc toàn bộ bảng trong Word (nơi thường chứa bảng đáp án 1.A 2.B 3.C)
    for table in doc.tables:
        for row in table.rows:
            row_cells = [cell.text.strip() for cell in row.cells if cell.text.strip()]
            if row_cells:
                chunks.append(" ".join(row_cells))

    raw_text = "\n".join(chunks)
    questions = parse_english_exam_text(raw_text, uploaded.filename)
    return jsonify({"ok": True, "count": len(questions), "questions": questions})
init_db()

if __name__ == "__main__":
    init_db()
    port = int(os.environ.get("PORT", 5000))
    print(f"=== ROYAL DICE PYTHON SERVER DANG CHAY TAI: http://127.0.0.1:{port} ===")
    app.run(host="0.0.0.0", port=port, debug=True)
