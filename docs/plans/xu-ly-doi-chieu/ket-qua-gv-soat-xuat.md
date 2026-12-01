# Kết quả: bảng Soát văn bản và hộp Xuất file âm thanh

Nhánh `claude/sua-soat-va-xuat-c0f15a`, gốc `4498bd9`. Ngày 2/12/2026.
Tất cả **mới chạy từ mã nguồn**. Chưa build, chưa chạy `.exe`.

## Commit

| Mã | Việc |
|---|---|
| `af3693f` | Xuất, phía Python: ước tính theo định dạng, lựa chọn riêng của lần xuất |
| `94b46bf` | Xuất, phía giao diện: số thật, mọi lối vào có phản ứng, phím không lọt ra sau |
| `58d251d` | Soát, phía Python: ngày, giờ, câu quá dài; đề xuất ngắn; phần đổi |
| `3f931b2` | Soát, phía giao diện: bảng dưới vùng đọc, kết quả đi theo đúng văn bản |
| `63eb3a0` | Bài canh bảng soát; vào Từ điển, Cài đặt rồi ra thì phải soát lại |
| `c3e27ab` | Tốc độ: 1.500 đoạn × 300 chữ viết tắt vẽ lại từ 18,4 giây còn khoảng 1 giây (chỉ đo phần dựng HTML, chạy trong Node) |

## Từng dòng

Bài kiểm: **B** = `tests/kiem-soat-bang.mjs`, **P** = `tests/kiem_soat_moi.py`,
**H** = `tests/kiem-hop-xuat.mjs`, **X** = `tests/kiem_xuat_moi.py`.

| Dòng | Tình trạng | Commit | Bài kiểm | Ghi chú, còn cần nhìn gì trên cửa sổ thật |
|---|---|---|---|---|
| SV-01 | xong | 3f931b2 | B mục C | Bảng cao `min(300px, 40vh)`: cửa sổ thấp thì nhường chỗ cho vùng đọc. Bảng hẹp thì «Đề xuất» xuống dưới câu cảnh báo. Nhìn: kéo hẹp, rộng cửa sổ thật |
| SV-02 | xong | 3f931b2 | B mục D | |
| SV-03 | xong | 3f931b2 | B mục F | Chưa soát thì ghi «Văn bản này chưa soát.», giữ thẻ vì nó chứa hai nút đang dùng |
| SV-04 | xong | 58d251d, 3f931b2 | P, B mục G | |
| SV-05 | một phần | 58d251d | P mục J, K | Có ngày, giờ, đoạn dài. **Bỏ số điện thoại**: đo thấy máy đọc đúng. **Bỏ tên riêng**: không có căn cứ, báo là đoán bừa. Giờ dạng `14:30` không báo vì engine để nguyên, chưa đo mô hình đọc ra sao |
| SV-06 | xong | 3f931b2 | B mục G | «Đã soát lúc HH:MM» / «Chưa soát»; hết «Cột 1» |
| SV-07 | xong | 3f931b2 | B mục A | Tái hiện đỏ trước rồi mới sửa |
| SV-08 | xong | 3f931b2 | B mục B | Hỏng thì không mở bảng rỗng; hỏng lúc soát lại thì có nút «Soát lại» và «Xong», không gọi lặp. Esc cố ý không đóng bảng: đang sửa chữ mà lỡ Esc là mất bảng |
| SV-09 | xong | 3f931b2 | B mục E | Lúc đang đọc thì không gạch. Nhìn: gõ trong câu đang có gạch sóng, con trỏ phải đứng yên |
| SV-10 | xong | 3f931b2, 63eb3a0 | B mục A, C2 | Sửa cùng số ký tự cũng nhận ra. Đang tạm dừng mà sửa cùng độ dài thì báo chưa soát được, không cắt chỗ đang tạm dừng |
| SV-11 | xong | 58d251d, 3f931b2 | P, B mục G | Câu dài nằm ở lời nhắc |
| SV-12, SV-13 | xong | 3f931b2 | B mục F | |
| SV-14 | xong | 3f931b2 | B mục F | Có nút bỏ lọc |
| SV-15 | một phần | 3f931b2 | B mục H | Đủ mục menu. **Bỏ F11**: cần phía Python làm toàn màn hình, ngoài phần được giao |
| SV-16 | xong | 3f931b2 | B mục B, C | Nút vẫn ghi chữ «Xong», thêm lời nhắc |
| SV-17 | một phần | 3f931b2 | B mục G | 140/280 khi bảng rộng từ 1180px; hẹp hơn thì xếp chồng để khỏi cắt chữ. Cột hành động 140–310px vì 140 không chứa nổi các nút hiện có |
| SV-18 | xong | 58d251d | P | Đổi ở `soat_moi.py`, không đụng `soat.py` (danh sách tên–số dùng chung, ở đó «dòng» là đúng) |
| SV-19 | đã xong từ trước | | | |
| SV-20 | xong | 3f931b2 | B mục H | Chấm kèm lời cho máy đọc màn hình; chỉ ở tệp đang xem vì chỉ tệp ấy được soát |
| SV-21 | bỏ qua | | | Xếp lỗi lên đầu hay theo thứ tự đoạn là việc chủ dự án quyết |
| XF-01 | xong | af3693f, 94b46bf | X, H mục D | Nối thật. Danh sách tên–số không bày thanh này (nó có ba khoảng nghỉ riêng) |
| XF-02 | một phần | af3693f, 94b46bf | X, H mục D | Có «1 giây im lặng» và «thẻ cảm xúc». **Bỏ «đọc số tiền thành chữ»**: công tắc thật đã có ở quy tắc, đổi ở đây là đổi luôn cách nghe |
| XF-03 | xong | af3693f, 94b46bf | X, H mục B | |
| XF-04, XF-05 | xong | 94b46bf | H mục A, G | |
| XF-06 | xong | 94b46bf | H mục F | Esc lúc đang xuất không huỷ việc xuất |
| XF-07, XF-08 | đã xong từ trước | | | |
| XF-09, XF-10, XF-11, XF-16, XF-17, XF-18 | xong, không có bài kiểm | 94b46bf | ảnh chụp | Chỉ là hình. Đã xem ảnh Chrome ẩn ở 1280×760 và 1000×600; cần nhìn lại trên WebView2 |
| XF-12, XF-14, XF-15 | xong | 94b46bf | H mục C, H | |
| XF-13 | xong | af3693f | X | |

