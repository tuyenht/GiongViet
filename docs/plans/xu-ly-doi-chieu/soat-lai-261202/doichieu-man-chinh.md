# Đối chiếu lại DOI-CHIEU.md mục "Màn hình chính" (70 dòng) với mã hiện tại

Chỉ đọc mã (không chạy). Mọi file:line dưới đây là trong `src/web/` trừ khi ghi khác; số dòng của `giao-dien.js` là hiện tại.

| # | vùng | mức | status | evidence |
|---|---|---|---|---|
| MC-01 | Nút dải cảnh báo chết | chặn | XONG | giao-dien.js:343 `data-canhbao=...`; LENH_CANH_BAO:354; bộ bắt click :2984 |
| MC-02 | Dải lỗi thật từ Python bị nuốt | chặn | XONG | giao-dien.js:312 `if (S.loiThat)` dựng tieu_de/chi_tiet/nut + nút `Bỏ qua` |
| MC-03 | Tình huống không có đường về bình thường | chặn | XONG | `ve_binh_thuong` ở tinh-huong.js (mọi dải có nút); dungPhat:1981 `situation: 'binh_thuong'`. Chưa kiểm chuyenSang/đổi tab có xoá situation |
| MC-04 | Dải tab ngang còn tồn tại | nặng | XONG | Grep `veDaiTab`: không còn; tệp nằm trong cây cột trái `veCayTep` :428 |
| MC-05 | Cây hai cấp hồ sơ/tệp + Thêm tệp | nặng | XONG | giao-dien.js:460 `id="themTep"`, :428 `function veCayTep` |
| MC-06 | Vòng đời hồ sơ (đổi tên/xoá) | nặng | MOT_PHAN | Có nút xoá hồ sơ tùy biến :497 `data-xoahoso`; đổi tên chỉ cho TỆP (moODoiTenTep :3814, `[data-tep]`), không có cho hồ sơ |
| MC-07 | Chân cột trái thiếu Văn bản ghép | nặng | MOT_PHAN | :533-538 chân chỉ còn Thư viện giọng + Cài đặt; Văn bản ghép nằm ở thanh công cụ :213 và menu Tệp :109 |
| MC-08 | Đoạn động (dyn) không sửa được | nặng | CON | :597 `suaDuoc = S.view !== 'dang_doc' && d.kieu !== 'blank'` — mọi đoạn sửa được; grep `dyn`, `isDyn`: không có |
| MC-09 | Kéo thả tệp vào cửa sổ | nặng | CON | Grep `dragover`, `ondrop`, `dataTransfer`, `drop` trong giao-dien.js/cau-noi.js/hop-thoai.js/GiongViet.py: 0; chú thích vẫn hứa :637 |
| MC-10 | Thẻ "Cần chú ý" luôn rỗng | nặng | CON | :2048 và :5098 `chuY: { tomTat: '', loai: [] }`; :821 chỉ kiểm `!chuY` nên thẻ rỗng vẫn dựng |
| MC-11 | Thanh trạng thái khi rỗng | nặng | MOT_PHAN | Giờ "Đã lưu" thật, không còn cứng 14:02 (:1136-1139); nhưng rỗng vẫn ra `Đoạn ${soDoan}, Cột 1` :1174, không có `Chưa có văn bản` |
| MC-12 | Dropdown Thẻ cảm xúc viết cứng toạ độ | nặng | XONG | man-hinh-chinh.css:52-53 `.congcu__o{position:relative}` `.congcu__roi{top:100%;left:0}` |
| MC-13 | Số mục menu (37) | nặng | XONG | MENUS :100-156: Tệp 10 (9+1 mục thêm), Chỉnh sửa 9, Chèn 4, Giọng 6, Xem 5, Trợ giúp 5; đủ các mục nêu thiếu |
| MC-14 | Bảng menu toạ độ cứng 74px | nặng | XONG | :168 `menu__o` bọc nhãn, css :43-44 `.menu__roi{left:0}`; chú thích :160 |
| MC-15 | Bốn phím bày mà không ăn | nặng | XONG | :4437-4447 Ctrl+=, Ctrl+-, Ctrl+/, F1 đều có nhánh |
| MC-16 | Phím thiết kế đòi mà thiếu | nặng | MOT_PHAN | Đã có Ctrl+K :4443, Ctrl+Z/Y :4452-4457, Ctrl+. :4440, Ctrl+A :4448; còn thiếu Alt+S và F11 (menu :135,:149 để xám "Chưa làm") |
| MC-17 | Bài kiểm phím bỏ lọt Ctrl+/ F1... | nặng | CON | tests/kiem-giao-dien.mjs:1166 regex `/Ctrl\+([A-Za-z])/` vẫn chỉ bắt Ctrl+chữ cái; chỉ có 5 phím thử tay :619-623 |
| MC-18 | Mục xám (mục chưa nối) | nặng | XONG | :171-179 mục có phần tử thứ 3 -> `disabled title=` |
| MC-19 | Chú thích menu nói sai | nặng | XONG | Grep "VÙNG SOẠN THẢO": 0; chú thích mới :112-122 đúng thực tế |
| MC-20 | Sáu tooltip thanh công cụ | nặng | XONG | :207-243 `nhac('Dán văn bản từ clipboard (Ctrl+V)')`, `Mở tệp văn bản (Ctrl+O)`, ... đủ |
| MC-21 | Tooltip nút thu gọn nói ngược | nặng | XONG | :507-510 `S.rail ? 'Mở lại danh sách...' : 'Thu gọn danh sách...'` |
| MC-22 | Huỷ không dọn tình huống dang_tao | nặng | XONG | dungPhat :1981 `dat({... situation: 'binh_thuong' ...})` |
| MC-23 | Dải âm thanh cũ chữ cứng | nặng | CON | tinh-huong.js am_thanh_cu vẫn cứng "3 đoạn đã đổi: đoạn 4, 9 và 10"; thayThe :2144 đặt situation không kèm danh sách đoạn |
| MC-24 | Giọng đang tải vs nạp mô hình | nặng | MOT_PHAN | Nạp mô hình hiện ở thanh trạng thái :1167-1168 (kèm %) và lyDoKhoa :289; vẫn không có dải cảnh báo/khối tiến độ cột phải (veCanhBao không đọc moHinh) |
| MC-25 | Nút khoá phải nói lý do | nặng | XONG | lyDoKhoa dùng ở :200,:236-243 (nút Nghe/Xuất), :583 (▶ đoạn) |
| MC-26 | Alt+1..3 chết khi con trỏ trong đoạn | nặng | XONG | :4292-4296 phimToanCucKhiDangGo cho Alt+1/2/3; test tests/kiem-giao-dien.mjs:623 |
| MC-27 | Phím bày mà chưa nối | nặng | XONG | như MC-15: :4437-4447 |
| MC-28 | Ô Tìm mất con trỏ khi gõ | nặng | XONG | :3893-3905 input handler của #oTim không gọi dat()/ve() (chỉ cập nhật đếm/cuộn) |
| MC-29 | Trạng thái rỗng: hứa kéo thả | nặng | CON | như MC-09; ba nút đã đủ (:641-643 có "Mở từ Google Docs…") nhưng kéo thả vẫn không có |
| MC-30 | Xuất file dùng bản cũ sau khi sửa | nặng | XONG | :2638 `await guiDoanSangPython(true)` trước moi_bat_dau_xuat, chú thích :2628 |
| MC-31 | Gõ sửa không bao giờ ghi lại | nặng | XONG | :55-80 danhDauSua + tuDongLuuNgam sau 2.5s; "Chưa lưu" :1137 |
| MC-32 | Hai tệp trùng tên đè nhau | nặng | XONG | datTaiLieu :2005-2036 đánh số lại khi tên thuộc hàng khác (`cungTep` so duongDan) |
| MC-33 | Chip tệp ghép ở hàng đầu | nặng | MOT_PHAN | Có nút "Đồng bộ Live" khi tệp ghép :215-219 (thanh công cụ); `.doc__dau` :550 vẫn chỉ thongke+goiy, không chip/mốc giờ/đếm dòng mới |
| MC-34 | Menu bày phím mà không nối | nặng | XONG | như MC-15 + test :1158-1175 |
| MC-35 | Phím tắt 25 phím thiết kế | nặng | MOT_PHAN | Hoàn tác/Làm lại/Cắt/Sao chép/Dán trong menu để xám có lý do :123-128; Ctrl+Z/Y bắt :4452; Alt+S, F11 chưa làm |
| MC-36 | Tooltip thiếu 20/32 câu | nặng | MOT_PHAN | giao-dien.js nay 37 `title=` (trước 16); thanh công cụ đủ, hàng hồ sơ :488 chưa có title; chưa đối chiếu từng câu trong 8.10 |
| MC-37 | Hàng hồ sơ 3 dòng | nhẹ | CON | :490-494 chỉ `hoso__ten` + `hoso__giong` |
| MC-38 | Hàng đầu vùng văn bản 38px | nhẹ | CON | :550-555 `.doc__dau` chỉ `doc__thongke` + `doc__goiy`, không icon/tên tệp |
| MC-39 | Hàng đầu khi rỗng | nhẹ | CON | :546 `if (!doan.length) return <div class="doc">${veRong()}</div>` — không hàng đầu, không `Chưa có văn bản` |
| MC-40 | Luồng Google Docs (chip) | nhẹ | MOT_PHAN | Nút Google Docs ở thanh công cụ :211 và trạng thái rỗng :643; chưa có chip "Google Docs · lấy lúc" ở hàng đầu |
| MC-41 | Backspace đầu đoạn xoá thẻ | nhẹ | CON | :4368-4369 gọi thẳng gopLenDoanTren; :4787 `dichThe(S.chips, ten, n, -1)` không hỏi đoạn có thẻ |
| MC-42 | Đoạn trắng bị lọc | nhẹ | CON | :2046 `d.kieu !== 'blank' && String(d.chu\|\|'').trim() !== ''` lọc khi nạp |
| MC-43 | Giọng tự nhân bản chưa có dấu hiệu | nhẹ | CON | :797-798 ô chọn giọng chỉ `ic('micro')`+tên, không xét `g.rieng`; :493 hàng hồ sơ chỉ `g.ten` |
| MC-44 | Khối tiến độ tải giọng | nhẹ | CON | :807-809 vẫn thanh trước, `Đang tải · 62%` cứng |
| MC-45 | Tooltip nút trái thanh công cụ/Tìm/hamburger | nhẹ | XONG | :207-243 `nhac(...)`, :233 Tìm và thay thế, hamburger đổi theo S.rail :507 |
| MC-46 | Kích thước gạch ngăn/hàng hồ sơ | nhẹ | CON | man-hinh-chinh.css:50 `.congcu__ngan{height:20px;margin:0 6px;background:var(--divider)}`; `.trai__dau{height:40px}` :160 |
| MC-47 | Dữ liệu mẫu du-lieu-mau.js | nhẹ | KHONG_RO | Nay 10 tệp mẫu (:55-214) và hồ sơ gắn tệp (:240-256); không đối chiếu được nội dung với mục 7 của thiết kế bằng đọc mã |
| MC-48 | Gạch ngăn trong menu | nhẹ | XONG | MENUS có `['-']` (:108,:110,:125...), veMenu :172 `<div class="roi__ngan">` |
| MC-49 | Tooltip còn lại (8 chỗ) | nhẹ | MOT_PHAN | Có: Đóng tệp :457, Tạo hồ sơ mới :530, hàng tệp :454; hàng hồ sơ :488 chưa có title; chưa thấy title cho ba thanh trượt |
| MC-50 | Bấm ra ngoài đóng menu | nhẹ | MOT_PHAN | :3786 `if (!t('.menu, .roi, .hop, .bao, select, input, textarea, button')) dat(dongHetMenu(S))` — bấm nút/ô nhập khác không đóng menu |
| MC-51 | Mục 'Mở danh sách tên và số…' | nhẹ | XONG | Dòng thông tin (code làm hơn thiết kế), mục còn: :105; không có lệch cần sửa |
| MC-52 | 'Nhân bản giọng từ file…' | nhẹ | XONG | Dòng thông tin (code làm hơn thiết kế): :142, LENH nối nhanBanGiong |
| MC-53 | Tooltip Nghe toàn bộ 3 trạng thái | nhẹ | XONG | Dòng thông tin: :236-238 vẫn ba trạng thái + lyDo khoá |
| MC-54 | Tooltip toàn màn chính | nhẹ | MOT_PHAN | như MC-36/49: nút thanh công cụ đã có; :459-460 dải phát nút Tạm dừng/Dừng chưa title (:~): chưa kiểm hết |
| MC-55 | Nút Thay thế một chỗ | nhẹ | CON | :2132-2139 `re` không cờ g, thay khớp ĐẦU của đoạn từ `ketQuaTim[timThu].doan`, không theo chỗ đang đứng |
| MC-56 | Thẻ cảm xúc neo | nhẹ | XONG | như MC-12: css :52-53, :252 veMenuThe không còn top:76px |
| MC-57 | Backspace nuốt thẻ | nhẹ | CON | như MC-41: :4787 dichThe(..., -1), không hỏi có thẻ |
| MC-58 | Hình thức dải het_luot | nhẹ | CON | tinh-huong.js het_luot `muc: 'warn'` (thiết kế: err); veCanhBao :335 chỉ `dai--err` khi err |
| MC-59 | Danh sách rỗng câm | nhẹ | CON | Thẻ Cần chú ý vẫn dựng rỗng (:2048 + :821); không câu dẫn rỗng |
| MC-60 | Menu Chèn / chú thích cũ | nhẹ | XONG | MENUS Chèn :134-139 đủ 4 mục (2 mục xám có lý do); chú thích cũ đã bỏ |
| MC-61 | Đồng hồ dải phát ước lượng | nhẹ | CON | trang-thai.js:214-221 tongThoiLuongDangNghe = ký tự / KY_TU_MOI_GIAY; giao-dien.js:1944,:1954,:4576 `giayDaNghe += 0.25` |
| MC-62 | Dải đang tạo ưu tiên hơn đang đọc | nhẹ | CON | veThanhPhat: `if (S.situation === 'dang_tao')` đứng trước `S.view` (đọc ở :~452-460) |
| MC-63 | Tìm/thay làm thật nhiều hơn mẫu | nhẹ | XONG | Dòng thông tin: :265-280 ‹ › + Thay/Thay tất cả thật |
| MC-64 | dang_xuat / vua_xuat_xong | nhẹ | MOT_PHAN | Cơ chế thật S.exporting :1165; nhưng `dang_xuat` trong NHAN_MAY_DOC tinh-huong.js:64 vẫn là mã chết |
| MC-65 | Toast xuất xong: logo + nút X | nhẹ | CON | hop-thoai.js veBaoXuatXong: chỉ `bao__ten`, `bao__noi`, hai nút; không logo/X góc |
| MC-66 | Đổi tên tệp (nháy đúp) | nhẹ | XONG | :3851 dblclick -> moODoiTenTep :3814; ô `#oTenTep` :444 |
| MC-67 | Máng số thay bằng vòng xoay | nhẹ | CON | :614-616 `dangCho ? '<span class="xoay xoay--nho">' : n` |
| MC-68 | Biến CSS `--close` đặt tên `--dong` | nhẹ | CON | app.css:59 `--dong: #c42b1c`; Grep `--close`: 0 |
| MC-69 | `--scrim` bộ tối | nhẹ | CON | app.css:55 `--scrim: rgba(0,0,0,.34)` chỉ ở :root; khối `[data-theme='dark']` (:67+) không khai lại |
| MC-70 | Ctrl+. dừng | nhẹ | XONG | :4440 `if (c && e.key === '.') ... LENH['Dừng']()` |

## Tổng kết theo trạng thái x mức

| mức | XONG | MOT_PHAN | CON | KHONG_RO | cộng |
|---|---|---|---|---|---|
| chặn | 3 | 0 | 0 | 0 | 3 |
| nặng | 19 | 8 | 6 | 0 | 33 |
| nhẹ | 10 | 5 | 18 | 1 | 34 |
| **cộng** | **32** | **13** | **24** | **1** | **70** |

Nặng còn CON: MC-08, MC-09, MC-10, MC-17, MC-23, MC-29.
Nặng MOT_PHAN: MC-06, MC-07, MC-11, MC-16, MC-24, MC-33, MC-35, MC-36.

Ghi chú: MC-51/52/53/63 vốn là dòng "code làm tốt hơn thiết kế", xếp XONG nghĩa là không có lệch cần sửa. MC-03 chưa kiểm đường chuyenSang/đổi tab xoá situation. MC-54, MC-49, MC-36 chưa đối chiếu từng câu tooltip.
