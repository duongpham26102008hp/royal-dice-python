/* ==========================================================================
   ROYAL DICE V2.1 — MODULAR ARCHITECTURE
   1. Data & Migration (giữ nguyên toàn bộ ROYAL DICE V2.0 + mở rộng V2.1)
   2. Unified Currency & Transaction Engine (data.balance duy nhất, đơn vị $)
   3. Three Academies (English, History, Math Auto-Generator)
   4. Daily Quest & Main Quest Engine
   5. Royal Admin Panel (CRUD, JSON/CSV Import, Config, Audit Logs)
   ========================================================================== */

const STORAGE_KEY = 'royalDiceV2';

function todayKey(){
 const d = new Date();
 return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
}

/* --- DEFAULT CONTENT LIBRARIES (CÓ THỂ SỬA / THÊM TRONG ADMIN PANEL) --- */
const DEFAULT_REWARD_CONFIG = {
 vocab5: 20,        // Học 5 từ vựng -> 20 $
 quiz10: 30,        // Trả lời đúng 10 câu -> 30 $
 lessonComplete: 50,// Hoàn thành bài học -> 50 $
 dailyBonus: 100,   // Hoàn thành Daily Quest đặc biệt -> 100 $
 mainChapter1: 300, // Hoàn thành Main Quest Chương 1 -> 300 $
 mainChapter2: 500,
 mainChapter3: 1000
};

const DEFAULT_VOCAB = [
 {id:'v1',word:'negotiate',ipa:'/nɪˈɡəʊʃieɪt/',pos:'verb',meaning:'đàm phán, thương lượng',example:'We need to negotiate the contract terms carefully.',exampleVi:'Chúng ta cần đàm phán kỹ các điều khoản hợp đồng.',level:'Intermediate',topic:'Kinh doanh',active:true},
 {id:'v2',word:'itinerary',ipa:'/aɪˈtɪnərəri/',pos:'noun',meaning:'lịch trình chuyến đi',example:'Our itinerary includes three days in Hanoi.',exampleVi:'Lịch trình của chúng tôi bao gồm ba ngày ở Hà Nội.',level:'Intermediate',topic:'Du lịch',active:true},
 {id:'v3',word:'algorithm',ipa:'/ˈælɡərɪðəm/',pos:'noun',meaning:'thuật toán',example:'This search algorithm processes millions of records per second.',exampleVi:'Thuật toán tìm kiếm này xử lý hàng triệu bản ghi mỗi giây.',level:'Upper Intermediate',topic:'Công nghệ',active:true},
 {id:'v4',word:'curriculum',ipa:'/kəˈrɪkjələm/',pos:'noun',meaning:'chương trình giảng dạy',example:'English is a compulsory subject in the national curriculum.',exampleVi:'Tiếng Anh là môn học bắt buộc trong chương trình quốc gia.',level:'Intermediate',topic:'Giáo dục',active:true},
 {id:'v5',word:'collaborate',ipa:'/kəˈlæbəreɪt/',pos:'verb',meaning:'cộng tác, hợp tác',example:'Two departments collaborated on the new product launch.',exampleVi:'Hai phòng ban đã hợp tác trong đợt ra mắt sản phẩm mới.',level:'Intermediate',topic:'Công việc',active:true},
 {id:'v6',word:'authentic',ipa:'/ɔːˈθentɪk/',pos:'adj',meaning:'xác thực, chính thống',example:'The museum displays authentic artifacts from the Tran Dynasty.',exampleVi:'Bảo tàng trưng bày các hiện vật xác thực từ thời nhà Trần.',level:'Upper Intermediate',topic:'Học thuật',active:true},
 {id:'v7',word:'compliment',ipa:'/ˈkɒmplɪmənt/',pos:'noun/verb',meaning:'lời khen ngợi',example:'She received many compliments on her presentation.',exampleVi:'Cô ấy nhận được nhiều lời khen về bài thuyết trình.',level:'Elementary',topic:'Giao tiếp hàng ngày',active:true},
 {id:'v8',word:'sustainable',ipa:'/səˈsteɪnəbl/',pos:'adj',meaning:'bền vững',example:'Solar power is a sustainable source of energy.',exampleVi:'Năng lượng mặt trời là nguồn năng lượng bền vững.',level:'Advanced',topic:'Đời sống',active:true},
 {id:'v9',word:'resilient',ipa:'/rɪˈzɪliənt/',pos:'adj',meaning:'kiên cường, hồi phục nhanh',example:'Small businesses proved remarkably resilient during the crisis.',exampleVi:'Các doanh nghiệp nhỏ tỏ ra kiên cường đáng kể trong khủng hoảng.',level:'Advanced',topic:'Kinh doanh',active:true},
 {id:'v10',word:'fluent',ipa:'/ˈfluːənt/',pos:'adj',meaning:'trôi chảy, lưu loát',example:'He is fluent in both Vietnamese and English.',exampleVi:'Anh ấy thông thạo cả tiếng Việt và tiếng Anh.',level:'Beginner',topic:'Giao tiếp hàng ngày',active:true}
];

const DEFAULT_ENGLISH_QUESTIONS = [
 {id:'eq1',type:'mcq',grammar:'Thì hiện tại đơn',level:'Beginner',q:'She _____ to the library every Sunday morning.',options:['go','goes','going','gone'],answer:1,explain:'Chủ ngữ "She" là ngôi thứ 3 số ít ở thì hiện tại đơn (dấu hiệu: every Sunday) nên động từ "go" thêm "-es" thành "goes".',active:true},
 {id:'eq2',type:'mcq',grammar:'Câu điều kiện',level:'Intermediate',q:'If I _____ enough money, I would buy that classic watch.',options:['have','had','will have','having'],answer:1,explain:'Câu điều kiện loại 2 diễn tả giả định không có thật ở hiện tại: If + S + V2/ed (had), S + would + V-inf.',active:true},
 {id:'eq3',type:'mcq',grammar:'Các thì hoàn thành',level:'Intermediate',q:'They _____ in this city since 2018.',options:['lived','live','have lived','are living'],answer:2,explain:'Dấu hiệu "since 2018" (kể từ năm 2018 đến hiện tại) dùng thì hiện tại hoàn thành: have/has + V3/ed ("have lived").',active:true},
 {id:'eq4',type:'mcq',grammar:'Câu bị động',level:'Intermediate',q:'The new bridge _____ by engineers next year.',options:['will build','will be built','is building','built'],answer:1,explain:'Chủ ngữ "The new bridge" chịu tác động của hành động xây dựng ở tương lai ("next year") nên dùng bị động thì tương lai đơn: will be + V3/ed ("will be built").',active:true},
 {id:'eq5',type:'mcq',grammar:'Mệnh đề quan hệ',level:'Upper Intermediate',q:'The scholar _____ research won the royal prize is from Hanoi.',options:['who','whom','whose','which'],answer:2,explain:'"whose" là đại từ quan hệ chỉ sự sở hữu đứng trước danh từ "research" (nghiên cứu của học giả đó).',active:true},
 {id:'eq6',type:'fill',grammar:'Giới từ',level:'Elementary',q:'Điền giới từ đúng: He is very interested _____ world history.',answerText:'in',explain:'Cấu trúc cố định: "to be interested in + N/V-ing" (quan tâm, hứng thú với điều gì).',active:true},
 {id:'eq7',type:'mcq',grammar:'Tìm lỗi sai trong câu',level:'Upper Intermediate',q:'Tìm lỗi sai: \"Each of the students have submitted their essay on time.\"',options:['Each of','the students','have submitted','on time'],answer:2,explain:'Chủ ngữ chính là \"Each\" (số ít), vì vậy động từ phải chia số ít là \"has submitted\" thay vì \"have submitted\".',active:true},
 {id:'toeic_v1',type:'mcq',grammar:'TOEIC Vocabulary – Business',level:'Beginner',q:'The company will _____ a new branch in Singapore next year.',options:['establish','attend','reserve','deliver'],answer:0,explain:'Establish = thành lập. Cụm establish a branch nghĩa là thành lập chi nhánh.',active:true},
 {id:'toeic_v2',type:'mcq',grammar:'TOEIC Vocabulary – Office',level:'Intermediate',q:'Please _____ the attached document before the meeting.',options:['review','repair','recruit','replace'],answer:0,explain:'Review a document = xem xét/đọc rà soát tài liệu trước cuộc họp.',active:true},
 {id:'toeic_v3',type:'mcq',grammar:'TOEIC Vocabulary – Travel',level:'Beginner',q:'Passengers should arrive at the airport at least two hours _____ departure.',options:['before','among','during','until'],answer:0,explain:'Before departure = trước giờ khởi hành. Departure là danh từ: sự khởi hành.',active:true},
 {id:'toeic_v4',type:'mcq',grammar:'TOEIC Vocabulary – Finance',level:'Intermediate',q:'The finance department will _____ the annual budget next week.',options:['finalize','commute','decorate','operate'],answer:0,explain:'Finalize the budget = hoàn tất/chốt ngân sách.',active:true},
 {id:'toeic_v5',type:'mcq',grammar:'TOEIC Vocabulary – Recruitment',level:'Intermediate',q:'Applicants must submit a _____ resume with their application.',options:['current','recently','currently','currency'],answer:0,explain:'Current là tính từ, bổ nghĩa cho resume. Current resume = sơ yếu lý lịch cập nhật/hiện tại.',active:true},
 {id:'toeic_v6',type:'mcq',grammar:'TOEIC Vocabulary – Customer Service',level:'Intermediate',q:'We apologize for any _____ caused by the delayed shipment.',options:['inconvenience','convenient','inconveniently','convenience'],answer:0,explain:'Sau any cần danh từ. Inconvenience = sự bất tiện; cụm common: apologize for any inconvenience.',active:true},
 {id:'toeic_c1',type:'mcq',grammar:'TOEIC Collocations – Meetings',level:'Beginner',q:'The director will _____ a meeting to discuss the proposal.',options:['hold','make','do','take'],answer:0,explain:'Hold a meeting = tổ chức/cuộc họp. Đây là collocation thường gặp trong TOEIC.',active:true},
 {id:'toeic_c2',type:'mcq',grammar:'TOEIC Collocations – Business',level:'Intermediate',q:'Our company is looking forward to _____ a long-term partnership.',options:['establish','establishing','established','establishment'],answer:1,explain:'Look forward to + V-ing/N. Vì vậy chọn establishing.',active:true},
 {id:'toeic_c3',type:'mcq',grammar:'TOEIC Fixed Expressions – Workplace',level:'Intermediate',q:'All employees are required to _____ the deadline.',options:['meet','reach to','make','arrive'],answer:0,explain:'Meet a deadline = hoàn thành đúng hạn. Không dùng make/arrive a deadline.',active:true},
 {id:'toeic_c4',type:'mcq',grammar:'TOEIC Collocations – Reports',level:'Intermediate',q:'The marketing team will _____ a detailed report on sales trends.',options:['prepare','pay','attend','depend'],answer:0,explain:'Prepare a report = chuẩn bị/lập báo cáo.',active:true},
 {id:'toeic_c5',type:'mcq',grammar:'TOEIC Fixed Expressions – Communication',level:'Advanced',q:'If you have any questions, please do not hesitate to _____ us.',options:['contact','contacting','contacted','to contacting'],answer:0,explain:'Do not hesitate to + động từ nguyên mẫu. Contact us = liên hệ với chúng tôi.',active:true}
];

