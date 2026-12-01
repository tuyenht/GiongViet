# Kết quả xử lý: màn Văn bản ghép (45 điểm)

Ngày 2/12/2026, nhánh `claude/sua-van-ban-ghep-f06bc3`. Chưa đẩy lên, chưa nhập vào `main`.

| Commit | Nội dung |
|---|---|
| `c4ad57f` | Mẫu ghép lưu và nạp lại đủ; cầu `moi_doc_o_ghep` đọc từng ô theo «Cách đọc»; sửa đường tải bảng |
| `bb76179` | Đổi cách nhập `cach_doc` để bản đóng gói tìm thấy |
| `8b5cee8` | Toàn bộ phần giao diện: màn, CSS, đường ghép, đường tải, bài kiểm |
| `a0adff7` | Bảng rất lớn không mất lời đọc khi dọn kho |
| `2449a0a` | Tạo, xoá hồ sơ chạy được khi chưa nạp màn ghép (bài `kiem-nhan-python.mjs` bắt được) |

Bài kiểm (viết tắt ở bảng dưới): **S** `tests/kiem-ghep-song.mjs` (nạp đúng các tệp giao diện,
DOM và Python giả, bấm như người dùng) · **D** `tests/kiem-ghep-danh-sach.mjs` ·
**N** `tests/kiem-nho-mau-ghep.mjs` · **V** `tests/kiem-van-ban-ghep.mjs` ·
**C** `tests/kiem_cach_doc_ghep.py` · **H** `tests/kiem_ho_so_v2.py`.
**A** là đo bố cục bằng Chrome không cửa sổ (1280, 1024, 520 px; sáng, và tối ở một mục): không cuộn
ngang, vùng bấm ≥ 44 px, chữ ≥ 14 px. Đây là lần đo tay, không nằm trong `tests/`.

Bài S đã thử đặt ngược 39 lỗi vào mã thật: 38 lỗi bị bắt, lỗi còn lại không đổi kết quả gì. Riêng
lỗi của `a0adff7`: bài đỏ trước khi sửa, xanh sau khi sửa.

**Cả bộ kiểm** (`chay_tat_ca.py --cong`, trên `2449a0a`): 41/45 bài canh xanh. Cổng vẫn báo đóng vì
ba bài `kiem_am_thanh_loc`, `kiem_audit_toan_dien`, `kiem_toan_giong_rieng`: cây làm việc này không có
`bin/` và `data/giong_rieng/`. Chạy ba bài ấy trên bản gốc `4498bd9` chép ra thư mục riêng (cũng thiếu
hai thứ đó): đỏ với cùng mã thoát và cùng dòng cuối. Bài đỏ thứ tư, `_soi.mjs`, đã có tên trong danh sách biết trước. Cần chạy lại
cổng ở thư mục chính sau khi nhập nhánh.

## Từng điểm

"Đã xong từ trước" = bảng soát lại 2/12 đã ghi xong, lần này không sửa hoặc chỉ giữ nguyên.

