# Kết quả: Thư viện giọng và nhân bản giọng (2/12/2026)

Nhánh `claude/sua-thu-vien-giong-d1f9da`. Commit: A `58266cd` · B `ee8c45b` · C `c33c848` · D `32411bb` · E `0bfae9c`.

Bài kiểm: **M** = `tests/kiem-thu-vien-giong.mjs` (86 phép, chạy giao diện thật trong DOM giả),
**P** = `tests/kiem_giong_rieng_moi.py` (gọi hàm Python thật trên dữ liệu giả).
Các phép chính đã thử đặt ngược lỗi vào và bài đỏ thật.

**Mức kiểm:** mới chạy từ mã nguồn. Chưa build, chưa mở cửa sổ, chưa chạy `.exe`.
Bố cục đo bằng trang tĩnh dựng từ hàm và CSS thật trong Chrome ẩn (780–1280px, sáng/tối):
không cuộn ngang, nút trên thẻ cao 44px.

## Từng hàng

| Hàng | Nay | Commit | Kiểm bằng | Còn phải xem ở cửa sổ thật / lý do |
|---|---|---|---|---|
| TG-01 lọc giới tính | xong | A | M | bấm thử ba nút lọc |
| TG-02 menu «⋯» | một phần | B, E | M, P | Có: đổi tên, lưu bản sao tệp mẫu, giọng mặc định, chi tiết, xoá. Không có: Thêm mẫu (engine không làm được), Nghe mẫu 30 giây (không có dữ liệu), Gỡ giọng có sẵn (nằm chung trong mô hình). Cần xem vị trí menu, phím mũi tên/Esc, hộp lưu tệp của Windows |
| TG-03 hộp hỏi xoá | xong | B | M | xoá thử một giọng nháp |
| TG-04 giọng thay thế khi xoá | xong | B | M, P | như trên |
| TG-05 cột trái riêng | bỏ qua | | | đổi bố cục cả màn, là quyết định của chủ dự án |
| TG-06 hạn mức, dung lượng | bỏ qua | | | không có gói hay hạn mức nào; bày ra là số giả |
| TG-07 báo sau khi chọn giọng | xong | B | M | |
| TG-08 nhãn nút chính | một phần | B | M, P | «Dùng cho hồ sơ này», nhãn «Mặc định cho hồ sơ mới», hồ sơ mới nhận giọng mặc định. Không làm hai lối vào riêng và ô đổi hồ sơ |
| TG-09 nút Xoá phơi ngoài | xong | B | M | |
| TG-10 hộp nhân bản hai nguồn | một phần | C | M | nguồn tệp đủ; nguồn thu âm xem TG-11 |
| TG-11 thu âm trực tiếp | bỏ qua | | | cần micro và cửa sổ thật để kiểm |
| TG-12 kiểm tra bản ghi | một phần | C | M | tệp hỏng, ngắn dưới 3 giây, đoạn vượt cuối tệp bị chặn; điểm dưới 50 ghi «Nên thu lại». Không nhận ra hai người nói (chưa có phép đo), vùng chọn vẫn nhập số |
| TG-13 điều kiện tệp | xong | C | đọc mã, ảnh chụp | nằm ở bước chọn tệp |
| TG-14 ô xác nhận quyền | xong | C | M | thiếu tích thì báo ngay cạnh ô, thay vì làm mờ nút |
| TG-15 ô tên | xong từ trước | C | M | thêm chặn tên trùng và gợi ý dưới ô |
| TG-16 chạy nền | xong | C | M | thanh dưới báo bước x/3; bấm Nhân bản lại thì mở lại tiến độ. Không có phần trăm vì engine không đo |
| TG-17 giọng đã sẵn sàng | một phần | C | M | có số giây ghi âm đã học, «Chưa giống lắm?», «Dùng giọng này ngay». Không vẽ sóng và không ghi dung lượng |
| TG-18 bước lỗi | xong | C | M | dừng ở bước nào, bản ghi còn nguyên, «Tạo lại»; cần tạo lỗi thật một lần |
| TG-19 thông báo nhiều dòng | xong | B | M | sửa ở khung thông báo dùng chung nên có lợi cho mọi màn |
| TG-20 nạp lại danh sách giọng | xong từ trước | | M | |
| TG-21 tiêu đề thông báo | một phần | B, C, D | M | mọi việc mới của màn này có tiêu đề riêng; không thêm ✓ và ✕ |
| TG-22 nút nghe thử | một phần | D | đọc mã | có lời giải thích khi rê chuột; giữ chữ «Dừng» vì nó nói đúng việc nút làm |
| TG-23 ba lời giải thích | xong | B, D | đọc mã | |
| TG-24 chân màn | xong | D | M | |
| TG-25 sóng âm mọi thẻ | bỏ qua | | | giọng có sẵn không có tệp mẫu; sóng sinh từ số ngẫu nhiên là hình giả |
| TG-26 Đang tải về | bỏ qua | | | không có gì để tải |
| TG-27 lọc vùng miền | xong | D | M | bản thiết kế dùng menu, ở đây dùng ô chọn |
| TG-28 nút ở thanh công cụ | xong | D | M | |
| TG-29 không có kết quả | xong | D | M | thêm nút Bỏ lọc |
| TG-30, TG-33 chú thích sai | xong | B, D | đọc mã | |
| TG-31 cỡ lưới, ô tìm | xong | D | đo trang tĩnh | cột tối thiểu 340px để nút 44px không tràn chữ |
| TG-32 hết lượt nhân bản | bỏ qua | | | như TG-06 |
| TG-34 thêm mẫu | bỏ qua | | | phải sửa `DocCongDuc.py` |
| TG-35 khung hộp nhân bản | một phần | C | M, ảnh chụp | tiêu đề đổi theo bước, bỏ chữ tiếng Anh; giữ dải ba bước cũ |
| TG-36 kéo thả tệp | bỏ qua | | | không kiểm được nếu không mở cửa sổ; kéo thả trong WebView2 không cho đường dẫn tệp |
| TG-37 câu chờ vài phút | xong | C | đọc mã | |
| TG-38 màu sóng | xong | D | ảnh chụp sáng/tối | |