const DEFAULT_HISTORY_CONTENT = {
 'Việt Nam': {
  topics:['Thời kỳ dựng nước','Nhà Lý','Nhà Trần','Nhà Lê','Nhà Nguyễn','Các cuộc kháng chiến'],
  readings:[
   {
    id:'hr_vn1',topic:'Nhà Trần',title:'Ba lần kháng chiến chống quân Nguyên – Mông (1258–1288)',
    status:'verified',
    source:'Đại Việt Sử Ký Toàn Thư; Viện Sử học Việt Nam',
    summary:'Dưới sự lãnh đạo của các vua Trần và Quốc công Tiết chế Trần Hưng Đạo, quân dân Đại Việt đã ba lần đánh bại đế quốc Nguyên – Mông hùng mạnh vào các năm 1258, 1285 và 1288, đỉnh cao là chiến thắng Bạch Đằng năm 1288.',
    timeline:[
     {year:'1258',event:'Kháng chiến lần thứ nhất – Chiến thắng Đông Bộ Đầu.'},
     {year:'1285',event:'Hội nghị Diên Hồng; chiến thắng Chương Dương, Hàm Tử, Tây Kết.'},
     {year:'1288',event:'Trận địa cọc trên sông Bạch Đằng tiêu diệt thủy quân Ô Mã Nhi.'}
    ],
    figures:[{name:'Trần Quốc Tuấn (Hưng Đạo Đại Vương)',role:'Tổng chỉ huy quân đội Đại Việt, tác giả Hịch tướng sĩ và Binh thư yếu lược.'}]
   },
   {
    id:'hr_vn2',topic:'Thời kỳ dựng nước',title:'Niên đại và quy mô nhà nước Văn Lang – Âu Lạc',
    status:'debate',
    source:'Khảo cổ học văn hóa Đông Sơn & Truyền thuyết Hồng Bàng',
    summary:'Sự tồn tại của nền văn minh Đông Sơn rực rỡ đã được khảo cổ học xác nhận rộng rãi. Tuy nhiên, con số chính xác về 18 đời Hùng Vương hay mốc thời gian khởi đầu cụ thể vẫn là chủ đề được các nhà sử học tiếp tục đối chiếu giữa truyền thuyết dân gian và tư liệu khảo cổ.',
    timeline:[
     {year:'~Thế kỷ VII TCN',event:'Hình thành nhà nước Văn Lang gắn với văn hóa Đông Sơn.'},
     {year:'~Thế kỷ III TCN',event:'Thục Phán lập nước Âu Lạc, xây thành Cổ Loa.'}
    ],
    figures:[{name:'An Dương Vương (Thục Phán)',role:'Người hợp nhất Âu Việt và Lạc Việt, xây dựng kinh đô Cổ Loa.'}]
   }
  ],
  questions:[
   {id:'hq_vn1',q:'Chiến thắng Bạch Đằng năm 1288 do ai trực tiếp chỉ huy trận địa cọc?',options:['Lý Thường Kiệt','Ngô Quyền','Trần Hưng Đạo','Lê Lợi'],answer:2,explain:'Năm 1288, Hưng Đạo Đại Vương Trần Quốc Tuấn đã bố trí trận địa cọc ngầm trên sông Bạch Đằng, đánh tan đạo thủy quân của Ô Mã Nhi.',active:true},
   {id:'hq_vn2',q:'Đúng hay Sai: Bộ luật Hồng Đức được ban hành dưới triều đại nhà Lý.',options:['Đúng','Sai'],answer:1,explain:'Sai. Quốc triều hình luật (thường gọi là Luật Hồng Đức) được ban hành dưới thời vua Lê Thánh Tông (triều Hậu Lê, thế kỷ XV).',active:true},
   {id:'hq_vn3',q:'Kinh đô Thăng Long được vua Lý Thái Tổ dời từ Hoa Lư về vào năm nào?',options:['1009','1010','1054','1070'],answer:1,explain:'Năm 1010, vua Lý Thái Tổ ban Chiếu dời đô, chuyển kinh đô từ Hoa Lư ra thành Đại La và đổi tên thành Thăng Long.',active:true}
  ]
 },
 'Trung Quốc': {
  topics:['Thời kỳ cổ đại','Nhà Tần','Nhà Hán','Nhà Đường','Nhà Tống','Nhà Minh','Nhà Thanh'],
  readings:[
   {
    id:'hr_cn1',topic:'Nhà Hán',title:'Con đường Tơ lụa thời Tây Hán',
    status:'verified',
    source:'Sử ký Tư Mã Thiên; Hán Thư',
    summary:'Vào thế kỷ II TCN, Hán Vũ Đế cử Trương Khiên đi sứ Tây Vực, mở ra mạng lưới giao thương kết nối Trường An với Trung Á, Ba Tư và Địa Trung Hải, thúc đẩy trao đổi hàng hóa và văn hóa Đông – Tây.',
    timeline:[
     {year:'221 TCN',event:'Tần Thủy Hoàng thống nhất Trung Hoa, chuẩn hóa chữ viết và đo lường.'},
     {year:'138 TCN',event:'Trương Khiên bắt đầu chuyến đi sứ Tây Vực lần thứ nhất.'}
    ],
    figures:[{name:'Trương Khiên',role:'Nhà ngoại giao, nhà thám hiểm thời Tây Hán mở đường thông thương Tây Vực.'}]
   }
  ],
  questions:[
   {id:'hq_cn1',q:'Ai là người có công đầu trong việc khai thông tuyến đường nối liền Trung Hoa với Tây Vực thời Tây Hán?',options:['Tư Mã Thiên','Trương Khiên','Trịnh Hòa','Khổng Tử'],answer:1,explain:'Trương Khiên được Hán Vũ Đế cử đi sứ Tây Vực năm 138 TCN, đặt nền móng cho Con đường Tơ lụa.',active:true},
   {id:'hq_cn2',q:'Phát minh nào sau đây KHÔNG nằm trong "Tứ đại phát minh" của Trung Hoa cổ – trung đại?',options:['La bàn','Thuốc súng','Giấy','Động cơ hơi nước'],answer:3,explain:'Tứ đại phát minh gồm: Kỹ thuật làm giấy, Kỹ thuật in, Thuốc súng và La bàn. Động cơ hơi nước gắn với Cách mạng công nghiệp ở Anh.',active:true}
  ]
 },
 'Nga': {
  topics:['Nước Nga cổ','Đế quốc Nga','Cách mạng Nga','Liên Xô','Liên bang Nga hiện đại'],
  readings:[
   {
    id:'hr_ru1',topic:'Đế quốc Nga',title:'Cải cách của Pyotr Đại đế và hiện đại hóa nước Nga',
    status:'verified',
    source:'Lịch sử Đế quốc Nga (Viện Hàn lâm Khoa học Nga)',
    summary:'Cuối thế kỷ XVII – đầu thế kỷ XVIII, Sa hoàng Pyotr I (Pyotr Đại đế) tiến hành cải cách toàn diện về quân sự, hải quân, hành chính, giáo dục và xây dựng cố đô Saint Petersburg bên bờ biển Baltic.',
    timeline:[
     {year:'1703',event:'Khởi công xây dựng thành phố Saint Petersburg.'},
     {year:'1917',event:'Cách mạng Tháng Hai và Cách mạng Tháng Mười tại Nga.'}
    ],
    figures:[{name:'Pyotr I (Pyotr Đại đế)',role:'Sa hoàng đặt nền móng hải quân và cải cách hiện đại hóa nước Nga.'}]
   }
  ],
  questions:[
   {id:'hq_ru1',q:'Thành phố nào được Pyotr Đại đế xây dựng năm 1703 làm "cửa sổ nhìn ra châu Âu"?',options:['Moskva','Saint Petersburg','Novgorod','Kazan'],answer:1,explain:'Năm 1703, Pyotr Đại đế cho xây dựng Saint Petersburg bên bờ biển Baltic và đặt làm thủ đô mới của Đế quốc Nga.',active:true},
   {id:'hq_ru2',q:'Ai là nhà du hành vũ trụ đầu tiên của Liên Xô và nhân loại bay vào không gian năm 1961?',options:['Yuri Gagarin','Neil Armstrong','Alexei Leonov','Valentina Tereshkova'],answer:0,explain:'Ngày 12/4/1961, phi hành gia Liên Xô Yuri Gagarin trên tàu Vostok 1 trở thành người đầu tiên bay vào vũ trụ.',active:true}
  ]
 },
 'Anh': {
  topics:['Thời kỳ Anglo-Saxon','Các triều đại Anh','Cách mạng công nghiệp','Đế quốc Anh','Lịch sử Anh hiện đại'],
  readings:[
   {
    id:'hr_uk1',topic:'Cách mạng công nghiệp',title:'Cách mạng Công nghiệp tại Anh (Thế kỷ XVIII – XIX)',
    status:'verified',
    source:'British History Archives; Royal Society',
    summary:'Khởi phát tại Anh từ giữa thế kỷ XVIII nhờ tích lũy tư bản, tài nguyên than – sắt và các phát minh kỹ thuật như máy kéo sợi Jenny và động cơ hơi nước cải tiến của James Watt, chuyển dịch nền sản xuất từ thủ công sang cơ khí hóa.',
    timeline:[
     {year:'1215',event:'Vua John ký Đại Hiến chương Magna Carta.'},
     {year:'1769',event:'James Watt nhận bằng sáng chế cải tiến động cơ hơi nước.'}
    ],
    figures:[{name:'James Watt',role:'Nhà phát minh người Scotland cải tiến động cơ hơi nước, thúc đẩy Cách mạng Công nghiệp.'}]
   }
  ],
  questions:[
   {id:'hq_uk1',q:'Văn kiện lịch sử nào được ký tại Anh năm 1215 nhằm giới hạn quyền lực của nhà vua?',options:['Magna Carta','Bill of Rights','Petition of Right','Act of Union'],answer:0,explain:'Magna Carta (Đại Hiến chương) năm 1215 là nền tảng quan trọng cho truyền thống pháp quyền và nghị viện Anh.',active:true},
   {id:'hq_uk2',q:'Quốc gia nào là nơi khởi phát đầu tiên của Cách mạng Công nghiệp vào nửa sau thế kỷ XVIII?',options:['Pháp','Đức','Anh','Hoa Kỳ'],answer:2,explain:'Nước Anh hội tụ đủ điều kiện về vốn, nhân công, tài nguyên than sắt và phát minh kỹ thuật nên là nơi khởi phát Cách mạng Công nghiệp.',active:true}
  ]
 }
};

/* --- DAILY & MAIN QUEST DEFINITIONS --- */
const DEFAULT_DAILY_QUESTS = [
 {id:'dq_vocab5',icon:'📘',title:'Học 5 từ mới',desc:'Hoàn thành đánh dấu đã học 5 từ vựng trong English Academy.',metric:'vocabLearned',target:5,rewardKey:'vocab5',xp:15},
 {id:'dq_gram10',icon:'✍️',title:'Luyện ngữ pháp & tiếng Anh',desc:'Trả lời đúng 10 câu hỏi tiếng Anh.',metric:'englishCorrect',target:10,rewardKey:'quiz10',xp:20},
 {id:'dq_hist10',icon:'🏺',title:'Nhà sử học',desc:'Trả lời đúng 10 câu hỏi lịch sử.',metric:'historyCorrect',target:10,rewardKey:'quiz10',xp:25},
 {id:'dq_math5',icon:'📐',title:'Tư duy toán học',desc:'Giải đúng 5 bài toán trong Math Academy.',metric:'mathCorrect',target:5,rewardKey:'quiz10',xp:20},
 {id:'dq_lesson3',icon:'🎓',title:'Học tập chăm chỉ',desc:'Hoàn thành 3 phiên bài học ở bất kỳ học viện nào.',metric:'lessonsDone',target:3,rewardKey:'dailyBonus',xp:40}
];

const MAIN_QUEST_CHAPTERS = [
 {
  id:'mq_ch1',chapter:'CHƯƠNG 1 – NEW LEARNER',badge:'🏅 Tân Binh Hoàng Gia',
  rewardKey:'mainChapter1',xp:100,
  tasks:[
   {label:'Học 20 từ vựng',metric:'totalVocab',target:20},
   {label:'Đúng 10 câu tiếng Anh',metric:'totalEnglish',target:10},
   {label:'Đúng 5 bài toán',metric:'totalMath',target:5},
   {label:'Đúng 20 câu lịch sử',metric:'totalHistory',target:20}
  ]
 },
 {
  id:'mq_ch2',chapter:'CHƯƠNG 2 – KNOWLEDGE SEEKER',badge:'🎖️ Học Giả Khai Phá',
  rewardKey:'mainChapter2',xp:250,
  tasks:[
   {label:'Học 100 từ vựng',metric:'totalVocab',target:100},
   {label:'Đúng 20 câu tiếng Anh',metric:'totalEnglish',target:20},
   {label:'Đúng 20 bài toán',metric:'totalMath',target:20},
   {label:'Đúng 40 câu lịch sử',metric:'totalHistory',target:40}
  ]
 },
 {
  id:'mq_ch3',chapter:'CHƯƠNG 3 – ROYAL SCHOLAR',badge:'👑 Đại Học Giả Hoàng Gia',
  rewardKey:'mainChapter3',xp:500,
  tasks:[
   {label:'Học 300 từ vựng',metric:'totalVocab',target:300},
   {label:'Đúng 50 câu tiếng Anh',metric:'totalEnglish',target:50},
   {label:'Đúng 50 bài toán',metric:'totalMath',target:50},
   {label:'Đúng 80 câu lịch sử',metric:'totalHistory',target:80}
  ]
 }
];

/* --- INITIAL STATE & SAFE MIGRATION FROM V2.0 --- */
const initial = {
 balance: 193,
 name: 'Royal Player',
 xp: 0,
 gameXp: 0,
 studyXp: 0,
 wins: 0, loss: 0, games: 0,
 alpha: 500, beta: 800, pot: 10000,
 history: [], tai: 0, xiu: 0,
 // V2.1 extensions
 questEarned: 0,
 questsCompletedTotal: 0,
 learnedVocabIds: [],
 lifetimeStats: {
  totalVocab: 0,
  totalEnglish: 0,
  totalHistory: 0,
  totalMath: 0,
  totalLessons: 0
 },
 dailyState: {
  date: todayKey(),
  vocabLearned: 0,
  englishCorrect: 0,
  historyCorrect: 0,
  mathCorrect: 0,
  lessonsDone: 0,
  claimedIds: []
 },
 mainClaimedIds: [],
 claimedTxIds: [],
 rewardHistory: [],
 rewardConfig: {...DEFAULT_REWARD_CONFIG},
 vocabList: JSON.parse(JSON.stringify(DEFAULT_VOCAB)),
 englishQuestions: JSON.parse(JSON.stringify(DEFAULT_ENGLISH_QUESTIONS)),
 historyContent: JSON.parse(JSON.stringify(DEFAULT_HISTORY_CONTENT)),
 customMathQuestions: [],
 mathStats: {correct:0, wrong:0, timeout:0},
 engShuffle: true,
 mathConfig: {
  timeLimit: 10,
  questionsPerSession: 10,
  enabledCategories: ['Tính nhẩm','Phân số & Phần trăm','Đại số & Phương trình','Hình học','Xác suất & Logic']
 },
 adminAuditLogs: []
};

let data;
try{
 let saved = localStorage.getItem(STORAGE_KEY);
 if(saved){
  let parsed = JSON.parse(saved);
  data = {...initial, ...parsed};
  // Migrate V2.0 XP seamlessly
  if(typeof parsed.gameXp !== 'number') data.gameXp = parsed.xp || 0;
  if(typeof parsed.studyXp !== 'number') data.studyXp = 0;
  data.xp = data.gameXp + data.studyXp;
  if(!Array.isArray(data.history)) data.history = [];
  if(!Array.isArray(data.learnedVocabIds)) data.learnedVocabIds = [];
  if(!Array.isArray(data.mainClaimedIds)) data.mainClaimedIds = [];
  if(!Array.isArray(data.claimedTxIds)) data.claimedTxIds = [];
  if(!Array.isArray(data.rewardHistory)) data.rewardHistory = [];
  if(!Array.isArray(data.adminAuditLogs)) data.adminAuditLogs = [];
  data.lifetimeStats = {...initial.lifetimeStats, ...(parsed.lifetimeStats||{})};
  data.mathStats = {...initial.mathStats, ...(parsed.mathStats||{})};
  if(!Array.isArray(data.customMathQuestions)) data.customMathQuestions = [];
  data.customMathQuestions.forEach((q,i)=>{ if(!q.id) q.id = `mq_migrated_${i}_${Date.now()}`; if(!q.difficulty) q.difficulty='medium'; });
  data.rewardConfig = {...DEFAULT_REWARD_CONFIG, ...(parsed.rewardConfig||{})};
  if(!Array.isArray(data.vocabList) || !data.vocabList.length) data.vocabList = JSON.parse(JSON.stringify(DEFAULT_VOCAB));
  if(!Array.isArray(data.englishQuestions) || !data.englishQuestions.length) data.englishQuestions = JSON.parse(JSON.stringify(DEFAULT_ENGLISH_QUESTIONS));
  const existingEnglishIds = new Set(data.englishQuestions.map(q=>q.id));
  DEFAULT_ENGLISH_QUESTIONS.forEach(q=>{ if(!existingEnglishIds.has(q.id)) data.englishQuestions.push(JSON.parse(JSON.stringify(q))); });
  if(!data.historyContent) data.historyContent = JSON.parse(JSON.stringify(DEFAULT_HISTORY_CONTENT));
  data.engShuffle = typeof parsed.engShuffle === 'boolean' ? parsed.engShuffle : true;
  data.mathConfig = {...initial.mathConfig, ...(parsed.mathConfig||{})};
  if(!Array.isArray(data.mathConfig.enabledCategories) || !data.mathConfig.enabledCategories.length){
   data.mathConfig.enabledCategories = [...initial.mathConfig.enabledCategories];
  }
 } else {
  data = JSON.parse(JSON.stringify(initial));
 }
}catch(e){
 data = JSON.parse(JSON.stringify(initial));
}

function ensureDailyReset(){
 const today = todayKey();
 if(!data.dailyState || data.dailyState.date !== today){
  data.dailyState = {
   date: today,
   vocabLearned: 0,
   englishCorrect: 0,
   historyCorrect: 0,
   mathCorrect: 0,
   lessonsDone: 0,
   claimedIds: []
  };
 }
}
ensureDailyReset();

let bet = 10, busy = false;
let isAdminAuthenticated = false;
let activeAcademy = null;
let currentAdminTab = 'rewards';

const $ = id => document.getElementById(id);
const fmt = n => Number(n).toLocaleString('en-US') + ' $';
const levels = [
 {name:'BRONZE',xp:0},
 {name:'SILVER',xp:100},
 {name:'GOLD',xp:300},
 {name:'PLATINUM',xp:600},
 {name:'DIAMOND',xp:1000}
];

function vip(){
 let level = levels[0];
 for(let l of levels) if(data.xp >= l.xp) level = l;
 return level;
}

let _syncTimer = null;
function save(){
 localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
 clearTimeout(_syncTimer);
 _syncTimer = setTimeout(()=>{
  fetch('/api/state', {
   method: 'POST',
   headers: {'Content-Type': 'application/json'},
   body: JSON.stringify(data)
  }).catch(()=>{});
 }, 350);
}

