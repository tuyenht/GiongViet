# Kết quả sửa Màn hình chính và thanh menu (02/12/2026)

Mọi thứ dưới đây **chạy từ mã nguồn bằng bộ kiểm**, chưa build, chưa mở cửa sổ thật.
Bài canh mới đều đã thử đặt ngược lỗi vào và thấy bài đỏ, trừ chỗ ghi "chỉ đọc mã".
Phần hình đã xem bằng Chrome ẩn ở bề rộng 1280 và 900, nền sáng và tối, với dữ liệu mẫu.

Mã commit: A `61de5cf` · B `886b71e` · C `2071047` · D `70df52c` · E `4de9c64` + `91946b0`.
Bài kiểm: GD = `tests/kiem-giao-dien.mjs` · NP = `tests/kiem-nhan-python.mjs`.

## Dòng có sửa trong đợt này

| Dòng | Trạng thái | Commit | Bài canh | Còn phải xem / ghi chú |
|---|---|---|---|---|
| MC-06 | xong, trừ xoá 6 hồ sơ mặc định | E | GD [Y] | Nháy đúp, gõ, rời ô trong cửa sổ thật. Nút xoá chỉ có ở hồ sơ tự tạo (giữ như cũ). Hồ sơ còn tệp chưa lưu thì không cho xoá, có nói lý do |
| MC-07 | xong | E | GD [Y] (có nút; lệnh mở màn đã có bài sẵn) | Ba nút chân cột cao 44px thay vì 36px để dễ bấm |
| MC-08 | xong phía màn chính | C | GD [U] | Cần màn Văn bản ghép gắn `dong: true` cho đoạn sinh từ bảng tính (đã nhắn sang phiên ghép). Danh sách tên thì đã khoá đủ |
| MC-09 | xong | A | GD [T], `kiem_keo_tha.py` | Kéo thả thật vào cửa sổ WebView2 |
| MC-10 | xong | C | NP, `kiem_soat_moi.py` | — |
| MC-11 | xong | E | GD [Y] | Bỏ hẳn chữ "Cột 1" vì con số ấy luôn là 1 |
| MC-16 | một phần | C | GD [V] | Khoảng lặng (Alt+S), Toàn màn hình (F11) để xám có lý do: chưa có chức năng thật hoặc không kiểm được nếu không mở cửa sổ |
| MC-17 | xong | C | GD [V] | — |
| MC-23 | một phần | B | NP mục L2 | Gõ tay không làm hiện dải; chỉ Tìm và thay thế mới hiện |
| MC-24 | xong | E | GD [Y] | Nhìn dải lúc khởi động. Máy đọc không gửi phần trăm nên thanh chạy qua lại, không in số |
| MC-29 | xong | A | như MC-09 | như MC-09 |
| MC-33 | xong | E | GD [Y] | Số dòng chỉ hiện khi đoạn có dấu `dong` (như MC-08) |
| MC-35 | một phần | D | GD [X], `kiem_menu.py` | Cắt/Sao chép/Dán từ menu: xem vùng bôi đen, bộ nhớ tạm, con trỏ trong cửa sổ thật. "Thêm cách đọc cho từ đang chọn…" vẫn xám |
| MC-36, MC-49, MC-54 | xong phần có nút thật | E | GD [Y] | Ba câu thuộc chức năng chưa có thì không đặt |
| MC-37 | một phần | E | GD [Y] | Không có đốm đỏ: chỉ tệp đang mở mới có kết quả soát thật |
| MC-38 | xong | E | chỉ đọc mã + ảnh chụp | — |
| MC-39 | xong | E | GD [Y] | — |
| MC-41, MC-57 | xong | E | GD [Y] | Con trỏ sau khi gỡ thẻ |
| MC-43 | xong | E | GD [Y] | — |
| MC-44 | xong | E | GD [Y] | — |
| MC-46 | xong, trừ lề gạch dọc | E | chỉ đọc mã + ảnh chụp | Giữ lề 6px: thử 10px thì ở bề rộng 1280 thêm ba nút thanh công cụ bị xuống dòng |
| MC-50 | xong | E | GD [Y] | — |
| MC-55 | xong | B | NP mục L2 | — |
| MC-58 | xong màu đỏ | E | GD [Y] | Kiểu nút chính/phụ giữ như cũ |
| MC-59 | xong | C | NP | — |
| MC-64 | xong | E | chỉ đọc mã | Bỏ mục chết; cơ chế xuất thật giữ nguyên |
| MC-65 | xong | E | GD [Y] | Dùng cho mọi thông báo góc |
| MC-67 | xong | E | GD [Y] | Số ba chữ số |
| MC-68, MC-69 | xong | E | GD [Y] | — |

## Dòng bỏ qua

| Dòng | Lý do |
|---|---|
| MC-40 | Một phần như cũ: ba nút đã có. Nhãn "lấy lúc HH:MM" cần đường lấy lại tài liệu từ link đã lưu, hiện chưa có; đặt vào là nút giả |
| MC-42 | Giữ đoạn trắng sẽ làm lệch số đoạn giữa giao diện và máy đọc; rủi ro lớn, lợi ích nhỏ |
| MC-47 | Chỉ là dữ liệu mẫu khi mở bằng trình duyệt; chưa đối chiếu từng chữ |
| MC-61 | Độ dài thật chỉ biết sau khi tổng hợp từng đoạn; tổng vẫn phải ước lượng |
| MC-62 | Làm đúng chữ thiết kế thì người dùng không bao giờ thấy báo "đang tạo âm thanh" |

## Dòng đã xong từ trước, không đụng

MC-01, 02, 03, 04, 05, 12, 13, 14, 15, 18, 19, 20, 21, 22, 25, 26, 27, 28, 30, 31, 32, 34,
45, 48, 51, 52, 53, 56, 60, 63, 66, 70 — theo bảng soát lại ngày 02/12/2026; bộ kiểm vẫn xanh.

## Việc thấy được, chưa sửa (ngoài phạm vi)

- Xoá hồ sơ chưa dời mẫu ghép lưu theo số hồ sơ (`vbgTheoHoSo` trong `man-vanbanghep.js`):
  hồ sơ dưới có thể nhận nhầm mẫu ghép. Thuộc phiên Văn bản ghép.
- `thongKeTaiLieu` đọc `h.tocDo` thay vì `h.chinh.tocDo`: thời lượng ước tính ở thanh trạng
  thái không đổi theo thanh Tốc độ.
- Thanh công cụ xuống dòng ở bề rộng 1280 trở xuống (có từ trước).
- Chữ phụ cột trái 12px theo thiết kế, dưới mức 14px của chuẩn giao diện.

## Bộ kiểm trước khi chốt

`py tests/chay_tat_ca.py --cong` tại `91946b0`: 40/44 bài canh xanh, **cổng báo ĐÓNG**.
Đỏ: `_soi.mjs` (đã biết) và ba bài `kiem_am_thanh_loc.py`, `kiem_audit_toan_dien.py`,
`kiem_toan_giong_rieng.py`. Ba bài này đỏ y hệt khi chạy trên mã gốc `4498bd9` giải nén riêng,
cùng thông báo lỗi, vì worktree không có `bin/`, `models/` và tệp ghi âm trong `data/`.
Phần chúng canh **chưa kiểm được ở đây**: cần chạy lại cổng ở thư mục gốc sau khi gộp nhánh.
