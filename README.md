# VF 8 All New – Hướng dẫn nhanh (PWA)

Tra cứu nhanh **Hướng dẫn sử dụng VinFast VF 8 All New (2026)**: danh sách chức năng thiết yếu + ô gõ câu hỏi.
Dữ liệu lấy từ HDSD chính hãng (API công khai `omapi.vinfastauto.com`). Câu trả lời là **bản tóm tắt ngắn** (Claude soạn sẵn một lần cho 390 mục, chỉ dùng thông tin trong mục đó), luôn có nút xem nguyên văn.

- Hỏi đáp = tìm mục khớp nhất trong HDSD (BM25, bỏ dấu tiếng Việt) rồi hiện tóm tắt sẵn + nguyên văn + link bản gốc. Không gọi AI lúc chạy nên không cần API key và không bịa theo câu hỏi.
- Chạy thử: `python -m http.server 8765` rồi mở http://localhost:8765 (PWA cần HTTPS hoặc localhost).
- Cập nhật khi VinFast sửa HDSD: `python tools/build_data.py` -> `python tools/make_units.py` -> nhờ Claude tóm tắt lại các batch trong `tools/work/` (ghi `sum_N.json`) -> `python tools/merge_summaries.py` -> `python tools/build_images.py` (tải và nén sơ đồ minh họa vào `img/`) -> `python tools/build_fighash.py` -> `python tools/build_lights.py` -> `python tools/build_guides.py` -> `python tools/check_topics.py` -> `python tools/check_adas.py` -> `python tools/check_icons.py` (bắt buộc: VinFast đổi mã mục mỗi bản HDSD, `topics.js` phải sửa theo; nhớ tăng `APP_VERSION` trong app.js, `?v=` trong index.html và `V` trong sw.js)
  - Uid đơn vị (`u000`...) đánh lại theo thứ tự mỗi lần chạy `make_units.py`, nên sao lưu `tools/work/` cũ trước. Chỉ tóm tắt lại đơn vị có nội dung đổi: đơn vị có text giống hệt bản cũ thì dùng lại tóm tắt cũ (khớp theo text, không theo uid). Lần cập nhật 27/11/2026 (bản `VF8_New 1.3_PY26_VN_VI_1.0.2`): 359/389 dùng lại, 30 sửa. Lần 17/12/2026 (thêm mục 'Khóa tự động khi rời xe'): 388/390 dùng lại, 2 viết mới; id đoạn từ 20 trở đi tăng 1.
  - Ảnh không còn dùng sau khi VinFast thay sơ đồ: xóa khỏi `img/` và `img/t/` (đối chiếu `data/figs.json`).
- Sửa danh mục chức năng: `topics.js` (chỉ trỏ tới mục có sẵn trong HDSD).
- Ảnh trong HDSD tải trực tiếp từ server VinFast (cần mạng lần đầu, sau đó được cache).
- Lưu ý bản quyền: nội dung HDSD thuộc VinFast, chỉ nên dùng cá nhân/nội bộ, cân nhắc trước khi public.

## Lỗi thường gặp (dữ liệu cộng đồng)
- Nguồn: Google Sheet, 2 tab 'Lỗi thật' + 'Nghi ngờ là lỗi' (trước 11/2026 là một tab 'Danh sách lỗi'). Cập nhật: `python tools/build_errors.py` -> `data/errors.json`.
  Sheet đổi tên tab thì gviz âm thầm trả về tab đầu tiên; script kiểm tra đủ cột và dừng (không ghi đè errors.json) nếu thiếu.
- Bỏ cột 'Người báo' và 'Ghi chú'. Trong các cột còn lại: tên 2+ chữ lấy từ cột 'Người báo' bị thay ở mọi chỗ, danh sách tên sau 'một chủ xe' (vd '(một chủ xe, Lại Năm, Duy)') gộp thành 'vài chủ xe', bỏ link clip/bài viết cá nhân (xem `clean()`). Trước khi publish, kiểm tra lại `data/errors.json` không còn tên/thông tin cá nhân.
- Sheet còn các tab 'Hỏi đáp & lưu ý', 'Đánh giá xe', 'Phụ kiện & link mua' chưa đưa vào app.
- Dòng chú thích 'từ 10/10/2026 đến …' trong app tự lấy ngày báo mới nhất trong dữ liệu.
- Trong app luôn gắn nhãn 'thông tin cộng đồng, không phải chính hãng VinFast'.

## Hiểu ADAS (dành cho người mới lái)
- `adas.js` + `data/adas.json`: trang `#/adas` (theo tình huống: đi đường / luôn chạy ngầm / đỗ xe, kèm 3 bảng so sánh dễ nhầm) và `#/adas/<id>` (16 thẻ theo khuôn: làm gì, giúp gì, cách bật/chỉnh/tắt, con số, khi nào tự tắt, không phát hiện được gì, lưu ý).
- Nội dung chỉ viết lại từ chữ trong HDSD; `src` = id chunk nguồn trong `data/manual.json`. `python tools/check_adas.py` soát mọi con số trên thẻ phải có trong nguồn và mọi `src` còn tồn tại. Cập nhật HDSD -> id chunk đổi -> sửa `src` (tìm theo tiêu đề mục) rồi chạy lại check, đọc lại thẻ nào có đoạn nguồn đổi.
- Lỗi cộng đồng gắn tay qua `errk` (cụm từ có trong mô tả lỗi, vì id lỗi đánh lại mỗi lần build_errors). Sheet sửa câu chữ thì cụm từ có thể không còn khớp: thẻ chỉ ẩn phần lỗi, không vỡ.
- Ô hỏi đáp: câu hỏi có tên/viết tắt hệ thống (acc, giữ làn, rcta...) thì hiện thêm lối tắt "Hiểu nhanh".