async function syncFromPythonServer(){
 try{
  const res = await fetch('/api/state');
  if(!res.ok) return;
  const serverData = await res.json();
  if(serverData && typeof serverData.balance === 'number'){
   data = {...initial, ...serverData};
   ensureDailyReset();
   render();
  }
 }catch(e){}
}

function showToast(msg){
 const box = $('toastContainer');
 const el = document.createElement('div');
 el.className = 'toast';
 el.innerHTML = msg;
 box.appendChild(el);
 setTimeout(()=>{ el.style.opacity='0'; setTimeout(()=>el.remove(),300); }, 3600);
}

/* ==========================================================================
   CORE TRANSACTION ENGINE (ATOMIC-STYLE IDEMPOTENT REWARD HANDLER)
   - Đơn vị tiền tệ duy nhất: $
   - Cộng trực tiếp vào data.balance
   - Kiểm tra txId chống nhận thưởng trùng lặp
   ========================================================================== */
function creditReward({txId, source, amountDollar, xpAmount = 0}){
 if(!txId) return false;
 if(data.claimedTxIds.includes(txId)){
  showToast('⚠️ Giao dịch này đã được nhận thưởng trước đó!');
  return false;
 }
 const reward = Math.max(0, Math.round(Number(amountDollar) || 0));
 const xp = Math.max(0, Math.round(Number(xpAmount) || 0));

 data.claimedTxIds.push(txId);
 data.balance += reward;
 data.questEarned = (data.questEarned || 0) + reward;
 data.studyXp = (data.studyXp || 0) + xp;
 data.xp = (data.gameXp || 0) + data.studyXp;

 data.rewardHistory.unshift({
  txId,
  source,
  amount: reward,
  xp,
  balanceAfter: data.balance,
  date: new Date().toLocaleString('vi-VN')
 });
 data.rewardHistory = data.rewardHistory.slice(0, 100);

 render();
 showToast(`🎉 <b>${source}</b><br>Nhận <span class="positive">+${fmt(reward)}</span>${xp ? ` &amp; <b>+${xp} XP</b>` : ''} • Số dư: <b>${fmt(data.balance)}</b>`);
 return true;
}

/* ==========================================================================
   GLOBAL RENDER & SYNC (HOME, GAME, PROFILE, RANK, STATS, DAILY QUEST)
   ========================================================================== */
function render(){
 ensureDailyReset();
 data.xp = (data.gameXp || 0) + (data.studyXp || 0);
 let level = vip();
 let index = levels.indexOf(level);
 let next = levels[index+1];
 let base = level.xp;
 let progress = next ? Math.min(100, (data.xp - base)/(next.xp - base)*100) : 100;

 // Sync Balance across ALL views
 $('topBalance').textContent = fmt(data.balance);
 $('homeBalance').textContent = fmt(data.balance);
 $('gameBalance').textContent = fmt(data.balance);
 $('qBalance').textContent = fmt(data.balance);

 // VIP & XP
 $('homeVIP').textContent = level.name + ' VIP';
 $('homeLevel').textContent = level.name;
 $('profileLevel').textContent = level.name;
 $('homeName').textContent = data.name;
 $('profileName').textContent = data.name;
 $('homeXP').textContent = `${data.xp} XP (Game: ${data.gameXp} | Học tập: ${data.studyXp})`;
 $('profileXP').textContent = data.xp + ' XP';
 $('profGameXP').textContent = data.gameXp + ' XP';
 $('profStudyXP').textContent = data.studyXp + ' XP';
 $('profTotalXP').textContent = data.xp + ' XP';
 $('homeProgress').style.width = progress + '%';
 $('profileProgress').style.width = progress + '%';
 $('nextVIP').textContent = next ?
  'Cần thêm ' + (next.xp - data.xp) + ' XP để đạt ' + next.name :
  'Bạn đã đạt cấp VIP cao nhất!';

 // Home Quest Summary
 const dailyDoneCount = DEFAULT_DAILY_QUESTS.filter(q => (data.dailyState[q.metric]||0) >= q.target).length;
 $('homeQuestEarned').textContent = fmt(data.questEarned || 0);
 $('homeStudyXP').textContent = (data.studyXp || 0) + ' XP';
 $('homeDailyProg').textContent = `${dailyDoneCount}/${DEFAULT_DAILY_QUESTS.length}`;
 $('homeVocabCount').textContent = data.lifetimeStats.totalVocab || 0;

 // Game Stats
 $('sGames').textContent = data.games;
 $('sWins').textContent = data.wins;
 $('sLoss').textContent = data.loss;
 $('sRate').textContent = rate() + '%';
 $('stGames').textContent = data.games;
 $('stWins').textContent = data.wins;
 $('stLoss').textContent = data.loss;
 $('stRate').textContent = rate() + '%';
 $('alphaMoney').textContent = fmt(data.alpha);
 $('betaMoney').textContent = fmt(data.beta);
 $('pot').textContent = fmt(data.pot);
 $('taiCount').textContent = data.tai;
 $('xiuCount').textContent = data.xiu;

 // Daily Quest Top Metrics
 $('qTotalDone').textContent = data.questsCompletedTotal || 0;
 $('qTotalEarned').textContent = fmt(data.questEarned || 0);
 $('qStudyXP').textContent = (data.studyXp || 0) + ' XP';
 $('qTodayProg').textContent = `${dailyDoneCount} / ${DEFAULT_DAILY_QUESTS.length}`;
 $('qRemaining').textContent = Math.max(0, DEFAULT_DAILY_QUESTS.length - dailyDoneCount);
 $('dailyDateLabel').textContent = data.dailyState.date;

 // Dynamic reward tags on Academy cards
 $('badge-eng-reward').textContent = `+${data.rewardConfig.vocab5}$ ~ +${data.rewardConfig.lessonComplete}$`;
 $('badge-his-reward').textContent = `+${data.rewardConfig.quiz10}$ ~ +${data.rewardConfig.lessonComplete}$`;
 $('badge-mth-reward').textContent = `+${data.rewardConfig.quiz10}$ ~ +${data.rewardConfig.lessonComplete}$`;

 renderRanking();
 renderHistory();
 renderRewardHistory();
 renderQuests();
 save();
}

function rate(){
 return data.games ? Math.round(data.wins / data.games * 100) : 0;
}

function showPage(page, button){
 if(page !== 'quest' && activeAcademy){
  if(typeof stopMathTimer === 'function') stopMathTimer();
  activeAcademy = null;
  const academyWs = $('academyWorkspace'); if(academyWs) academyWs.style.display='none';
 }
 if(page === 'admin' && !isAdminAuthenticated){
  openAdminAuthModal();
  return;
 }
 document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
 $(page).classList.add('active');
 document.querySelectorAll('.nav button').forEach(b => b.classList.remove('active'));
 if(button) button.classList.add('active');
 let titles = {
  home:'Tổng quan',
  game:'Bàn Tài Xỉu',
  profile:'Hồ sơ VIP',
  rank:'Bảng xếp hạng',
  stats:'Thống kê',
  quest:'DAILY QUEST & HỌC VIỆN HOÀNG GIA',
  admin:'ROYAL ADMIN PANEL'
 };
 $('pageTitle').textContent = titles[page] || 'ROYAL DICE';
 if(page === 'admin') renderAdminPanel();
}

/* ==========================================================================
   ORIGINAL ROYAL DICE V2.0 FUNCTIONS (PRESERVED 100%)
   ========================================================================== */
function saveName(){
 let n = $('nameInput').value.trim();
 if(!n){alert('Hãy nhập tên!');return;}
 data.name = n;
 render();
 showToast('✅ Đã lưu hồ sơ người chơi!');
}
function setBet(n, button){
 bet = n;
 $('custom').value = '';
 document.querySelectorAll('.bets button').forEach(b => b.classList.remove('active'));
 button.classList.add('active');
}
function botChoice(){
 return Math.random() < .5 ? 'TAI' : 'XIU';
}
function play(choice){
 if(busy) return;
 let custom = $('custom').value.trim();
 let amount = custom !== '' ? Number(custom) : bet;
 if(!Number.isSafeInteger(amount) || amount <= 0){
  alert('Số điểm cược không hợp lệ!');return;
 }
 if(amount > data.balance){
  alert('Bạn không đủ điểm $! Hãy vào DAILY QUEST để học tập và kiếm thêm $ nhé.');return;
 }
 busy = true;
 $('tai').disabled = true;
 $('xiu').disabled = true;
 data.balance -= amount;
 let b1 = botChoice(), b2 = botChoice();
 let b1Bet = Math.min(data.alpha, Math.floor(Math.random()*90)+10);
 let b2Bet = Math.min(data.beta, Math.floor(Math.random()*90)+10);
 data.alpha -= b1Bet;
 data.beta -= b2Bet;
 data.pot += Math.floor((amount + b1Bet + b2Bet) * .05);
 $('aStatus').textContent = 'Chọn ' + b1 + ' | Cược ' + fmt(b1Bet);
 $('bStatus').textContent = 'Chọn ' + b2 + ' | Cược ' + fmt(b2Bet);
 ['d1','d2','d3'].forEach(id=>{
  $(id).textContent = '🎲';
  $(id).classList.add('shake');
 });
 $('result').textContent = 'ĐANG TUNG XÚC XẮC...';
 render();
 setTimeout(()=>{
  let dice = [1,2,3].map(()=>Math.floor(Math.random()*6)+1);
  let total = dice.reduce((a,b)=>a+b,0);
  let outcome = total >= 11 ? 'TAI' : 'XIU';
  let triple = dice[0]===dice[1] && dice[1]===dice[2];
  dice.forEach((v,i)=>{
   $('d'+(i+1)).textContent = v;
   $('d'+(i+1)).classList.remove('shake');
  });
  $('total').textContent = total + ' - ' + outcome;
  let won = choice === outcome;
  let profit = won ? amount*2 : -amount;
  if(won){
   data.balance += amount*3;
   data.wins++;
   $('result').textContent = 'THẮNG! Hoàn ' + fmt(amount) + ' + thưởng ' + fmt(amount*2);
  }else{
   data.loss++;
   data.pot += amount;
   $('result').textContent = 'THUA! Mất ' + fmt(amount) + ' (Đã rơi vào Royal Jackpot +' + fmt(amount) + ')';
  }
  function settleBot(which, betAmount, selected){
   let win = selected === outcome;
   data[which] += win ? betAmount*3 : 0;
   return (win ? 'THẮNG +' : 'THUA -') + fmt(win ? betAmount*2 : betAmount);
  }
  $('aStatus').textContent = settleBot('alpha', b1Bet, b1);
  $('bStatus').textContent = settleBot('beta', b2Bet, b2);
  if(outcome === 'TAI') data.tai++;
  else data.xiu++;
  if(triple){
   $('potStatus').textContent = 'JACKPOT ĐÃ KÍCH HOẠT!';
   if(won){
    data.balance += data.pot;
    profit += data.pot;
    $('result').textContent += ' | JACKPOT +' + fmt(data.pot);
   }
   data.pot = 10000;
  }else{
   $('potStatus').textContent = 'Đang tích lũy';
  }
  data.games++;
  data.gameXp = (data.gameXp || 0) + 10;
  data.xp = data.gameXp + (data.studyXp || 0);
  data.history.unshift({
   outcome, choice, total, dice, profit, date: new Date().toLocaleString('vi-VN')
  });
  data.history = data.history.slice(0,50);
  render();
  busy = false;
  $('tai').disabled = false;
  $('xiu').disabled = false;
 }, 1000);
}

function renderRanking(){
 let people = [
  {name:data.name, vip:vip().name, score:data.balance, me:true},
  {name:'BOT ALPHA', vip:'NPC', score:data.alpha},
  {name:'BOT BETA', vip:'NPC', score:data.beta}
 ];
 people.sort((a,b)=>b.score - a.score);
 $('ranking').innerHTML = '';
 people.forEach((p,i)=>{
  let tr = document.createElement('tr');
  if(p.me) tr.className = 'me';
  [i===0?'🥇':i===1?'🥈':'🥉', p.name, p.vip, fmt(p.score)].forEach(v=>{
   let td = document.createElement('td');
   td.textContent = v;
   tr.appendChild(td);
  });
  $('ranking').appendChild(tr);
 });
}

function renderHistory(){
 $('history').innerHTML = '';
 if(!data.history.length){
  $('history').innerHTML = '<p class="muted">Chưa có ván.</p>';
  return;
 }
 data.history.forEach(h=>{
  let p = document.createElement('p');
  let span = document.createElement('span');
  span.className = h.profit >= 0 ? 'positive' : 'negative';
  span.textContent = (h.profit >= 0 ? '+' : '') + fmt(h.profit);
  p.textContent = h.date + ' | ' + h.outcome + ' | Tổng ' + h.total + ' | ';
  p.appendChild(span);
  $('history').appendChild(p);
 });
}

function renderRewardHistory(){
 const box = $('rewardHistory');
 box.innerHTML = '';
 if(!data.rewardHistory || !data.rewardHistory.length){
  box.innerHTML = '<p class="muted">Chưa có giao dịch thưởng từ học tập / nhiệm vụ.</p>';
  return;
 }
 data.rewardHistory.forEach(r=>{
  let p = document.createElement('p');
  p.innerHTML = `${r.date} | <b>${r.source}</b> <span class="muted">(${r.txId})</span> → <span class="positive">+${fmt(r.amount)}</span> ${r.xp ? `<span class="gold">(+${r.xp} XP)</span>` : ''} | Số dư sau: <b>${fmt(r.balanceAfter)}</b>`;
  box.appendChild(p);
 });
}

/* ==========================================================================
   DAILY QUEST & MAIN QUEST ENGINE
   ========================================================================== */
function switchQuestTab(tab){
 $('tabDailyBtn').classList.toggle('active', tab==='daily');
 $('tabMainBtn').classList.toggle('active', tab==='main');
 $('dailyQuestPane').style.display = tab==='daily' ? 'block' : 'none';
 $('mainQuestPane').style.display = tab==='main' ? 'block' : 'none';
}