## Hàm dùng chung đã đụng

- `ve()`: hậu tố tên cửa sổ; bỏ lớp `thanchinh--phu`; vào màn toàn cửa sổ thì bỏ kết quả soát; thêm `.xuat__than` vào danh sách khung giữ chỗ cuộn.
- `veGiua`: nhánh `soat` bọc vùng đọc và bảng trong `.cot-giua`.
- `veVungDoc`, `veDoan`: gạch sóng và nhãn loại. `veCotPhai`: thẻ Cần chú ý. `veCayTep`: chấm. `veCongCu`: một nút. `veTrangThai`, `veNhipDoc`, `chuDangGo`: chữ ở thanh trạng thái, hẹn soát lại.
- `datTaiLieu`, `chuyenSang`: bỏ kết quả soát của văn bản cũ, đóng bảng, xoá dấu đã bỏ qua.
- `veLopNoi`, bộ nghe phím: giữ tiêu điểm và chặn phím cho hộp xuất.
- `LENH`, `MENUS`, bộ nghe bấm: các mục của Soát và Xuất.
- `moi_soat`, `moi_goi_y_xuat`, `moi_bat_dau_xuat` (`cau_noi_moi.py`).

Không đụng `DocCongDuc.py`, `soat.py`, đường đóng gói, dữ liệu người dùng.

## Đã kiểm

- Bốn bài của phần này cùng `kiem-giao-dien`, `kiem-nhan-python`: xanh. `py_compile`, `node --check`: qua.
- Phá thử: 18 chỗ của Xuất, 49 chỗ của Soát, chỗ nào bài kiểm cũng bắt được.
- `chay_tat_ca.py --cong`: 41/45, **cổng ĐÓNG**. Bốn bài đỏ là `kiem_am_thanh_loc`, `kiem_audit_toan_dien`, `kiem_toan_giong_rieng` (worktree không có `bin/`, `data/`) và `_soi` (đã ghi sẵn). Chạy riêng cả bốn trên bản gốc `4498bd9` ra đúng các lỗi ấy. Phải chạy lại cổng ở thư mục chính có đủ dữ liệu.
- Ảnh chụp bằng Chrome ẩn với dữ liệu giả (không phải app): Soát 1600×900, 1280×760 sáng và tối, 1000×640; Xuất 1280×760, 1000×600 tối.

## Chưa kiểm

- `.exe`, WebView2, tiếng thật của tệp xuất, trình đọc màn hình.
- Nút có sẵn trong bảng (▶ 24px, «Tới đoạn», «Bỏ qua», viên lọc 26px) và viên bỏ lọc mới theo cùng cỡ **không đạt 44px**. Phóng riêng lên thì mỗi hàng cao gấp đôi; cần chủ dự án chọn.
- Cửa sổ 1000px: chữ các nút thanh công cụ xuống hai dòng; thanh ấy không thuộc phần này.

## Việc để lại

- Lỗi bất ngờ trong `moi_bat_dau_xuat` vẫn thành `null`, giao diện hiểu là «đã bắt đầu» (có từ trước).
- `guiDoanSangPython` chỉ so số ký tự. Soát đã tự né; bấm Nghe sau khi sửa cùng độ dài thì lỗi ấy còn nguyên (đọc mã, chưa dựng bài tái hiện).
- Hàng đang chọn ở màn Từ điển dùng chung `.soat__hang.chon` nên có thể vẫn dính chiều cao cứng 36px của `.chon`; chỉ sửa trong bảng soát.
- `1/2` được engine đọc thành ngày; không báo vì không phân biệt được với phân số.
