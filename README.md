# Sổ tay cảnh quay

Hướng dẫn quay phim và chụp ảnh theo chủ đề Việt Nam, xem trên điện thoại hoặc máy tính.

**Mở web:** https://kudoskippertuan.github.io/kstchupchoet/

## Có gì trong này

- **Chủ đề:** 32 chủ đề (chùa, đình, làng quê, biển, núi, tình yêu, cưới, phố đêm, công trình...). Mỗi chủ đề có 7 shot với hình minh hoạ chuyển động, sơ đồ đứng máy, thông số, tiêu cự, và 3 kiểu chụp ảnh.
- **Mô phỏng máy ảnh:** chỉnh khẩu, tốc, ISO, tiêu cự, khoảng cách, độ K, ND, flash, tấm hắt và xem ảnh thay đổi. Có 6 bài tập.
- **Phòng đèn:** kéo đèn quanh khuôn mặt, 8 kiểu đánh đèn.
- **Thông số:** chế độ P A S M, đo sáng, lấy nét, nhiệt độ màu, lens Sony APS-C, ND, gimbal, flycam, điện thoại.
- **Phong cách:** 16 phong cách chụp và cách đặt máy.
- **Bảng quay:** lưu shot cần quay, đánh dấu khi xong, chép hoặc in.

Sau lần mở đầu tiên, web vẫn xem được khi mất mạng.

## Sửa nội dung

Trang tĩnh, không cần cài đặt gì.

| Muốn sửa | Tệp |
| --- | --- |
| Chủ đề, shot, thông số | `js/topics.js` |
| Bảng kiến thức, lens, phong cách | `js/know.js` |
| Hình vẽ các cảnh | `js/scenes.js` |
| Ảnh thật và nguồn ảnh | `img/`, `js/photos.js` |
| Mô phỏng máy ảnh, phòng đèn | `js/sim.js`, `js/light.js` |

Thay ảnh bằng ảnh của bạn: ghi đè `img/<chủ đề>.jpg`, rồi sửa tên tác giả trong `js/photos.js`.

## Nguồn ảnh

Ảnh trong `img/` lấy từ Wikimedia Commons và đã thu nhỏ. Tác giả, giấy phép và liên kết gốc nằm trong `js/photos.js` và dưới từng ảnh trên web. Mỗi ảnh giữ giấy phép riêng của nó.