function renderQuests(){
 ensureDailyReset();
 // 1. Render Daily Quests
 const dList = $('dailyQuestList');
 dList.innerHTML = '';
 DEFAULT_DAILY_QUESTS.forEach(q=>{
  const cur = Math.min(q.target, data.dailyState[q.metric] || 0);
  const pct = Math.round((cur / q.target) * 100);
  const claimed = data.dailyState.claimedIds.includes(q.id);
  const done = cur >= q.target;
  const rewardAmt = data.rewardConfig[q.rewardKey] || 20;

  let statusHtml = '<span class="quest-status-badge st-not">CHƯA BẮT ĐẦU</span>';
  if(claimed) statusHtml = '<span class="quest-status-badge st-claim">ĐÃ NHẬN THƯỞNG</span>';
  else if(done) statusHtml = '<span class="quest-status-badge st-done">ĐÃ HOÀN THÀNH</span>';
  else if(cur > 0) statusHtml = '<span class="quest-status-badge st-prog">ĐANG THỰC HIỆN</span>';

  let actionBtn = '';
  if(claimed){
   actionBtn = `<button class="btn btn-sm secondary" disabled>✓ ĐÃ NHẬN</button>`;
  }else if(done){
   actionBtn = `<button class="btn btn-sm" onclick="claimDailyQuest('${q.id}')">CLAIM REWARD</button>`;
  }else{
   actionBtn = `<button class="btn btn-sm secondary" disabled>${cur} / ${q.target}</button>`;
  }

  const div = document.createElement('div');
  div.className = 'quest-item' + (claimed ? ' claimed' : (done ? ' completed' : ''));
  div.innerHTML = `
   <div class="quest-info">
    <div class="quest-header">
     <span class="quest-icon">${q.icon}</span>
     <span class="quest-title">${q.title}</span>
     ${statusHtml}
    </div>
    <div class="muted">${q.desc}</div>
    <div class="progress" style="margin:8px 0 4px"><div style="width:${pct}%"></div></div>
    <small class="muted">Tiến trình: <b>${cur}/${q.target}</b> (${pct}%)</small>
   </div>
   <div class="quest-reward-box">
    <div class="quest-reward-amt">+${fmt(rewardAmt)} <small class="muted">| +${q.xp} XP</small></div>
    ${actionBtn}
   </div>
  `;
  dList.appendChild(div);
 });

 // 2. Render Main Quests
 const mList = $('mainQuestList');
 mList.innerHTML = '';
 MAIN_QUEST_CHAPTERS.forEach((ch, idx)=>{
  const claimed = data.mainClaimedIds.includes(ch.id);
  const prevUnlocked = idx === 0 || data.mainClaimedIds.includes(MAIN_QUEST_CHAPTERS[idx-1].id);
  const allMet = ch.tasks.every(t => (data.lifetimeStats[t.metric] || 0) >= t.target);
  const rewardAmt = data.rewardConfig[ch.rewardKey] || 300;

  let tasksHtml = ch.tasks.map(t=>{
   const cur = Math.min(t.target, data.lifetimeStats[t.metric] || 0);
   const pct = Math.round((cur / t.target) * 100);
   return `
    <div class="subtask-box">
     <div style="display:flex;justify-content:space-between">
      <span>${t.label}</span>
      <b class="${cur>=t.target?'positive':'gold'}">${cur}/${t.target}</b>
     </div>
     <div class="progress" style="height:6px;margin:6px 0 0"><div style="width:${pct}%"></div></div>
    </div>
   `;
  }).join('');

  let btnHtml = '';
  if(claimed){
   btnHtml = `<button class="btn btn-sm secondary" disabled>✓ ĐÃ HOÀN THÀNH CHƯƠNG</button>`;
  }else if(!prevUnlocked){
   btnHtml = `<button class="btn btn-sm secondary" disabled>🔒 HOÀN THÀNH CHƯƠNG TRƯỚC ĐỂ MỞ</button>`;
  }else if(allMet){
   btnHtml = `<button class="btn btn-sm" onclick="claimMainQuest('${ch.id}')">CLAIM CHAPTER REWARD (+${fmt(rewardAmt)})</button>`;
  }else{
   btnHtml = `<button class="btn btn-sm secondary" disabled>ĐANG THỰC HIỆN</button>`;
  }

  const card = document.createElement('div');
  card.className = 'chapter-card';
  card.innerHTML = `
   <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px">
    <div>
     <strong class="gold" style="font-size:16px">${ch.chapter}</strong>
     <span class="badge" style="margin-left:8px">${ch.badge}</span>
    </div>
    <div>
     <span class="gold" style="font-weight:bold;margin-right:10px">Thưởng: ${fmt(rewardAmt)} + ${ch.xp} XP</span>
     ${btnHtml}
    </div>
   </div>
   <div class="chapter-subtasks">${tasksHtml}</div>
  `;
  mList.appendChild(card);
 });
}

function claimDailyQuest(questId){
 ensureDailyReset();
 const q = DEFAULT_DAILY_QUESTS.find(item => item.id === questId);
 if(!q) return;
 if(data.dailyState.claimedIds.includes(questId)){
  showToast('⚠️ Nhiệm vụ hôm nay đã được nhận thưởng!');
  return;
 }
 if((data.dailyState[q.metric] || 0) < q.target){
  showToast('⚠️ Bạn chưa hoàn thành đủ điều kiện nhiệm vụ!');
  return;
 }
 const txId = `DQ_${data.dailyState.date}_${q.id}`;
 const rewardAmt = data.rewardConfig[q.rewardKey] || 20;
 if(creditReward({txId, source:`Daily Quest: ${q.title}`, amountDollar: rewardAmt, xpAmount: q.xp})){
  data.dailyState.claimedIds.push(questId);
  data.questsCompletedTotal = (data.questsCompletedTotal || 0) + 1;
  render();
 }
}

function claimMainQuest(chId){
 const idx = MAIN_QUEST_CHAPTERS.findIndex(c => c.id === chId);
 if(idx === -1) return;
 const ch = MAIN_QUEST_CHAPTERS[idx];
 if(data.mainClaimedIds.includes(chId)) return;
 if(idx > 0 && !data.mainClaimedIds.includes(MAIN_QUEST_CHAPTERS[idx-1].id)){
  showToast('🔒 Cần hoàn thành chương trước đó!');
  return;
 }
 const allMet = ch.tasks.every(t => (data.lifetimeStats[t.metric] || 0) >= t.target);
 if(!allMet){
  showToast('⚠️ Chưa đủ điều kiện hoàn thành chương!');
  return;
 }
 const txId = `MQ_${ch.id}`;
 const rewardAmt = data.rewardConfig[ch.rewardKey] || 300;
 if(creditReward({txId, source:`Main Quest: ${ch.chapter}`, amountDollar: rewardAmt, xpAmount: ch.xp})){
  data.mainClaimedIds.push(chId);
  data.questsCompletedTotal = (data.questsCompletedTotal || 0) + 1;
  render();
 }
}

/* ==========================================================================
   HOVER & TOUCH INTERACTION FOR ACADEMY CARDS
   ========================================================================== */
function toggleCardTip(cardId){
 document.querySelectorAll('.academy-card').forEach(c=>{
  if(c.id !== cardId) c.classList.remove('show-tip');
 });
 const card = $(cardId);
 if(card) card.classList.toggle('show-tip');
}

function handleAcademyCardClick(e, academyKey){
 // Trên thiết bị cảm ứng (không hỗ trợ hover), chạm lần 1 hiện tooltip, chạm lần 2 mở học viện
 const isTouch = window.matchMedia('(hover: none)').matches;
 const card = $('card-' + academyKey);
 if(isTouch && card && !card.classList.contains('show-tip')){
  toggleCardTip('card-' + academyKey);
  return;
 }
 openAcademy(academyKey);
}

/* ==========================================================================
   THREE ACADEMIES WORKSPACE (ENGLISH, HISTORY, MATH AUTO-GENERATOR)
   ========================================================================== */
function openAcademy(type){
 activeAcademy = type;
 const ws = $('academyWorkspace');
 ws.style.display = 'block';
 ws.scrollIntoView({behavior:'smooth', block:'nearest'});
 if(type === 'english') renderEnglishAcademy();
 else if(type === 'history') renderHistoryAcademy();
 else if(type === 'math') renderMathAcademy();
}

function closeAcademy(){
 if(typeof stopMathTimer === 'function') stopMathTimer();
 activeAcademy = null;
 $('academyWorkspace').style.display = 'none';
}

/* ---------------- 1. ENGLISH ACADEMY ---------------- */
let engMode = 'vocab';
let engFilterTopic = 'ALL';
let engFilterLevel = 'ALL';
let engQuizIdx = 0;
let engSessionCorrect = 0;
let engAnswered = false;

function renderEnglishAcademy(){
 const ws = $('academyWorkspace');
 const activeVocab = data.vocabList.filter(v => v.active !== false);
 const filteredVocab = activeVocab.filter(v =>
  (engFilterTopic === 'ALL' || v.topic === engFilterTopic) &&
  (engFilterLevel === 'ALL' || v.level === engFilterLevel)
 );

 let bodyHtml = '';
 if(engMode === 'vocab'){
  const topics = ['ALL','Giao tiếp hàng ngày','Công việc','Du lịch','Công nghệ','Giáo dục','Kinh doanh','Đời sống','Học thuật'];
  const levelsList = ['ALL','Beginner','Elementary','Intermediate','Upper Intermediate','Advanced'];
  bodyHtml = `
   <div class="filter-bar">
    <div>
     <small class="muted">Chủ đề từ vựng</small>
     <select onchange="engFilterTopic=this.value;renderEnglishAcademy()">
      ${topics.map(t=>`<option value="${t}" ${engFilterTopic===t?'selected':''}>${t==='ALL'?'Tất cả chủ đề':t}</option>`).join('')}
     </select>
    </div>
    <div>
     <small class="muted">Cấp độ</small>
     <select onchange="engFilterLevel=this.value;renderEnglishAcademy()">
      ${levelsList.map(l=>`<option value="${l}" ${engFilterLevel===l?'selected':''}>${l==='ALL'?'Tất cả cấp độ':l}</option>`).join('')}
     </select>
    </div>
    <div class="stat" style="padding:10px"><small>ĐÃ HỌC HÔM NAY</small><strong>${data.dailyState.vocabLearned} từ</strong></div>
    <div class="stat" style="padding:10px"><small>TỔNG ĐÃ THUỘC</small><strong>${data.lifetimeStats.totalVocab} từ</strong></div>
   </div>
   <div class="vocab-grid">
    ${filteredVocab.map(v=>{
     const isLearned = data.learnedVocabIds.includes(v.id);
     return `
      <div class="vocab-card">
       <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px">
        <div>
         <span class="vocab-word">${v.word}</span>
         <span class="vocab-ipa">${v.ipa}</span>
         <span class="vocab-pos">${v.pos}</span>
        </div>
        <span class="pill-tag">${v.level} • ${v.topic}</span>
       </div>
       <p style="margin:8px 0 6px;color:#fff;font-weight:bold">Nghĩa: ${v.meaning}</p>
       <p class="muted" style="margin:0 0 4px"><i>"${v.example}"</i></p>
       <p class="muted" style="margin:0 0 10px">→ ${v.exampleVi}</p>
       <div style="display:flex;gap:8px;align-items:center">
        <button class="btn btn-sm secondary" onclick="speakWord('${v.word.replace(/'/g,"\\'")}')">🔊 Phát âm</button>
        <button class="btn btn-sm ${isLearned?'secondary':''}" onclick="markVocabLearned('${v.id}')">
         ${isLearned ? '✓ Đã thuộc (Ôn lại +1 tiến trình)' : '✅ Đánh dấu đã học'}
        </button>
       </div>
      </div>
     `;
    }).join('') || '<p class="muted">Không có từ vựng phù hợp bộ lọc.</p>'}
   </div>
  `;
 } else {
  const qs = data.englishQuestions.filter(q => q.active !== false);
  if(!window._engOrder || window._engOrder.length !== qs.length){
   window._engOrder = qs.map((_, i) => i);
   if(data.engShuffle !== false){
    for(let i = window._engOrder.length - 1; i > 0; i--){
     const j = Math.floor(Math.random() * (i + 1));
     [window._engOrder[i], window._engOrder[j]] = [window._engOrder[j], window._engOrder[i]];
    }
   }
  }
  const actualIdx = window._engOrder[engQuizIdx % window._engOrder.length];
  const q = qs[actualIdx];

  // Chuẩn bị danh sách đáp án (xáo trộn mỗi lần hiển thị nếu engShuffle bật)
  let displayOptions = (q.options || []).map((text, origIdx) => ({text, isCorrect: origIdx === q.answer}));
  if(q.type !== 'fill' && data.engShuffle !== false){
   for(let i = displayOptions.length - 1; i > 0; i--){
    const j = Math.floor(Math.random() * (i + 1));
    [displayOptions[i], displayOptions[j]] = [displayOptions[j], displayOptions[i]];
   }
  }
  window._currentEngDisplay = {q, displayOptions};

  bodyHtml = `
   <div class="quiz-box">
    <div style="display:flex;justify-content:space-between;margin-bottom:10px;flex-wrap:wrap;gap:8px">
     <span class="badge">${q.grammar} • ${q.level} ${data.engShuffle!==false?'• 🔀 Đã xáo trộn đáp án':''}</span>
     <span class="gold">Đúng trong phiên: <b>${engSessionCorrect}/5</b> (Đạt 5 câu hoàn thành bài học nhận <b>+${fmt(data.rewardConfig.lessonComplete)}</b>)</span>
    </div>
    <h3 style="margin:8px 0 14px;line-height:1.45">${q.q}</h3>
    <div id="engQuizArea">
     ${q.type === 'fill' ? `
      <input id="engFillInput" placeholder="Nhập từ còn thiếu..." ${engAnswered?'disabled':''}>
      <button class="btn" onclick="submitEngFill('${q.id}')" ${engAnswered?'disabled':''}>KIỂM TRA ĐÁP ÁN</button>
     ` : displayOptions.map((optObj, idx)=>`
      <button class="option-btn" id="engOpt_${idx}" onclick="submitEngMcq(${idx})">${String.fromCharCode(65+idx)}. ${optObj.text}</button>
     `).join('')}
    </div>
    <div id="engExplainArea"></div>
   </div>
  `;
 }

 ws.innerHTML = `
  <div class="panel" style="border-color:var(--gold)">
   <div class="workspace-header">
    <div>
     <strong class="gold" style="font-size:17px">📘 ENGLISH ACADEMY</strong>
     <div class="muted">Học từ vựng chuẩn IPA &amp; luyện bài tập có giải thích chi tiết</div>
    </div>
    <div style="display:flex;gap:8px">
     <button class="subtab-btn ${engMode==='vocab'?'active':''}" onclick="engMode='vocab';renderEnglishAcademy()">A. Từ vựng (Vocabulary)</button>
     <button class="subtab-btn ${engMode==='quiz'?'active':''}" onclick="engMode='quiz';engAnswered=false;renderEnglishAcademy()">B. Ngữ pháp &amp; Bài tập</button>
     <button class="btn btn-sm secondary" onclick="closeAcademy()">Đóng ✕</button>
    </div>
   </div>
   ${bodyHtml}
  </div>
 `;
}

function speakWord(word){
 if('speechSynthesis' in window){
  const u = new SpeechSynthesisUtterance(word);
  u.lang = 'en-US';
  window.speechSynthesis.speak(u);
 }else{
  showToast('Trình duyệt không hỗ trợ đọc âm thanh.');
 }
}

function markVocabLearned(vocabId){
 ensureDailyReset();
 if(!data.learnedVocabIds.includes(vocabId)){
  data.learnedVocabIds.push(vocabId);
 }
 data.dailyState.vocabLearned++;
 data.lifetimeStats.totalVocab++;
 showToast(`📘 Đã ghi nhận học từ mới! Tiến trình hôm nay: <b>${data.dailyState.vocabLearned}/5 từ</b>`);
 render();
 renderEnglishAcademy();
}

function submitEngMcq(chosenIdx){
 if(engAnswered || !window._currentEngDisplay) return;
 const {q, displayOptions} = window._currentEngDisplay;
 engAnswered = true;
 const isCorrect = Boolean(displayOptions[chosenIdx]?.isCorrect);
 displayOptions.forEach((optObj, idx)=>{
  const btn = $('engOpt_' + idx);
  if(!btn) return;
  if(optObj.isCorrect) btn.classList.add('correct');
  else if(idx === chosenIdx && !isCorrect) btn.classList.add('wrong');
 });
 const correctObj = displayOptions.find(o => o.isCorrect);
 const fullExplain = `${q.explain || ''}${correctObj ? ` (Đáp án đúng: <b>${correctObj.text}</b>)` : ''}`;
 handleEnglishResult(isCorrect, fullExplain);
}