## Checklist khi nhận xe
- `checklist.js` + `data/checklist.json`, route `#/checklist` (lối vào: trang chủ, trang Mới lái, Menu). Đánh dấu lưu trên máy (`vf8.ck`).
- 5 phần: "Tại đại lý: ngoại thất…", "Tại đại lý: thử chức năng" và "Tuần đầu sử dụng" = soạn từ lỗi cộng đồng (data/errors.json) và tab 'Hỏi đáp & lưu ý' (viết lại, bỏ tên người, gắn nhãn không chính hãng); "Cài đặt lần đầu" và "Trước mỗi chuyến" = theo HDSD, mỗi mục có `src` (id chunk). `"link": "chunk"` = tự trỏ tới đoạn HDSD của `src[0]` (không ghi cứng mã mục).
- Mục có `errk` (cụm từ trong mô tả lỗi) hiện dòng "👥 Chủ xe đã gặp" mở ra thẻ lỗi. `tools/check_adas.py` soát số liệu theo `src` và soát mỗi `errk` (của checklist lẫn thẻ ADAS) khớp đúng 1 lỗi: chạy lại sau mỗi lần `build_errors.py`, sửa cụm từ nếu sheet đổi chữ.

## Làm theo từng bước
- `guides.js` + `data/guides.json`, route `#/guide`, `#/guide/nhom-<sac|lop|dien|keo>`, `#/guide/<id>/<bước>`. 10 quy trình: sạc, bộ sạc di động, sạc không vào, rút tay cầm kẹt, vá lốp, thay lốp, kích bình, Chế độ Kéo xe, mắt kéo trước/sau.
- `tools/build_guides.py` lấy NGUYÊN VĂN các bước và cảnh báo từ HDSD; file này chỉ khai báo bước nào đi với hình/câu cảnh báo nào. HDSD đổi số bước, hình hoặc câu chữ thì script dừng báo lỗi: soát lại khai báo, không sửa tay `guides.json`. Mọi khung cảnh báo của mục đều hiện ở màn "Đọc trước khi bắt đầu".
- Hình và biểu tượng số (`img/g/`) được sw.js lưu sẵn để dùng khi mất mạng.

## Sự cố và đèn cảnh báo
- `lights.js`: `#/help` (Xe đang gặp sự cố), `#/lights` (tra đèn theo biểu tượng và màu, cũng là chủ đề `den-canh-bao`), nút gọi tổng đài `callBtn()` (số lấy từ HDSD > Liên hệ).
- `data/lights.json` + `img/l/` do `tools/build_lights.py` tạo từ bảng đèn báo trong HDSD, được sw.js lưu sẵn để dùng khi mất mạng. HDSD chỉ ghi tên đèn: KHÔNG tự thêm lời khuyên chạy tiếp hay dừng xe.
- Trang lỗi: `#/errors` là tổng quan (nhóm + 5 lỗi nhiều người gặp), `#/errors/<nhóm>` là danh sách, hiện 12 lỗi mỗi lần.

## Icon, Chạm vào xe, Của tôi
- Icon: `icons.js` (bộ nét tự vẽ 24x24). Dữ liệu ghi TÊN icon (`ic: "plug"`), chỗ in gọi `ico(tên)`. Không dùng emoji trong giao diện. `tools/check_icons.py` soát tên icon và điểm chạm.
- Màu: một màu nhấn xanh; đỏ đặc chỉ dành cho nút khẩn cấp và khung cảnh báo; vàng cho lưu ý.
- `carmap.js` + `data/carmap.json` (`#/car/<front|rear|inside>`): tọa độ theo % hình, trỏ bằng chủ đề / tiêu đề HDSD / đường dẫn. Hình: `python tools/build_carmap.py` (ngoại thất từ HDSD, nội thất từ `tools/assets/interior.png`).
- `me.js` (`#/me`): tiến độ, yêu thích, đã xem, câu đã hỏi, giao diện sáng/tối. Thanh đáy 4 mục: Trang chủ, Tra cứu, Sự cố, Của tôi; Menu ở góc trên phải.

## Cấu trúc giao diện
- `app.js`: dữ liệu, tìm kiếm (BM25), các màn hình chính. `menu.js`: thẻ nhóm, trang nhóm, menu. `nav.js`: thanh điều hướng đáy, trang Hỏi (gợi ý + giọng nói), Mới lái xe, Gần đây/Yêu thích, theme, lightbox. `errors.js`: Lỗi thường gặp. `adas.js`: Hiểu ADAS. `checklist.js`: Checklist khi nhận xe.
- Dữ liệu người dùng (yêu thích, đã xem, lịch sử hỏi, theme) chỉ lưu trên máy (localStorage), không gửi đi đâu.
- Logo/icon: ảnh `tools/assets/car-photo.png` -> `python tools/make_logo.py` (cắt vuông + xóa watermark góc dưới; `--vector` để dùng logo vector).
- Dấu vân tay ảnh để chọn ảnh đại diện khác nhau: `data/fighash.json` (dHash 64 bit từ `img/t/*.webp`).
