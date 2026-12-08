# ROYAL DICE V2.2

## Nâng cấp trong V2.2
- Math Academy có ba mức độ: dễ, trung bình, khó.
- Lưu thống kê số câu đúng, sai và hết giờ.
- Bộ đếm thời gian được dừng khi chuyển câu, đóng học viện hoặc rời trang; dùng token để tránh interval cũ tiếp tục chạy.
- Kiểm tra dữ liệu số chặt chẽ hơn trước khi chấm.
- Câu hỏi có lời giải từng bước; Admin có thể thêm, sửa, xóa, bật/tắt câu hỏi Toán.
- Có thể tạo chuyên đề Toán mới bằng cách nhập tên chuyên đề khi thêm câu hỏi; chuyên đề có câu hỏi đang bật sẽ tự xuất hiện trong danh sách Math Academy.
- English Academy được bổ sung câu hỏi trắc nghiệm từ vựng TOEIC theo chủ đề và collocations/fixed expressions.

## Cài đặt trên Windows
1. Cài Python 3.10 trở lên.
2. Mở CMD/PowerShell tại thư mục dự án.
3. Chạy: `py -m pip install -r requirements.txt`
4. Chạy: `py app.py`
5. Mở `http://127.0.0.1:5000` trên trình duyệt.

## Cấu trúc thư mục
- `app.py`: Flask backend.
- `templates/index.html`: giao diện HTML.
- `static/app.js`: logic game và hai học viện.
- `static/style.css`: giao diện.

## Lưu ý
Dữ liệu cũ trên trình duyệt được giữ khi cập nhật cùng origin và cùng `localStorage`. Hãy sao lưu dữ liệu trước khi thay file. Bản này đã được kiểm tra cú pháp JavaScript và Python; chưa chạy kiểm thử giao diện trong trình duyệt ở môi trường đóng gói này.