function submitEngFill(qId){
 if(engAnswered) return;
 const q = data.englishQuestions.find(item => item.id === qId);
 if(!q) return;
 const val = ($('engFillInput').value || '').trim().toLowerCase();
 if(!val){ showToast('Hãy nhập đáp án trước!'); return; }
 engAnswered = true;
 const isCorrect = val === q.answerText.toLowerCase();
 handleEnglishResult(isCorrect, `Đáp án đúng: <b>${q.answerText}</b>. ${q.explain}`);
}

function handleEnglishResult(isCorrect, explainText){
 ensureDailyReset();
 if(isCorrect){
  data.dailyState.englishCorrect++;
  data.lifetimeStats.totalEnglish++;
  engSessionCorrect++;
  if(engSessionCorrect >= 5){
   engSessionCorrect = 0;
   data.dailyState.lessonsDone++;
   data.lifetimeStats.totalLessons++;
   const lessonTx = `ENG_LESSON_${Date.now()}`;
   creditReward({txId: lessonTx, source:'Hoàn thành bài học English Academy', amountDollar: data.rewardConfig.lessonComplete, xpAmount: 20});
  }else{
   showToast(`✅ Chính xác! (${engSessionCorrect}/5 câu để hoàn thành bài học)`);
   render();
  }
 }
 $('engExplainArea').innerHTML = `
  <div class="explanation-box">
   <div class="${isCorrect?'positive':'negative'}" style="margin-bottom:5px">
    ${isCorrect ? '✔ TRẢ LỜI CHÍNH XÁC!' : '✘ CHƯA CHÍNH XÁC — HÃY XEM GIẢI THÍCH:'}
   </div>
   <div>${explainText}</div>
   <button class="btn btn-sm" style="margin-top:10px" onclick="engQuizIdx++;engAnswered=false;renderEnglishAcademy()">CÂU TIẾP THEO →</button>
  </div>
 `;
}

/* ---------------- 2. HISTORY ACADEMY ---------------- */
let selectedCountry = 'Việt Nam';
let histMode = 'read';
let histQuizIdx = 0;
let histSessionCorrect = 0;
let histAnswered = false;

function renderHistoryAcademy(){
 const ws = $('academyWorkspace');
 const countries = Object.keys(data.historyContent);
 if(!data.historyContent[selectedCountry]) selectedCountry = countries[0];
 const countryData = data.historyContent[selectedCountry];

 let contentHtml = '';
 if(histMode === 'read'){
  contentHtml = `
   <div style="margin-bottom:12px">
    <small class="muted">Các chủ đề trọng tâm: </small>
    ${(countryData.topics||[]).map(t=>`<span class="pill-tag" style="margin:2px">${t}</span>`).join('')}
   </div>
   ${(countryData.readings||[]).map(r=>`
    <div class="vocab-card" style="margin-bottom:12px">
     <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px">
      <strong class="gold" style="font-size:16px">${r.title}</strong>
      <span class="hist-tag ${r.status==='verified'?'tag-verified':'tag-debate'}">
       ${r.status==='verified' ? '✓ Sự kiện sử học xác nhận' : '⚖ Chủ đề còn tranh luận / đối chiếu'}
      </span>
     </div>
     <p style="line-height:1.6;color:#e6e8ef">${r.summary}</p>
     <p class="muted">📚 <b>Nguồn tham khảo:</b> ${r.source}</p>
     <div style="margin-top:10px">
      <strong class="gold" style="font-size:12px">DÒNG THỜI GIAN:</strong>
      ${(r.timeline||[]).map(tl=>`<div class="timeline-item"><b>${tl.year}:</b> ${tl.event}</div>`).join('')}
     </div>
     ${(r.figures||[]).length ? `
      <div style="margin-top:8px;background:#141822;padding:10px;border-radius:8px">
       <strong class="gold" style="font-size:12px">NHÂN VẬT LỊCH SỬ:</strong>
       ${r.figures.map(f=>`<div style="font-size:12.5px;margin-top:4px">• <b>${f.name}:</b> ${f.role}</div>`).join('')}
      </div>
     ` : ''}
    </div>
   `).join('')}
  `;
 } else {
  const qs = (countryData.questions||[]).filter(q => q.active !== false);
  const q = qs[histQuizIdx % qs.length];
  contentHtml = `
   <div class="quiz-box">
    <div style="display:flex;justify-content:space-between;margin-bottom:10px;flex-wrap:wrap;gap:8px">
     <span class="badge">LỊCH SỬ ${selectedCountry.toUpperCase()}</span>
     <span class="gold">Đúng trong phiên: <b>${histSessionCorrect}/5</b> (Đạt 5 câu nhận <b>+${fmt(data.rewardConfig.lessonComplete)}</b>)</span>
    </div>
    <h3 style="margin:8px 0 14px;line-height:1.45">${q.q}</h3>
    ${q.options.map((opt, idx)=>`
     <button class="option-btn" id="hisOpt_${idx}" onclick="submitHisMcq(${idx})">${String.fromCharCode(65+idx)}. ${opt}</button>
    `).join('')}
    <div id="hisExplainArea"></div>
   </div>
  `;
 }

 ws.innerHTML = `
  <div class="panel" style="border-color:var(--gold)">
   <div class="workspace-header">
    <div>
     <strong class="gold" style="font-size:17px">🏺 HISTORY ACADEMY — ${selectedCountry.toUpperCase()}</strong>
     <div class="muted">Thư viện sử học có nguồn tham khảo &amp; thử thách kiến thức</div>
    </div>
    <button class="btn btn-sm secondary" onclick="closeAcademy()">Đóng ✕</button>
   </div>
   <div class="region-grid">
    ${countries.map(c=>`
     <div class="region-card ${selectedCountry===c?'active':''}" onclick="selectedCountry='${c}';histQuizIdx=0;histAnswered=false;renderHistoryAcademy()">
      <strong class="gold">${c}</strong>
      <div class="muted" style="margin-top:4px">${(data.historyContent[c].questions||[]).length} câu hỏi</div>
     </div>
    `).join('')}
   </div>
   <div class="subtabs">
    <button class="subtab-btn ${histMode==='read'?'active':''}" onclick="histMode='read';renderHistoryAcademy()">📖 Bài đọc &amp; Dòng thời gian</button>
    <button class="subtab-btn ${histMode==='quiz'?'active':''}" onclick="histMode='quiz';histAnswered=false;renderHistoryAcademy()">🎯 Thử thách câu hỏi</button>
   </div>
   ${contentHtml}
  </div>
 `;
}

function submitHisMcq(chosenIdx){
 if(histAnswered) return;
 const qs = (data.historyContent[selectedCountry].questions||[]).filter(q => q.active !== false);
 const q = qs[histQuizIdx % qs.length];
 histAnswered = true;
 const isCorrect = chosenIdx === q.answer;
 q.options.forEach((_, idx)=>{
  const btn = $('hisOpt_' + idx);
  if(idx === q.answer) btn.classList.add('correct');
  else if(idx === chosenIdx && !isCorrect) btn.classList.add('wrong');
 });
 ensureDailyReset();
 if(isCorrect){
  data.dailyState.historyCorrect++;
  data.lifetimeStats.totalHistory++;
  histSessionCorrect++;
  if(histSessionCorrect >= 5){
   histSessionCorrect = 0;
   data.dailyState.lessonsDone++;
   data.lifetimeStats.totalLessons++;
   creditReward({txId:`HIS_LESSON_${Date.now()}`, source:`Hoàn thành chuyên đề Lịch sử ${selectedCountry}`, amountDollar: data.rewardConfig.lessonComplete, xpAmount: 25});
  }else{
   showToast(`✅ Chính xác! (${histSessionCorrect}/5 câu để hoàn thành chuyên đề)`);
   render();
  }
 }
 $('hisExplainArea').innerHTML = `
  <div class="explanation-box">
   <div class="${isCorrect?'positive':'negative'}" style="margin-bottom:5px">
    ${isCorrect ? '✔ CHÍNH XÁC!' : '✘ CHƯA ĐÚNG — GIẢI THÍCH SỬ HỌC:'}
   </div>
   <div>${q.explain}</div>
   <button class="btn btn-sm" style="margin-top:10px" onclick="histQuizIdx++;histAnswered=false;renderHistoryAcademy()">CÂU TIẾP THEO →</button>
  </div>
 `;
}

/* ---------------- 3. MATH ACADEMY (TIMER + AUTO GENERATOR + ADMIN CONFIG) ---------------- */
let mathCategory = 'ALL';
let currentMathProblem = null;
let mathSessionCorrect = 0;
let mathAnswered = false;
let mathTimerInterval = null;
let mathTimeLeft = 10;
let mathTimerStartedAt = 0;
let mathTimerToken = 0;
let mathDifficulty = 'easy';

function stopMathTimer(){
 mathTimerToken++;

 if(mathTimerInterval){
  clearInterval(mathTimerInterval);
  mathTimerInterval = null;
 }
}

function startMathTimer(){
 stopMathTimer();
 const limit = Math.max(3, Number(data.mathConfig?.timeLimit) || 10);
 mathTimeLeft = limit;
 const startTime = Date.now();
 mathTimerStartedAt = startTime;
 const token = ++mathTimerToken;
 mathTimerInterval = setInterval(()=>{
  if(token !== mathTimerToken) return;
  if(mathAnswered || activeAcademy !== 'math'){
   stopMathTimer();
   return;
  }
  const elapsed = (Date.now() - startTime) / 1000;
  mathTimeLeft = Math.max(0, limit - elapsed);
  const pct = (mathTimeLeft / limit) * 100;

  const fillEl = $('mathTimerFill');
  const textEl = $('mathTimerText');
  if(fillEl){
   fillEl.style.width = pct + '%';
   fillEl.classList.remove('warn','danger');
   if(pct <= 30) fillEl.classList.add('danger');
   else if(pct <= 60) fillEl.classList.add('warn');
  }
  if(textEl){
   textEl.textContent = mathTimeLeft.toFixed(1) + 's';
  }

  if(mathTimeLeft <= 0){
   stopMathTimer();
   handleMathTimeout();
  }
 }, 100);
}

function handleMathTimeout(){
 if(mathAnswered || !currentMathProblem || activeAcademy !== 'math') return;
 mathAnswered = true;
 stopMathTimer();
 ensureDailyReset();
 data.mathStats.timeout = (Number(data.mathStats.timeout)||0) + 1;
 const timeoutStat=$('mathStatTimeout'); if(timeoutStat) timeoutStat.textContent=data.mathStats.timeout;
 save();
 const inp = $('mathAnswerInput');
 const btn = $('mathSubmitBtn');
 if(inp) inp.disabled = true;
 if(btn) btn.disabled = true;

 const limit = Math.max(3, Number(data.mathConfig?.timeLimit) || 10);
 $('mathExplainArea').innerHTML = `
  <div class="explanation-box">
   <div class="negative" style="margin-bottom:6px">
    ⏰ HẾT THỜI GIAN (${limit}s)! — ĐÁP ÁN ĐÚNG LÀ: ${currentMathProblem.answer}
   </div>
   <div style="white-space:pre-line">${currentMathProblem.steps}</div>
   <button class="btn btn-sm" style="margin-top:10px" onclick="nextMathProblem()">BÀI TOÁN TIẾP THEO →</button>
  </div>
 `;
}

function nextMathProblem(){
 stopMathTimer();
 currentMathProblem = generateVerifiedMathProblem(mathCategory, mathDifficulty);
 mathAnswered = false;
 renderMathAcademy();
}

function generateVerifiedMathProblem(cat, difficulty='easy'){
 const enabled = (data.mathConfig?.enabledCategories && data.mathConfig.enabledCategories.length)
  ? data.mathConfig.enabledCategories
  : ['Tính nhẩm','Phân số & Phần trăm','Đại số & Phương trình','Hình học','Xác suất & Logic'];

 const customCats = [...new Set((data.customMathQuestions||[]).filter(q=>q.active!==false).map(q=>q.category))];
 const chosenCat = (cat && cat !== 'ALL' && (enabled.includes(cat) || customCats.includes(cat)))
  ? cat
  : enabled[Math.floor(Math.random() * enabled.length)];

 const customPool = (data.customMathQuestions||[]).filter(q => q.active !== false && typeof q.question==='string' && q.question.trim() && Number.isFinite(Number(q.answer)) && typeof (q.steps||q.explain)==='string' && (cat==='ALL' || q.category===cat) && (!q.difficulty || q.difficulty===difficulty));
 if(customPool.length && (cat !== 'ALL' || Math.random() < 0.35)){
  const pick = customPool[Math.floor(Math.random()*customPool.length)];
  return {...pick};
 }

 if(chosenCat === 'Tính nhẩm'){
  const ranges = {easy:[8,8,5],medium:[30,25,15],hard:[90,70,50]};
  const [ra,rb,rc] = ranges[difficulty] || ranges.easy;
  const a = Math.floor(Math.random()*ra) + 2;
  const b = Math.floor(Math.random()*rb) + 2;
  const c = Math.floor(Math.random()*rc) + 1;
  const ans = a * b - c;
  if(!Number.isFinite(ans)) return generateVerifiedMathProblem('Tính nhẩm', difficulty);
  return {
   category: chosenCat,
   question: `Tính giá trị biểu thức: ${a} × ${b} − ${c} = ?`,
   answer: ans,
   steps: `Bước 1: Thực hiện phép nhân trước: ${a} × ${b} = ${a*b}.\nBước 2: Lấy kết quả trừ đi ${c}: ${a*b} − ${c} = ${ans}.`
  };
 }
 if(chosenCat === 'Phân số & Phần trăm'){
  const base = (Math.floor(Math.random()*(difficulty==='hard'?90:difficulty==='medium'?35:18)) + 2) * (difficulty==='hard'?100:50);
  const pctList = difficulty==='hard' ? [12,18,22,35,45,60] : [10, 15, 20, 25, 30, 40];
  const pct = pctList[Math.floor(Math.random()*pctList.length)];
  const ans = (base * pct) / 100;
  return {
   category: chosenCat,
   question: `Tính ${pct}% của ${base.toLocaleString('en-US')}.`,
   answer: ans,
   steps: `Bước 1: Đổi ${pct}% = ${pct}/100.\nBước 2: Nhân với ${base}: (${base} × ${pct}) / 100 = ${ans}.`
  };
 }
 if(chosenCat === 'Đại số & Phương trình'){
  const cap = difficulty==='hard'?60:difficulty==='medium'?30:19;
  const x = Math.floor(Math.random()*cap) + 2;
  const a = Math.floor(Math.random()*(difficulty==='hard'?18:8)) + 2;
  const b = Math.floor(Math.random()*(difficulty==='hard'?80:25)) + 3;
  const rhs = a * x + b;
  if((rhs - b) / a !== x) return generateVerifiedMathProblem('Đại số & Phương trình', difficulty);
  return {
   category: chosenCat,
   question: `Giải phương trình tìm x: ${a}x + ${b} = ${rhs}`,
   answer: x,
   steps: `Bước 1: Chuyển ${b} sang vế phải: ${a}x = ${rhs} − ${b} = ${rhs - b}.\nBước 2: Chia cả hai vế cho ${a}: x = ${rhs - b} / ${a} = ${x}.`
  };
 }
 if(chosenCat === 'Hình học'){
  const sideRange = difficulty==='hard'?45:difficulty==='medium'?25:15;
  const w = Math.floor(Math.random()*sideRange) + 4;
  const h = Math.floor(Math.random()*sideRange) + 4;
  const area = w * h;
  return {
   category: chosenCat,
   question: `Một hình chữ nhật có chiều dài ${w} cm và chiều rộng ${h} cm. Tính diện tích (cm²) của hình chữ nhật đó.`,
   answer: area,
   steps: `Bước 1: Áp dụng công thức diện tích hình chữ nhật S = dài × rộng.\nBước 2: S = ${w} × ${h} = ${area} (cm²).`
  };
 }
 const total = difficulty==='hard'?20:10;
 const red = Math.floor(Math.random()*(total/2-1)) + 2;
 const blue = total - red;
 const pct = Math.round(red/total*100);
 return {
  category: 'Xác suất & Logic',
  question: `Một hộp có ${red} viên bi đỏ và ${blue} viên bi xanh (tổng ${total} viên). Lấy ngẫu nhiên 1 viên bi, xác suất (%) lấy được bi đỏ là bao nhiêu?`,
  answer: pct,
  steps: `Bước 1: Tổng số kết quả có thể xảy ra là ${red} + ${blue} = ${total}.\nBước 2: Xác suất lấy bi đỏ = ${red}/${total} × 100% = ${pct}%.`
 };
}