## Cổng kiểm

`py tests/chay_tat_ca.py --cong`: 41/45 bài canh xanh, **cổng báo ĐÓNG** vì ba bài đỏ:
`kiem_am_thanh_loc.py` (thiếu ffmpeg), `kiem_audit_toan_dien.py` (thiếu `data/giong_rieng/`),
`kiem_toan_giong_rieng.py` (3 chỗ lệch). Cả ba cũng đỏ trên bản gốc trước thay đổi này
(chạy ở một worktree sạch tại commit cha của A): worktree không có `bin/`, `data/`, `models/`.
**Cần chạy lại cổng ở thư mục chính sau khi gộp.**

## Việc lộ ra, chưa làm

- `ds_ngon_ngu` của giọng riêng được lưu nhưng không trả lại giao diện: chọn vài ngôn ngữ, mở lại thì mất.
- `danh_muc_giong.py`: một câu `if pref` đặt sau vòng lặp nên chỉ xét phần tử cuối.
- `thu_vien_giong.py`: `dangDung` so bằng `startswith`, hai mã giọng trùng phần đầu có thể cùng sáng.
- Mã `rieng_00N` được cấp lại sau khi xoá, mà kho âm thanh đệm tra theo mã giọng: giọng mới có thể
  đọc ra tiếng giọng cũ (mới đọc mã `_khoa_kho`, chưa đo; nằm trong engine). Biểu tượng và «phong cách»
  trên thẻ cũng gắn cứng theo mã `rieng_001`…`rieng_005`.
- Các nút phụ cũ trong hộp nhân bản (Nghe đoạn đã chọn, Đổi đoạn khác, hai ô số giây) và nút ngôn ngữ
  trên thẻ vẫn thấp hơn 44px.