| # | Trạng thái | Commit | Kiểm bằng | Cần nhìn ở cửa sổ thật / ghi chú |
|---|---|---|---|---|
| VG-01 | xong | 8b5cee8 | S, A | Cột trái 240 px thay 210 (chữ to hơn thiết kế cho người lớn tuổi); ba cột ở cỡ cửa sổ thật |
| VG-02 | xong | 8b5cee8 | S, A | Chỗ bung của menu mẫu (vị trí cố định dưới nút) |
| VG-03 | xong | 8b5cee8 | S | Đèn vàng, gợi ý khi rê chuột |
| VG-04 | xong, trừ đăng nhập Google | c4ad57f, 8b5cee8 | S, C | Đăng nhập Google ngoài phạm vi. Cần thử một link công khai thật |
| VG-05 | đã xong từ trước | c4ad57f | C | Hộp chọn tệp của Windows; bấm huỷ phải không đổi gì |
| VG-06 | xong | 8b5cee8 | S, A | Dòng "Ví dụ: … → …" khi chạy với engine thật |
| VG-07 | xong | 8b5cee8 | S, A | — |
| VG-08 | một phần | 8b5cee8 | S | Giữ sáu khuôn sẵn có, thêm ba khuôn của thiết kế còn thiếu (quyên góp, khen thưởng học sinh, thông báo): tổng chín. Bỏ bớt cho đúng sáu là quyết định của chủ dự án. Chữ của khuôn nằm ở giao diện, không gộp về engine (không được sửa `DocCongDuc.py`) |
| VG-09, 10 | đã xong từ trước | — | V, S | — |
| VG-11 | xong | 8b5cee8 | S, A | Cao 56 px thay 46 để nút đủ 44 px |
| VG-12, 13 | đã xong từ trước | — | V | — |
| VG-14 | xong | 8b5cee8 | S | — |
| VG-15 | một phần | 8b5cee8 | S, N | Màn ghép theo hồ sơ, kể cả khi tạo và xoá hồ sơ. Đường cũ "Mở danh sách tên và số" vẫn nạp lời từ kho hồ sơ cũ: chưa sửa, theo đề bài |
| VG-16 | xong | 8b5cee8 | S | Ngắt mạng rồi bấm "Lấy dữ liệu mới" |
| VG-17 | một phần | c4ad57f, 8b5cee8 | C, S | Bảy cách đọc, cách nào cũng đổi thật lời đọc. Không bày "viết tắt đọc đầy" vì engine đã tự làm với mọi câu: bày ra là nút giả. Nghe thử từng cách bằng tiếng thật |
| VG-18 | xong | 8b5cee8 | S | — |
| VG-19 | xong | 8b5cee8 | S, D | Gộp trùng cộng dồn tiền; ô tiền không phải con số thì giữ riêng, không nuốt dòng |
| VG-20 | xong | 8b5cee8 | S, A | — |
| VG-21 | xong | 8b5cee8 | S | Ô ngày của WebView2. Dòng không có ngày bị loại và được đếm ra màn hình |
| VG-22 | xong ở màn ghép | 8b5cee8 | S | Biến theo tên cột. Engine vẫn chỉ biết {ten}/{tien} (không sửa) |
| VG-23 | xong | 8b5cee8 | S | Cột đặt "Bỏ qua" thì chip biến mất, thay vì xám đi như thiết kế |
| VG-24, 25, 26 | xong | 8b5cee8 | S, D | Đếm, xem trước và bài đọc lấy từ cùng một hàm. Không sửa cách tách đoạn của engine |
| VG-27, 28 | đã xong từ trước | — | S | — |
| VG-29 | xong | 8b5cee8 | S | Enter/Esc khi đang gõ bằng bộ gõ tiếng Việt |
| VG-30 | bỏ qua | — | — | Theo đề bài |
| VG-31 | đã xong từ trước | — | — | — |
| VG-32 | xong | c4ad57f, 8b5cee8 | S, N, H | Mở lại chương trình thật, xem mọi lựa chọn còn |
| VG-33 | xong | 8b5cee8 | đọc mã, A | Bấm liên kết "Từ điển phát âm" |
| VG-34 | một phần | 8b5cee8 | đọc mã | Không so từng chuỗi với thiết kế; chữ viết cho người lớn tuổi, vài câu khác thiết kế có chủ ý |
| VG-35 đến 40 | đã xong từ trước | — | S (39, 40) | — |
| VG-41 | xong | 8b5cee8 | S | — |
| VG-42 | xong | 8b5cee8 | S một phần, còn lại đọc mã | — |
| VG-43, 44 | xong | 8b5cee8 | S | — |
| VG-45 | đã xong từ trước | — | V | — |

## Lỗi tìm thấy thêm, đã sửa trong vùng này

- Cứ 5 phút một lần, lần tự tải lại xoá sạch "Dùng làm" và "Cách đọc" người dùng đã chọn.
- "Gộp trùng" ghi là cộng dồn nhưng bỏ luôn số tiền của dòng sau.
- "Đồng bộ Live" lấy mẫu đang chọn chứ không phải mẫu đã sinh ra bài: đè nhầm bài khác.
- Chưa tải được danh sách mà bấm nghe thì máy đọc tên người trong dữ liệu mẫu.
- Khung xem trước tự bịa người khi danh sách rỗng.
- Đổi bảng hỏng thì ô chọn đứng ở bảng mới còn dữ liệu là bảng cũ.
- "Trả mẫu về ban đầu" xoá hết không hỏi lại.
- Lớp `.chon` của `app.css` bóp dẹt thẻ đang chọn, chữ tràn ra ngoài (ghi đè riêng trong CSS của màn này).

## Còn hạn chế, biết trước

- Mẫu đã đổi tên rồi ghép lại: thẻ bài ghép **cũ** không còn nối với mẫu; "Đồng bộ Live" ở thẻ ấy
  nói rõ điều đó thay vì cập nhật nhầm.
- Bảng trên 60.000 ô khác nhau **và** bật gộp trùng: một ít ô tiền viết kiểu lạ ("500 nghìn") có thể
  không được cộng ở lần vẽ sau. Chưa đo.
- "Đọc chậm" không có: mô hình giọng không có tham số tốc độ.

## Phải kiểm trên bản `.exe`

Chưa build, chưa mở cửa sổ, chưa nghe tiếng. Mọi kết quả trên là từ mã nguồn. Khi build:

1. `src/app/cach_doc.py` có trong bản đóng gói (mở mục Khớp cột: cột Số tiền phải hiện "→ … đồng").
2. Nghe thật ít nhất ba cách đọc trên cùng một ô: Số tiền, Từng chữ số, Nguyên văn.
3. Tải một link Google Sheet công khai và một tệp .xlsx.
4. Đổi công tắc, đóng và mở lại chương trình: mọi lựa chọn còn nguyên.
5. Phóng chữ 200% và giao diện tối ở mọi mục; gõ tiếng Việt trong mẫu câu, con trỏ không nhảy.