function renderMathAcademy(){
 const enabled = (data.mathConfig?.enabledCategories && data.mathConfig.enabledCategories.length)
  ? data.mathConfig.enabledCategories
  : ['Tính nhẩm','Phân số & Phần trăm','Đại số & Phương trình','Hình học','Xác suất & Logic'];

 const enabledCustomCats = (data.customMathQuestions||[]).filter(q=>q.active!==false).map(q=>q.category);
 if(mathCategory !== 'ALL' && !enabled.includes(mathCategory) && !enabledCustomCats.includes(mathCategory)) mathCategory = 'ALL';
 if(!currentMathProblem) currentMathProblem = generateVerifiedMathProblem(mathCategory);

 const ws = $('academyWorkspace');
 const customCats = [...new Set((data.customMathQuestions||[]).filter(q=>q.active!==false).map(q=>q.category).filter(Boolean))];
 const cats = ['ALL', ...new Set([...enabled, ...customCats])];
 const targetQ = Math.max(1, Number(data.mathConfig?.questionsPerSession) || 10);
 const limitSec = Math.max(3, Number(data.mathConfig?.timeLimit) || 10);

 ws.innerHTML = `
  <div class="panel" style="border-color:var(--gold)">
   <div class="workspace-header">
    <div>
     <strong class="gold" style="font-size:17px">📐 MATH ACADEMY — THỬ THÁCH TỐC ĐỘ (${limitSec}s/CÂU)</strong>
     <div class="muted">Hoàn thành ${targetQ} câu đúng để nhận thưởng bài học • Có lời giải từng bước</div>
    </div>
    <button class="btn btn-sm secondary" onclick="closeAcademy()">Đóng ✕</button>
   </div>
   <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:14px">
    <div style="min-width:220px">
     <small class="muted">Dạng toán đang mở</small>
     <select onchange="mathCategory=this.value;nextMathProblem()">
      ${cats.map(c=>`<option value="${c}" ${mathCategory===c?'selected':''}>${c==='ALL'?'Tất cả dạng toán đang mở':c}</option>`).join('')}
     </select>
    </div>
    <div class="gold">Đúng trong phiên: <b>${mathSessionCorrect}/${targetQ}</b> (Đạt ${targetQ} câu nhận <b>+${fmt(data.rewardConfig.lessonComplete)}</b>)</div>
    <div style="min-width:150px"><small class="muted">Độ khó</small><select id="mathDifficulty" onchange="mathDifficulty=this.value;nextMathProblem()"><option value="easy" ${mathDifficulty==='easy'?'selected':''}>Dễ</option><option value="medium" ${mathDifficulty==='medium'?'selected':''}>Trung bình</option><option value="hard" ${mathDifficulty==='hard'?'selected':''}>Khó</option></select></div>
   </div>
   <div class="muted" style="margin:0 0 12px">Thống kê Toán: <b class="positive">Đúng <span id="mathStatCorrect">${data.mathStats?.correct||0}</span></b> · <b class="negative">Sai <span id="mathStatWrong">${data.mathStats?.wrong||0}</span></b> · <b>Hết giờ <span id="mathStatTimeout">${data.mathStats?.timeout||0}</span></b></div>

   <div class="quiz-box">
    <div style="display:flex;justify-content:space-between;align-items:center">
     <span class="badge">${currentMathProblem.category} · ${{easy:'Dễ',medium:'Trung bình',hard:'Khó'}[currentMathProblem.difficulty||mathDifficulty] || 'Dễ'}</span>
     <span class="muted">Mục tiêu: ${targetQ} câu</span>
    </div>

    <div class="math-timer-wrap">
     <div class="math-timer-head">
      <span class="muted">⏱ THỜI GIAN CÒN LẠI</span>
      <b class="gold" id="mathTimerText">${limitSec.toFixed(1)}s</b>
     </div>
     <div class="math-timer-track">
      <div class="math-timer-fill" id="mathTimerFill"></div>
     </div>
    </div>

    <h3 style="margin:12px 0;font-size:18px">${currentMathProblem.question}</h3>
    <div style="display:flex;gap:10px;max-width:420px">
     <input type="number" step="any" id="mathAnswerInput" placeholder="Nhập kết quả số..." ${mathAnswered?'disabled':''} onkeydown="if(event.key==='Enter')submitMathAnswer()">
     <button class="btn" id="mathSubmitBtn" onclick="submitMathAnswer()" ${mathAnswered?'disabled':''}>TRẢ LỜI</button>
    </div>
    <div id="mathExplainArea"></div>
   </div>
  </div>
 `;

 if(!mathAnswered && activeAcademy === 'math'){
  startMathTimer();
  setTimeout(()=>{ const inp = $('mathAnswerInput'); if(inp) inp.focus(); }, 50);
 }
}

function submitMathAnswer(){
 if(mathAnswered) return;
 const raw = ($('mathAnswerInput').value || '').trim();
 if(raw === ''){ showToast('Hãy nhập kết quả phép tính!'); return; }
 if(!/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(raw)){ showToast('Chỉ nhập một số hợp lệ, không nhập ký tự hoặc biểu thức!'); return; }
 const userAns = Number(raw);
 if(!Number.isFinite(userAns) || Math.abs(userAns) > 1e12){ showToast('Giá trị không hợp lệ hoặc vượt giới hạn cho phép!'); return; }
 if(!currentMathProblem || !Number.isFinite(Number(currentMathProblem.answer))){ showToast('Câu hỏi hiện tại bị lỗi dữ liệu. Hãy chuyển sang câu khác.'); return; }

 stopMathTimer();
 mathAnswered = true;
 $('mathAnswerInput').disabled = true;
 if($('mathSubmitBtn')) $('mathSubmitBtn').disabled = true;

 const isCorrect = Math.abs(userAns - currentMathProblem.answer) < 1e-6;
 const targetQ = Math.max(1, Number(data.mathConfig?.questionsPerSession) || 10);
 ensureDailyReset();

 if(isCorrect){
  data.mathStats.correct = (Number(data.mathStats.correct)||0) + 1;
  const correctStat=$('mathStatCorrect'); if(correctStat) correctStat.textContent=data.mathStats.correct;
  data.dailyState.mathCorrect++;
  data.lifetimeStats.totalMath++;
  mathSessionCorrect++;
  if(mathSessionCorrect >= targetQ){
   mathSessionCorrect = 0;
   data.dailyState.lessonsDone++;
   data.lifetimeStats.totalLessons++;
   creditReward({txId:`MATH_LESSON_${Date.now()}`, source:`Hoàn thành ${targetQ} câu Math Academy`, amountDollar: data.rewardConfig.lessonComplete, xpAmount: 25});
  }else{
   showToast(`✅ Chính xác! (${mathSessionCorrect}/${targetQ} câu để nhận thưởng bài học)`);
   render();
  }
 }else{
  data.mathStats.wrong = (Number(data.mathStats.wrong)||0) + 1;
  const wrongStat=$('mathStatWrong'); if(wrongStat) wrongStat.textContent=data.mathStats.wrong;
 }
 save();

 $('mathExplainArea').innerHTML = `
  <div class="explanation-box">
   <div class="${isCorrect?'positive':'negative'}" style="margin-bottom:6px">
    ${isCorrect ? '✔ ĐÁP ÁN CHÍNH XÁC!' : `✘ CHƯA ĐÚNG — ĐÁP ÁN ĐÚNG LÀ: ${currentMathProblem.answer}`}
   </div>
   <div style="white-space:pre-line">${currentMathProblem.steps}</div>
   <button class="btn btn-sm" style="margin-top:10px" onclick="nextMathProblem()">BÀI TOÁN TIẾP THEO →</button>
  </div>
 `;
}

/* ==========================================================================
   ROYAL ADMIN PANEL (ROLE AUTH, CRUD, JSON/CSV IMPORT, REWARD CONFIG)
   ========================================================================== */
function openAdminAuthModal(){
 if(isAdminAuthenticated){
  showPage('admin', $('adminNavBtn'));
  return;
 }
 $('adminPinInput').value = '';
 $('adminModal').classList.add('open');
}

function closeAdminModal(){
 $('adminModal').classList.remove('open');
}

async function verifyAdminPin(){
 const pin = ($('adminPinInput').value || '').trim();
 try{
  const res = await fetch('/api/admin/verify', {
   method: 'POST',
   headers: {'Content-Type': 'application/json'},
   body: JSON.stringify({pin})
  });
  const result = await res.json();
  if(result.ok){
   isAdminAuthenticated = true;
   $('adminNavBtn').style.display = 'block';
   $('roleBadge').textContent = '🛡️ ROYAL ADMIN';
   closeAdminModal();
   logAdminAudit('Đăng nhập Royal Admin Panel (Python Server) thành công');
   showPage('admin', $('adminNavBtn'));
   showToast('🛡️ Đã kích hoạt quyền ROYAL ADMIN!');
  }else{
   showToast('❌ Mã xác thực Admin không chính xác!');
  }
 }catch(e){
  showToast('❌ Không kết nối được máy chủ Python!');
 }
}

function logoutAdmin(){
 isAdminAuthenticated = false;
 $('adminNavBtn').style.display = 'none';
 $('roleBadge').textContent = '✦ PREMIUM MEMBER';
 showPage('home', document.querySelector('.nav button'));
 showToast('Đã thoát chế độ Admin.');
}

function logAdminAudit(action){
 data.adminAuditLogs.unshift({
  action,
  date: new Date().toLocaleString('vi-VN')
 });
 data.adminAuditLogs = data.adminAuditLogs.slice(0, 80);
 save();
}

function switchAdminTab(tab, btn){
 currentAdminTab = tab;
 document.querySelectorAll('#admin .subtab-btn').forEach(b=>b.classList.remove('active'));
 if(btn) btn.classList.add('active');
 renderAdminPanel();
}

