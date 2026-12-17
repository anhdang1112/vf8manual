// Danh mục chức năng. Mỗi mục chỉ TRỎ tới phần có sẵn trong HDSD (s = id mục cấp 2, h = tên tiêu đề cấp 1 cần lấy).
// Không có nội dung tự viết ở đây: trang chi tiết hiển thị nguyên văn HDSD.
window.TOPIC_GROUPS = [
  {name: "Bắt đầu lái", topics: [
    {id: "khoi-dong", ic: "power", t: "Khởi động & tắt xe", refs: [{s: 1370954}]},
    {id: "can-so", ic: "lever", t: "Cần số & chế độ lái", refs: [{s: 1370955}]},
    {id: "chia-khoa", ic: "key", t: "Chìa khóa & khóa xe", refs: [{s: 1370938}]},
    {id: "phanh-tay", ic: "parking", t: "Phanh tay điện tử & giữ phanh", refs: [{s: 1370961, h: ["Phanh tay xe điện tử", "Giữ phanh tự động"]}]},
    {id: "phanh-tai-sinh", ic: "regen", t: "Phanh tái sinh", refs: [{s: 1370961, h: ["Phanh tái sinh"]}]},
    {id: "vo-lang", ic: "steering", t: "Vô lăng & công tắc", refs: [{s: 1370956}]},
    {id: "ghe", ic: "seat", t: "Chỉnh ghế", refs: [{s: 1370944}]},
    {id: "guong", ic: "mirror", t: "Gương", refs: [{s: 1370957}]},
    {id: "den", ic: "bulb", t: "Đèn, xi-nhan, đèn khẩn cấp", refs: [{s: 1370958}]},
    {id: "gat-mua", ic: "wiper", t: "Gạt mưa & rửa kính", refs: [{s: 1370960}]}
  ]},
  {name: "Sạc & pin", topics: [
    {id: "sac", ic: "plug", t: "Hướng dẫn sạc", refs: [{s: 1370974}]},
    {id: "pin", ic: "battery", t: "Thông tin pin", refs: [{s: 1370975}]},
    {id: "tiet-kiem", ic: "leaf", t: "Lái xe tiết kiệm năng lượng", refs: [{s: 1370962, h: ["Lái xe tiết kiệm năng lượng"]}]}
  ]},
  {name: "An toàn & hỗ trợ lái (ADAS)", topics: [
    {id: "day-dai", ic: "belt", t: "Dây an toàn", refs: [{s: 1370945}]},
    {id: "ghe-tre-em", ic: "child", t: "Ghế an toàn cho trẻ em", refs: [{s: 1370946}]},
    {id: "tui-khi", ic: "shield", t: "Túi khí", refs: [{s: 1370947}]},
    {id: "acc", ic: "cruise", t: "ACC – kiểm soát hành trình thích ứng", refs: [{s: 1370948, h: ["ACC- Kiểm soát hành trình thích ứng"]}]},
    {id: "giu-lan", ic: "lane", t: "Hỗ trợ giữ làn", refs: [{s: 1370949}]},
    {id: "aeb", ic: "stop", t: "Phanh khẩn cấp tự động (F-AEB)", refs: [{s: 1370950}]},
    {id: "canh-bao", ic: "alert", t: "Cảnh báo điểm mù & va chạm", refs: [{s: 1370951}]},
    {id: "do-xe", ic: "camera", t: "Hỗ trợ đỗ xe & camera 360°", refs: [{s: 1370952}]}
  ]},
  {name: "Màn hình & tiện ích", topics: [
    {id: "man-hinh", ic: "screen", t: "Màn hình giải trí", refs: [{s: 1370965, h: ["Tổng quan Màn hình thông tin giải trí", "Sử dụng Màn hình thông tin giải trí", "Thông báo & Điều khiển nhanh"]}]},
    {id: "den-canh-bao", ic: "telltale", t: "Đèn cảnh báo trên taplo", refs: [{s: 1370967, h: ["Đèn cảnh báo và Đèn báo"]}]},
    {id: "dieu-hoa", ic: "snow", t: "Điều hòa", refs: [{s: 1370971}]},
    {id: "dien-thoai", ic: "mobile", t: "Điện thoại, CarPlay/Android Auto, USB", refs: [{s: 1370969}]},
    {id: "dan-duong", ic: "compass", t: "Dẫn đường", refs: [{s: 1370968}]},
    {id: "app", ic: "app", t: "Ứng dụng VinFast", refs: [{s: 1370970}]}
  ]},
  {name: "Sự cố & hỗ trợ", topics: [
    {id: "ap-suat-lop", ic: "tire", t: "Áp suất lốp", refs: [{s: 1370979, h: ["Áp suất lốp", "Hệ thống giám sát áp suất lốp"]}]},
    {id: "ac-quy", ic: "bolt", t: "Ắc quy 12V & khởi động bằng nguồn hỗ trợ", refs: [{s: 1370978, h: ["Ắc quy (12V)"]}, {s: 1370987, h: ["Khởi động bằng nguồn hỗ trợ"]}]},
    {id: "cuu-ho", ic: "tow", t: "Kích xe, vá lốp, kéo xe", refs: [{s: 1370987, h: ["Kích xe và Sửa chữa lốp", "Kéo xe (EV)"]}]},
    {id: "ngap-nuoc", ic: "waves", t: "Đi qua vùng ngập nước", refs: [{s: 1370964}]},
    {id: "lien-he", ic: "call", t: "Liên hệ VinFast & gọi khẩn cấp", refs: [{s: 1370988}, {s: 1370986, h: ["Cuộc gọi khẩn cấp (eCall) (nếu được trang bị)"]}]},
    {id: "bao-duong", ic: "calendar", t: "Lịch bảo dưỡng", refs: [{s: 1370981}]}
  ]}
];