function renderAdminPanel(){
 if(!isAdminAuthenticated) return;
 const box = $('adminTabContent');

 if(currentAdminTab === 'rewards'){
  const rc = data.rewardConfig;
  box.innerHTML = `
   <p class="muted">Cấu hình mức thưởng <b>$</b> (cộng trực tiếp vào <code>data.balance</code>):</p>
   <div class="grid" style="grid-template-columns:repeat(3,1fr)">
    <div><label class="muted">Học 5 từ vựng ($)</label><input type="number" id="rc_vocab5" value="${rc.vocab5}"></div>
    <div><label class="muted">Đúng 10 câu hỏi ($)</label><input type="number" id="rc_quiz10" value="${rc.quiz10}"></div>
    <div><label class="muted">Hoàn thành bài học ($)</label><input type="number" id="rc_lesson" value="${rc.lessonComplete}"></div>
    <div><label class="muted">Daily Quest đặc biệt ($)</label><input type="number" id="rc_daily" value="${rc.dailyBonus}"></div>
    <div><label class="muted">Main Quest Chương 1 ($)</label><input type="number" id="rc_mq1" value="${rc.mainChapter1}"></div>
    <div><label class="muted">Main Quest Chương 2 ($)</label><input type="number" id="rc_mq2" value="${rc.mainChapter2}"></div>
   </div>
   <button class="btn" onclick="saveRewardConfig()">LƯU CẤU HÌNH MỨC THƯỞNG $</button>
  `;
 }
 else if(currentAdminTab === 'vocab'){
  box.innerHTML = `
   <div class="vocab-card" style="margin-bottom:16px">
    <strong class="gold">+ THÊM TỪ VỰNG MỚI (ENGLISH ACADEMY)</strong>
    <div class="grid" style="grid-template-columns:repeat(3,1fr);margin-top:8px">
     <input id="av_word" placeholder="Từ tiếng Anh (vd: prosperity)">
     <input id="av_ipa" placeholder="Phiên âm IPA (vd: /prɒˈsperəti/)">
     <input id="av_pos" placeholder="Loại từ (noun/verb/adj...)">
     <input id="av_meaning" placeholder="Nghĩa tiếng Việt">
     <select id="av_level"><option>Beginner</option><option>Elementary</option><option selected>Intermediate</option><option>Upper Intermediate</option><option>Advanced</option></select>
     <select id="av_topic"><option>Giao tiếp hàng ngày</option><option>Công việc</option><option>Du lịch</option><option>Công nghệ</option><option>Giáo dục</option><option selected>Kinh doanh</option><option>Đời sống</option><option>Học thuật</option></select>
    </div>
    <input id="av_ex" placeholder="Ví dụ tiếng Anh">
    <input id="av_exvi" placeholder="Dịch nghĩa ví dụ">
    <button class="btn btn-sm" onclick="adminAddVocab()">THÊM TỪ VỰNG</button>
   </div>

   <div class="vocab-card" style="margin-bottom:16px">
    <strong class="gold">📥 NHẬP HÀNG LOẠT TỪ VỰNG (JSON HOẶC CSV)</strong>
    <p class="muted">Định dạng CSV mỗi dòng: <code>word,ipa,pos,meaning,example,exampleVi,level,topic</code></p>
    <textarea id="av_bulk" placeholder='Ví dụ CSV:
diplomacy,/dɪˈpləʊməsi/,noun,ngoại giao,Diplomacy prevented the conflict.,Ngoại giao đã ngăn chặn xung đột.,Advanced,Học thuật'></textarea>
    <button class="btn btn-sm secondary" onclick="adminBulkImportVocab()">NHẬP DỮ LIỆU HÀNG LOẠT</button>
   </div>

   <table>
    <thead><tr><th>TỪ</th><th>IPA</th><th>NGHĨA</th><th>CHỦ ĐỀ / CẤP ĐỘ</th><th>TRẠNG THÁI</th><th>THAO TÁC</th></tr></thead>
    <tbody>
     ${data.vocabList.map((v,i)=>`
      <tr>
       <td><b>${v.word}</b></td><td>${v.ipa}</td><td>${v.meaning}</td><td>${v.topic} (${v.level})</td>
       <td>${v.active!==false?'<span class="positive">Bật</span>':'<span class="negative">Tắt</span>'}</td>
       <td>
        <button class="btn btn-sm secondary" onclick="toggleVocabActive(${i})">Bật/Tắt</button>
        <button class="btn btn-sm danger" onclick="deleteVocab(${i})">Xóa</button>
       </td>
      </tr>
     `).join('')}
    </tbody>
   </table>
  `;
 }
 else if(currentAdminTab === 'questions'){
  const mc = data.mathConfig || {timeLimit:10, questionsPerSession:10, enabledCategories:[]};
  const allMathCats = ['Tính nhẩm','Phân số & Phần trăm','Đại số & Phương trình','Hình học','Xác suất & Logic'];
  box.innerHTML = `
   <div class="vocab-card" style="margin-bottom:16px">
    <strong class="gold">⏱ CẤU HÌNH MATH ACADEMY (THỜI GIAN, SỐ CÂU HỎI &amp; DẠNG TOÁN)</strong>
    <div class="grid" style="grid-template-columns:1fr 1fr;margin-top:8px">
     <div>
      <label class="muted">Thời gian mỗi câu (giây)</label>
      <input type="number" id="mc_time" min="3" max="120" value="${mc.timeLimit || 10}">
     </div>
     <div>
      <label class="muted">Số câu hỏi hoàn thành bài học</label>
      <input type="number" id="mc_count" min="1" max="50" value="${mc.questionsPerSession || 10}">
     </div>
    </div>
    <label class="muted">Các dạng câu hỏi được mở trong Math Academy:</label>
    <div style="display:flex;flex-wrap:wrap;gap:12px;margin:8px 0 12px">
     ${allMathCats.map(cat=>`
      <label style="display:flex;align-items:center;gap:6px;background:#131722;padding:6px 10px;border-radius:8px;border:1px solid #353b4b;cursor:pointer;font-size:12.5px">
       <input type="checkbox" class="mc-cat-chk" value="${cat}" style="width:auto;margin:0" ${mc.enabledCategories.includes(cat)?'checked':''}>
       <span>${cat}</span>
      </label>
     `).join('')}
    </div>
    <button class="btn btn-sm" onclick="saveMathAdminConfig()">LƯU CẤU HÌNH MATH ACADEMY</button>
   </div>

   <div class="vocab-card" style="margin-bottom:16px">
    <strong class="gold">📂 UPLOAD FILE ĐỀ TIẾNG ANH (.DOCX WORD, .TXT, .CSV, .JSON)</strong>
    <p class="muted" style="margin:6px 0">
     • <b>File Word (.DOCX) / .TXT:</b> Tự động đọc đề dạng <code>Câu 1... A. ... B. ... C. ... D. ...</code> và tự ghép <b>bảng đáp án cuối đề</b> kiểu <code>1.A 2.B 3.C</code> hoặc <code>1A 2B 3C</code>.<br>
     • <b>Chế độ chống cày tiền:</b> Tự động xáo trộn thứ tự câu hỏi &amp; tráo vị trí 4 đáp án A/B/C/D mỗi lần làm bài.
    </p>
    <div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin:10px 0">
     <label style="display:flex;align-items:center;gap:6px;background:#131722;padding:7px 12px;border-radius:8px;border:1px solid #493c26;cursor:pointer;font-size:12.5px">
      <input type="checkbox" style="width:auto;margin:0" ${data.engShuffle!==false?'checked':''} onchange="data.engShuffle=this.checked;window._engOrder=null;save();showToast(this.checked?'🔀 Đã bật xáo trộn đáp án & câu hỏi!':'Đã tắt xáo trộn đáp án.')">
      <span>🔀 Tự động xáo trộn đáp án A/B/C/D mỗi lần làm đề</span>
     </label>
    </div>
    <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-top:8px">
     <input type="file" id="engFileUpload" accept=".docx,.json,.csv,.txt" style="max-width:360px;margin:0" onchange="handleEnglishFileUpload(event)">
     <button class="btn btn-sm secondary" onclick="downloadEnglishSampleFile()">⬇ TẢI FILE ĐỀ MẪU (.TXT)</button>
     <button class="btn btn-sm danger" onclick="clearUploadedEnglishQuestions()">🗑️ XÓA ĐỀ ĐÃ UPLOAD</button>
    </div>
   </div>

   <div class="vocab-card" style="margin-bottom:16px">
    <strong class="gold">+ THÊM TỪNG CÂU HỎI THỦ CÔNG (ENGLISH / MATH)</strong>
    <div class="grid" style="grid-template-columns:1fr 1fr;margin-top:8px">
     <select id="aq_academy"><option value="english">English Academy</option><option value="math">Math Academy</option></select>
     <input id="aq_tag" placeholder="Chuyên đề / Dạng bài (vd: TOEIC Business / Ma trận)">
     <select id="aq_difficulty"><option value="easy">Dễ</option><option value="medium" selected>Trung bình</option><option value="hard">Khó</option></select>
    </div>
    <input id="aq_q" placeholder="Nội dung câu hỏi">
    <input id="aq_opts" placeholder="4 đáp án cách nhau bởi dấu | (English) hoặc để trống (Math)">
    <input id="aq_ans" placeholder="Index đáp án đúng (0-3 cho English) hoặc Kết quả số (cho Math)">
    <input id="aq_exp" placeholder="Lời giải chi tiết">
    <button class="btn btn-sm" onclick="adminAddQuestion()">LƯU CÂU HỎI</button>
   </div>
   <div class="vocab-card" style="margin:14px 0">
    <strong class="gold">📐 NGÂN HÀNG CÂU HỎI MATH – QUẢN LÝ CRUD</strong>
    <p class="muted">Câu hỏi tùy chỉnh hỗ trợ dạng số hiện tại. Có thể tạo chuyên đề mới bằng cách nhập tên dạng bài khác.</p>
    <div style="max-height:360px;overflow:auto">
     ${(data.customMathQuestions||[]).map(q=>`<div style="display:flex;justify-content:space-between;gap:10px;align-items:center;border-bottom:1px solid #333;padding:8px 0;flex-wrap:wrap"><div><b>${q.question}</b><div class="muted">${q.category||'Toán'} · ${q.difficulty||'easy'} · Đáp án: ${q.answer} · ${q.active===false?'Đang tắt':'Đang bật'}</div></div><div style="display:flex;gap:5px"><button class="btn btn-sm secondary" onclick="adminToggleMathQuestion('${q.id}')">Bật/Tắt</button><button class="btn btn-sm secondary" onclick="adminEditMathQuestion('${q.id}')">Sửa</button><button class="btn btn-sm danger" onclick="adminDeleteMathQuestion('${q.id}')">Xóa</button></div></div>`).join('') || '<p class="muted">Chưa có câu hỏi Toán tùy chỉnh.</p>'}
    </div>
   </div>
   <p class="muted">Hiện có <b>${data.englishQuestions.length}</b> câu hỏi English và <b>${(data.customMathQuestions||[]).length}</b> câu hỏi Math tùy chỉnh (cộng với bộ sinh đề tự động).</p>
  `;
 }
 else if(currentAdminTab === 'historyAdmin'){
  const countries = Object.keys(data.historyContent);
  box.innerHTML = `
   <div class="vocab-card" style="margin-bottom:16px">
    <strong class="gold">+ THÊM BÀI ĐỌC &amp; NGUỒN THAM KHẢO LỊCH SỬ</strong>
    <div class="grid" style="grid-template-columns:1fr 1fr 1fr;margin-top:8px">
     <select id="ah_country">${countries.map(c=>`<option>${c}</option>`).join('')}</select>
     <input id="ah_topic" placeholder="Chủ đề / Triều đại">
     <select id="ah_status"><option value="verified">Sự kiện xác nhận</option><option value="debate">Chủ đề còn tranh luận</option></select>
    </div>
    <input id="ah_title" placeholder="Tiêu đề bài đọc lịch sử">
    <textarea id="ah_summary" placeholder="Nội dung tóm tắt sử học"></textarea>
    <input id="ah_source" placeholder="Nguồn tham khảo đáng tin cậy">
    <button class="btn btn-sm" onclick="adminAddHistoryReading()">XUẤT BẢN BÀI ĐỌC LỊCH SỬ</button>
   </div>
  `;
 }
 else if(currentAdminTab === 'questsAdmin'){
  box.innerHTML = `
   <p class="muted">Danh sách Daily Quest đang hoạt động (mức thưởng đồng bộ trực tiếp với bảng cấu hình $):</p>
   <table>
    <thead><tr><th>NHIỆM VỤ</th><th>MỤC TIÊU</th><th>THƯỞNG $</th><th>XP</th></tr></thead>
    <tbody>
     ${DEFAULT_DAILY_QUESTS.map(q=>`
      <tr><td>${q.icon} <b>${q.title}</b></td><td>${q.target}</td><td class="gold">${fmt(data.rewardConfig[q.rewardKey]||20)}</td><td>+${q.xp} XP</td></tr>
     `).join('')}
    </tbody>
   </table>
  `;
 }
 else if(currentAdminTab === 'audit'){
  box.innerHTML = `
   <div class="section-title">NHẬT KÝ QUẢN TRỊ (ADMIN AUDIT LOGS)</div>
   <div class="history">
    ${(data.adminAuditLogs||[]).map(l=>`<p>${l.date} — <b>${l.action}</b></p>`).join('') || '<p class="muted">Chưa có nhật ký.</p>'}
   </div>
  `;
 }
}

function saveRewardConfig(){
 data.rewardConfig.vocab5 = Math.max(1, Number($('rc_vocab5').value) || 20);
 data.rewardConfig.quiz10 = Math.max(1, Number($('rc_quiz10').value) || 30);
 data.rewardConfig.lessonComplete = Math.max(1, Number($('rc_lesson').value) || 50);
 data.rewardConfig.dailyBonus = Math.max(1, Number($('rc_daily').value) || 100);
 data.rewardConfig.mainChapter1 = Math.max(1, Number($('rc_mq1').value) || 300);
 data.rewardConfig.mainChapter2 = Math.max(1, Number($('rc_mq2').value) || 500);
 logAdminAudit('Cập nhật bảng cấu hình mức thưởng $');
 render();
 showToast('✅ Đã cập nhật mức thưởng $ toàn hệ thống!');
}

function adminAddVocab(){
 const word = $('av_word').value.trim();
 const meaning = $('av_meaning').value.trim();
 if(!word || !meaning){ showToast('Vui lòng nhập từ tiếng Anh và nghĩa!'); return; }
 data.vocabList.unshift({
  id: 'v_' + Date.now(),
  word,
  ipa: $('av_ipa').value.trim() || '/.../',
  pos: $('av_pos').value.trim() || 'noun',
  meaning,
  example: $('av_ex').value.trim() || `Example sentence with ${word}.`,
  exampleVi: $('av_exvi').value.trim() || `Câu ví dụ với từ ${word}.`,
  level: $('av_level').value,
  topic: $('av_topic').value,
  active: true
 });
 logAdminAudit(`Thêm từ vựng mới: ${word}`);
 save();
 renderAdminPanel();
 showToast(`✅ Đã xuất bản từ vựng "${word}" cho toàn bộ người chơi!`);
}

function adminBulkImportVocab(){
 const raw = ($('av_bulk').value || '').trim();
 if(!raw) return;
 let count = 0;
 try{
  if(raw.startsWith('[')){
   const arr = JSON.parse(raw);
   arr.forEach(item=>{
    if(item.word && item.meaning){
     data.vocabList.unshift({id:'v_'+Date.now()+'_'+count, ipa:'/.../', pos:'noun', example:'', exampleVi:'', level:'Intermediate', topic:'Học thuật', active:true, ...item});
     count++;
    }
   });
  }else{
   raw.split('\n').forEach(line=>{
    const parts = line.split(',').map(s=>s.trim());
    if(parts.length >= 4 && parts[0]){
     data.vocabList.unshift({
      id:'v_'+Date.now()+'_'+count,
      word:parts[0], ipa:parts[1]||'/.../', pos:parts[2]||'noun', meaning:parts[3],
      example:parts[4]||'', exampleVi:parts[5]||'', level:parts[6]||'Intermediate', topic:parts[7]||'Học thuật', active:true
     });
     count++;
    }
   });
  }
  logAdminAudit(`Nhập hàng loạt ${count} từ vựng`);
  save();
  renderAdminPanel();
  showToast(`✅ Đã nhập thành công ${count} từ vựng!`);
 }catch(e){
  showToast('❌ Lỗi định dạng JSON/CSV!');
 }
}

function toggleVocabActive(idx){
 data.vocabList[idx].active = !(data.vocabList[idx].active !== false);
 logAdminAudit(`Bật/tắt từ vựng: ${data.vocabList[idx].word}`);
 save();
 renderAdminPanel();
}

function deleteVocab(idx){
 const w = data.vocabList[idx].word;
 data.vocabList.splice(idx, 1);
 logAdminAudit(`Xóa từ vựng: ${w}`);
 save();
 renderAdminPanel();
}

function adminAddQuestion(){
 const acad = $('aq_academy').value;
 const q = $('aq_q').value.trim();
 const exp = $('aq_exp').value.trim();
 if(!q || !exp){ showToast('Vui lòng nhập câu hỏi và lời giải!'); return; }
 if(acad === 'english'){
  const opts = $('aq_opts').value.split('|').map(s=>s.trim()).filter(Boolean);
  const ans = Number($('aq_ans').value);
  if(opts.length !== 4 || !Number.isInteger(ans) || ans < 0 || ans > 3){ showToast('English cần đúng 4 lựa chọn và chỉ số đáp án đúng từ 0 đến 3!'); return; }
  data.englishQuestions.unshift({
   id:'eq_'+Date.now(), type:'mcq', grammar:$('aq_tag').value.trim()||'Tổng hợp',
   level:$('aq_difficulty').value, q, options:opts, answer:ans, explain:exp, topic:$('aq_tag').value.trim()||'TOEIC tổng hợp', active:true
  });
 }else{
  const ansRaw = $('aq_ans').value.trim();
  if(!/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(ansRaw) || !Number.isFinite(Number(ansRaw))){ showToast('Đáp án Toán phải là một số hợp lệ!'); return; }
  if(!Array.isArray(data.customMathQuestions)) data.customMathQuestions = [];
  data.customMathQuestions.unshift({
   id:'mq_'+Date.now(), type:'numeric', difficulty:$('aq_difficulty').value, category:$('aq_tag').value.trim()||'Toán nâng cao',
   question:q, answer:Number(ansRaw), steps:exp, active:true
  });
 }
 logAdminAudit(`Thêm câu hỏi mới vào ${acad}`);
 save();
 renderAdminPanel();
 showToast('✅ Đã xuất bản câu hỏi mới!');
}

function adminToggleMathQuestion(id){
 const q=(data.customMathQuestions||[]).find(x=>x.id===id); if(!q)return;
 q.active=q.active===false; save(); renderAdminPanel();
}
function adminDeleteMathQuestion(id){
 const q=(data.customMathQuestions||[]).find(x=>x.id===id); if(!q)return;
 if(!confirm('Xóa câu hỏi Toán này?'))return;
 data.customMathQuestions=data.customMathQuestions.filter(x=>x.id!==id); save(); renderAdminPanel();
}
function adminEditMathQuestion(id){
 const q=(data.customMathQuestions||[]).find(x=>x.id===id); if(!q)return;
 const question=prompt('Nội dung câu hỏi:',q.question); if(question===null)return;
 const answer=prompt('Đáp án số:',String(q.answer)); if(answer===null)return;
 const steps=prompt('Lời giải từng bước:',q.steps||''); if(steps===null)return;
 const category=prompt('Dạng bài / chuyên đề:',q.category||'Toán'); if(category===null)return;
 const difficulty=prompt('Độ khó: easy / medium / hard',q.difficulty||'medium'); if(difficulty===null)return;
 if(!/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(answer.trim()) || !Number.isFinite(Number(answer)) || !question.trim() || !steps.trim() || !category.trim() || !['easy','medium','hard'].includes(difficulty)){
  showToast('Dữ liệu sửa không hợp lệ.'); return;
 }
 Object.assign(q,{question:question.trim(),answer:Number(answer),steps:steps.trim(),category:category.trim(),difficulty});
 save(); renderAdminPanel(); showToast('Đã cập nhật câu hỏi Toán.');
}

function saveMathAdminConfig(){
 const timeLimit = Math.max(3, Math.min(120, Number($('mc_time').value) || 10));
 const questionsPerSession = Math.max(1, Math.min(50, Number($('mc_count').value) || 10));
 const checked = Array.from(document.querySelectorAll('.mc-cat-chk:checked')).map(el => el.value);
 if(!checked.length){
  showToast('⚠️ Phải chọn ít nhất 1 dạng toán!');
  return;
 }
 data.mathConfig = {
  timeLimit,
  questionsPerSession,
  enabledCategories: checked
 };
 currentMathProblem = null;
 logAdminAudit(`Cập nhật Math Academy: ${timeLimit}s/câu, ${questionsPerSession} câu/phiên, ${checked.length} dạng toán`);
 save();
 showToast(`✅ Đã lưu cấu hình Math Academy (${timeLimit}s/câu • ${questionsPerSession} câu)!`);
}

function downloadEnglishSampleFile(){
 const sample = [
  'If she _____ harder, she would pass the royal exam. | studies | studied | has studied | will study | B | Câu điều kiện loại 2 dùng V2/ed (studied). | Câu điều kiện',
  'By the time we arrived, the train _____. | left | has left | had left | was leaving | C | Hành động xảy ra trước một hành động quá khứ khác dùng Quá khứ hoàn thành (had left). | Các thì hoàn thành',
  'He insisted _____ paying for the dinner himself. | on | in | at | for | A | Cấu trúc cố định: insist on + V-ing (khăng khăng làm gì). | Giới từ'
 ].join('\n');
 const blob = new Blob([sample], {type:'text/plain;charset=utf-8'});
 const a = document.createElement('a');
 a.href = URL.createObjectURL(blob);
 a.download = 'mau-de-tieng-anh-royal-dice.txt';
 a.click();
}

function clearUploadedEnglishQuestions(){
 const before = data.englishQuestions.length;
 data.englishQuestions = data.englishQuestions.filter(q => !String(q.id).startsWith('eq_up_'));
 const removed = before - data.englishQuestions.length;
 window._engOrder = null;
 logAdminAudit(`Xóa ${removed} câu hỏi English đã upload`);
 save();
 renderAdminPanel();
 showToast(`🗑️ Đã xóa ${removed} câu hỏi từ các file upload!`);
}

function parseSmartEnglishExamText(rawText, fileName){
 const letterMap = {A:0, B:1, C:2, D:3};
 const parsedQuestions = [];

 // 1. Hỗ trợ định dạng phân tách bằng dấu | (nếu có)
 const pipeLines = rawText.split(/\r?\n/).map(l => l.trim()).filter(l => l.includes('|'));
 if(pipeLines.length >= 1){
  pipeLines.forEach((line, idx)=>{
   const parts = line.split('|').map(s => s.trim());
   if(parts.length >= 6){
    const q = parts[0];
    const opts = [parts[1], parts[2], parts[3], parts[4]].filter(Boolean);
    const ansRaw = parts[5].toUpperCase();
    const ansIdx = (ansRaw in letterMap) ? letterMap[ansRaw] : Number(ansRaw);
    const explain = parts[6] || ('Đáp án đúng là: ' + (opts[ansIdx] || ''));
    const grammar = parts[7] || fileName;
    if(q && opts.length >= 2 && Number.isInteger(ansIdx) && ansIdx >= 0 && ansIdx < opts.length){
     parsedQuestions.push({q, options:opts, answer:ansIdx, explain, grammar});
    }
   }
  });
  if(parsedQuestions.length) return parsedQuestions;
 }

 // 2. Trích xuất bảng đáp án kiểu "1.A 2.B 3.C" hoặc "1A 2B 3C" hoặc "1 - A" ở cuối đề
 const answerKeyMap = {};
 // Tìm vị trí bắt đầu phần bảng đáp án (nếu có tiêu đề ĐÁP ÁN / ANSWER KEY)
 const keyHeaderRegex = /(?:ĐÁP\s*ÁN|ANSWER\s*KEY|BẢNG\s*ĐÁP\s*ÁN|KEY)\s*[:\-]?/i;
 const headerMatch = rawText.match(keyHeaderRegex);
 let questionSection = rawText;
 let answerSection = '';

 if(headerMatch && headerMatch.index > rawText.length * 0.35){
  questionSection = rawText.slice(0, headerMatch.index);
  answerSection = rawText.slice(headerMatch.index);
 } else {
  // Nếu không có tiêu đề "ĐÁP ÁN", quét các cụm "1.A 2.B 3C" xuất hiện dày đặc ở nửa cuối văn bản
  const tailText = rawText.slice(Math.floor(rawText.length * 0.5));
  const compactMatches = tailText.match(/(?:^|[\s,;|\t])(\d{1,3})\s*[\.\-\):]?\s*([A-D])(?=$|[\s,;|\t\d])/gi);
  if(compactMatches && compactMatches.length >= 2){
   answerSection = tailText;
  }
 }

 // Bắt mọi cặp số câu + đáp án A/B/C/D trong vùng đáp án (kể cả dính liền như 1.A2B 3C)
 const pairRegex = /(\d{1,3})\s*[\.\-\):]?\s*([A-D])(?=[\s,;|\t\d\.]|$)/gi;
 let m;
 const scanTarget = answerSection || rawText;
 while((m = pairRegex.exec(scanTarget)) !== null){
  const qNum = Number(m[1]);
  const ansChar = m[2].toUpperCase();
  if(qNum > 0 && ansChar in letterMap){
   answerKeyMap[qNum] = letterMap[ansChar];
  }
 }

 // 3. Tách từng câu hỏi trong phần thân đề: "Câu 1:", "Question 1.", "1.", "1)"
 const normalized = questionSection.replace(/\r\n/g, '\n');
 const qStartRegex = /(?:^|\n)\s*(?:Câu|Question|Bài)?\s*(\d{1,3})\s*[\.\):\-]\s+/gi;
 const markers = [];
 let qm;
 while((qm = qStartRegex.exec(normalized)) !== null){
  markers.push({
   num: Number(qm[1]),
   start: qm.index,
   bodyStart: qm.index + qm[0].length
  });
 }

 for(let i = 0; i < markers.length; i++){
  const cur = markers[i];
  const nextStart = (i + 1 < markers.length) ? markers[i+1].start : normalized.length;
  const block = normalized.slice(cur.bodyStart, nextStart).trim();

  // Tách 4 lựa chọn A. B. C. D. (hỗ trợ cả nằm cùng 1 dòng hoặc xuống dòng)
  const optRegex = /(?:^|\s|\n)([A-D])[\.\)]\s+([\s\S]*?)(?=(?:\s|\n)[A-D][\.\)]\s+|(?:\s|\n)(?:Đáp án|Key|Giải thích)\s*:|$)/gi;
  const opts = [];
  let firstOptPos = -1;
  let om;
  while((om = optRegex.exec(block)) !== null){
   if(firstOptPos === -1) firstOptPos = om.index;
   const letter = om[1].toUpperCase();
   const idx = letterMap[letter];
   opts[idx] = om[2].replace(/\s+/g, ' ').trim();
  }

  const cleanOpts = [opts[0], opts[1], opts[2], opts[3]].filter(Boolean);
  if(firstOptPos > 0 && cleanOpts.length >= 2){
   const qText = block.slice(0, firstOptPos).replace(/\s+/g, ' ').trim();
   // Kiểm tra xem ngay dưới câu hỏi có dòng "Đáp án: X" riêng không, nếu không lấy từ bảng đáp án cuối file
   const inlineAnsMatch = block.match(/(?:Đáp\s*án|Answer|Key)\s*[:\-]?\s*([A-D])/i);
   let ansIdx = inlineAnsMatch ? letterMap[inlineAnsMatch[1].toUpperCase()] : answerKeyMap[cur.num];

   if(qText && Number.isInteger(ansIdx) && ansIdx >= 0 && ansIdx < cleanOpts.length){
    parsedQuestions.push({
     q: qText,
     options: cleanOpts,
     answer: ansIdx,
     explain: `Câu ${cur.num} (từ file ${fileName}) — Đáp án theo bảng khóa đề.`,
     grammar: fileName.replace(/\.[^.]+$/, '')
    });
   }
  }
 }

 return parsedQuestions;
}

async function handleEnglishFileUpload(event){
 const file = event.target.files[0];
 if(!file) return;
 const lowerName = file.name.toLowerCase();

 try{
  let rawText = '';
  if(lowerName.endsWith('.docx')){
   const formData = new FormData();
   formData.append('file', file);
   const res = await fetch('/api/upload-docx', {method: 'POST', body: formData});
   const result = await res.json();
   if(!result.ok){
    showToast('❌ ' + (result.error || 'Không đọc được file Word'));
    event.target.value = '';
    return;
   }
   const parsed = result.questions || [];
   let addedDocx = 0;
   parsed.forEach((item, idx)=>{
    data.englishQuestions.unshift({
     id: 'eq_up_' + Date.now() + '_' + idx,
     type: 'mcq',
     grammar: item.grammar || file.name,
     level: 'Intermediate',
     q: item.q,
     options: item.options,
     answer: item.answer,
     explain: item.explain,
     active: true
    });
    addedDocx++;
   });
   if(addedDocx > 0){
    window._engOrder = null;
    logAdminAudit(`Python đọc Word "${file.name}": nạp ${addedDocx} câu hỏi`);
    save();
    renderAdminPanel();
    showToast(`🐍 Python đã đọc file <b>${file.name}</b> và nạp <b>${addedDocx}</b> câu hỏi (tự động xáo trộn đáp án)!`);
   }else{
    showToast('⚠️ Python đã đọc file nhưng chưa khớp được cặp Câu hỏi + Đáp án A/B/C/D.');
   }
   event.target.value = '';
   return;
  } else {
   rawText = await file.text();
  }

  rawText = rawText.trim();
  if(!rawText){
   showToast('❌ File không có nội dung văn bản!');
   event.target.value = '';
   return;
  }

  let added = 0;
  if(lowerName.endsWith('.json') || rawText.startsWith('[')){
   const arr = JSON.parse(rawText);
   if(!Array.isArray(arr)) throw new Error('JSON phải là một mảng câu hỏi');
   const letterMap = {A:0, B:1, C:2, D:3};
   arr.forEach((item, idx)=>{
    if(item.q && Array.isArray(item.options) && item.options.length >= 2){
     let ansIdx = Number(item.answer);
     if(typeof item.answer === 'string'){
      ansIdx = letterMap[item.answer.trim().toUpperCase()] ?? Number(item.answer);
     }
     if(Number.isInteger(ansIdx) && ansIdx >= 0 && ansIdx < item.options.length){
      data.englishQuestions.unshift({
       id: 'eq_up_' + Date.now() + '_' + idx,
       type: 'mcq',
       grammar: item.grammar || file.name,
       level: item.level || 'Intermediate',
       q: String(item.q).trim(),
       options: item.options.map(o => String(o).trim()),
       answer: ansIdx,
       explain: item.explain || ('Đáp án đúng là ' + item.options[ansIdx]),
       active: true
      });
      added++;
     }
    }
   });
  } else {
   const parsed = parseSmartEnglishExamText(rawText, file.name);
   parsed.forEach((item, idx)=>{
    data.englishQuestions.unshift({
     id: 'eq_up_' + Date.now() + '_' + idx,
     type: 'mcq',
     grammar: item.grammar || 'Đề Word tải lên',
     level: 'Intermediate',
     q: item.q,
     options: item.options,
     answer: item.answer,
     explain: item.explain,
     active: true
    });
    added++;
   });
  }

  if(added > 0){
   window._engOrder = null;
   logAdminAudit(`Upload đề "${file.name}": nạp thành công ${added} câu hỏi`);
   save();
   renderAdminPanel();
   showToast(`✅ Đã đọc file <b>${file.name}</b> và nạp thành công <b>${added}</b> câu hỏi (tự động xáo trộn đáp án)!`);
  } else {
   showToast('⚠️ Chưa nhận diện được cặp Câu hỏi + Đáp án A/B/C/D. Hãy kiểm tra lại định dạng câu và bảng đáp án!');
  }
 } catch(err){
  showToast('❌ Lỗi xử lý file: ' + err.message);
 }
 event.target.value = '';
}

function adminAddHistoryReading(){
 const country = $('ah_country').value;
 const title = $('ah_title').value.trim();
 const summary = $('ah_summary').value.trim();
 const source = $('ah_source').value.trim();
 if(!title || !summary || !source){ showToast('Vui lòng điền đủ tiêu đề, nội dung và nguồn tham khảo!'); return; }
 data.historyContent[country].readings.unshift({
  id:'hr_'+Date.now(),
  topic:$('ah_topic').value.trim() || 'Chuyên đề mới',
  title, status:$('ah_status').value, source, summary,
  timeline:[], figures:[]
 });
 logAdminAudit(`Thêm bài đọc lịch sử (${country}): ${title}`);
 save();
 renderAdminPanel();
 showToast('✅ Đã xuất bản bài đọc lịch sử!');
}

/* ==========================================================================
   BACKUP, RESTORE & RESET
   ========================================================================== */
function exportBackup(){
 const blob = new Blob([JSON.stringify(data, null, 2)], {type:'application/json'});
 const a = document.createElement('a');
 a.href = URL.createObjectURL(blob);
 a.download = `royal-dice-v2.2-backup-${todayKey()}.json`;
 a.click();
}

function importBackup(e){
 const file = e.target.files[0];
 if(!file) return;
 const reader = new FileReader();
 reader.onload = ev => {
  try{
   const imported = JSON.parse(ev.target.result);
   if(typeof imported.balance !== 'number') throw new Error('Invalid');
   data = {...initial, ...imported};
   render();
   showToast('✅ Đã phục hồi dữ liệu thành công!');
  }catch(err){
   showToast('❌ File sao lưu không hợp lệ!');
  }
 };
 reader.readAsText(file);
}

function resetAll(){
 if(busy) return;
 if(!confirm('Bạn có chắc muốn xóa toàn bộ tiến trình V2.2?')) return;
 data = JSON.parse(JSON.stringify(initial));
 $('d1').textContent = '?';
 $('d2').textContent = '?';
 $('d3').textContent = '?';
 $('total').textContent = '?';
 $('result').textContent = 'GAME ĐÃ RESET';
 render();
}

render();
syncFromPythonServer();
