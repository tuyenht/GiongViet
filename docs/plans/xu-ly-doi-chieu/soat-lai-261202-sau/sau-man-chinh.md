# Soát lại mục Màn hình chính (độc lập) — mã hiện tại

Chỉ đọc mã, không chạy. Số dòng giao-dien.js là hiện tại (7165 dòng); dấu ~ là ước lượng.

| # | vùng | mức | trước | nay | evidence |
|---|---|---|---|---|---|
| MC-01 | Nút dải cảnh báo | chặn | XONG | XONG | giao-dien.js:415 LENH_CANH_BAO; ve_binh_thuong; data-canhbao ở veCanhBao |
| MC-02 | Dải lỗi thật từ Python | chặn | XONG | XONG | giao-dien.js:347 `if (S.loiThat)` dựng tieu_de/chi_tiet/nút + "Bỏ qua" |
| MC-03 | Đường về bình thường của tình huống | chặn | XONG | XONG | tinh-huong.js mọi dải có nút lam:'ve_binh_thuong'; giao-dien.js:5345,5393 đặt lại binh_thuong (đường chuyenSang/đổi tab chưa dò từng nhánh) |
| MC-04 | Dải tab ngang | nặng | XONG | XONG | giao-dien.js function veCayTep (cây trong cột trái) |
| MC-05 | Cây hồ sơ/tệp + Thêm tệp | nặng | XONG | XONG | giao-dien.js:560 `id="themTep"` + veCayTep |
| MC-06 | Vòng đời hồ sơ đổi tên/xoá | nặng | MOT_PHAN | XONG | giao-dien.js:487 moODoiTenHoSo, :4570 dblclick -> hồ sơ; :617 data-xoahoso |
| MC-07 | Chân cột trái Văn bản ghép | nặng | MOT_PHAN | XONG | giao-dien.js:~627 `data-lenh="Văn bản ghép"` trong trai__chan |
| MC-08 | Đoạn động không nên sửa trực tiếp | nặng | CON | XONG | giao-dien.js:758 `suaDuoc = ... && !dong`; :710 laDoanDong; :716 veLoiDoanDong "không sửa trực tiếp ở đây" |
| MC-09 | Kéo thả tệp vào cửa sổ | nặng | CON | XONG | giao-dien.js:2473 dragover, :2484 drop -> moTepTha(e.dataTransfer.files) |
| MC-10 | Thẻ Cần chú ý luôn rỗng | nặng | CON | XONG | giao-dien.js:955 `t.chuY = gomChuY(kq)`, api 'moi_chu_y'; câu "Chưa có văn bản để soát." |
| MC-11 | Thanh trạng thái khi rỗng | nặng | MOT_PHAN | XONG | giao-dien.js:1413 `return 'Chưa có văn bản'`; :1386 "Đã lưu giờ" |
| MC-12 | Dropdown Thẻ cảm xúc toạ độ cứng | nặng | XONG | XONG | man-hinh-chinh.css:52-53 .congcu__o relative / .congcu__roi top:100% |
| MC-13 | Số mục menu | nặng | XONG | XONG | giao-dien.js:100-156 MENUS (Tệp/Chỉnh sửa/Chèn/Giọng/Xem/Trợ giúp đủ) |
| MC-14 | Bảng menu toạ độ cứng | nặng | XONG | XONG | giao-dien.js menu__o (1 chỗ), css .menu__roi |
| MC-15 | Bốn phím bày mà không ăn | nặng | XONG | XONG | giao-dien.js:5227 `e.key === 'F1'` LENH['Hướng dẫn nhanh']; Ctrl+=/-/ có nhánh |
| MC-16 | Phím thiết kế đòi mà thiếu | nặng | MOT_PHAN | MOT_PHAN | giao-dien.js:135 Alt+S "Chưa làm"; :151 F11 "Chưa làm"; Ctrl+Shift+L có (:131,:3422) |
| MC-17 | Bài kiểm phím bỏ lọt Ctrl+/ F1 | nặng | CON | CON | tests/kiem-giao-dien.mjs:1166 regex vẫn `Ctrl\+([A-Za-z])`; chỉ thử tay Ctrl+= ở :622 |
| MC-18 | Mục xám mục chưa nối | nặng | XONG | XONG | giao-dien.js:135,151 phần tử thứ 3 'Chưa làm'; tests:1171 kiểm lý do mục mờ |
| MC-19 | Chú thích menu nói sai | nặng | XONG | XONG | giao-dien.js:112-122 chú thích menu viết lại; không còn "VÙNG SOẠN THẢO" |
| MC-20 | Sáu tooltip thanh công cụ | nặng | XONG | XONG | giao-dien.js:211 `Mở tệp văn bản (Ctrl+O)`, :227 `Xem các chỗ dễ đọc sai...`, :231, :246 |
| MC-21 | Tooltip nút thu gọn ngược | nặng | XONG | XONG | giao-dien.js:~640 `S.rail ? 'Mở lại danh sách hồ sơ và tệp (Ctrl+B)'` |
| MC-22 | Huỷ không dọn dang_tao | nặng | XONG | XONG | giao-dien.js:5345 `situation: dangTao ? 'dang_tao' : 'binh_thuong'`, :5374 |
| MC-23 | Dải âm thanh cũ chữ cứng | nặng | CON | XONG | tinh-huong.js am_thanh_cu `{doanDaDoi}`/`{soDoan}`; giao-dien.js:2564 doanDaSua.ds, dienDoanDaSua |
| MC-24 | Giọng đang tải vs nạp mô hình | nặng | MOT_PHAN | XONG | giao-dien.js:360 dải `moHinh.trangThai === 'dang_tai'`; veTienDoGiong:~965 đọc moHinh.phanTram |
| MC-25 | Nút khoá nói lý do | nặng | XONG | XONG | giao-dien.js lyDoKhoa 8 chỗ; :741 viKhoa cho nút ▶ |
| MC-26 | Alt+1..3 chết khi con trỏ trong đoạn | nặng | XONG | XONG | giao-dien.js:5018 `e.altKey && ['1','2','3']` phimToanCucKhiDangGo |
| MC-27 | Phím bày mà chưa nối | nặng | XONG | XONG | như 15; giao-dien.js:5227 |
| MC-28 | Ô Tìm mất con trỏ khi gõ | nặng | XONG | XONG | giao-dien.js:4626 `if (e.target.id === 'oTim')` nhánh input riêng (chưa đọc thân) |
| MC-29 | Trạng thái rỗng hứa kéo thả | nặng | CON | XONG | giao-dien.js:~690 chữ "kéo thả tệp" + handler :2473/:2484 có thật; ba nút gồm Google Docs |
| MC-30 | Xuất dùng bản cũ sau khi sửa | nặng | XONG | XONG | giao-dien.js:3246 `await guiDoanSangPython(true)` trước :3248 moi_bat_dau_xuat |
| MC-31 | Gõ sửa không ghi lại | nặng | XONG | XONG | giao-dien.js:80 gioLuuCuoi, tuDongLuuNgam (2 chỗ), :1385 "Chưa lưu" |
| MC-32 | Hai tệp trùng tên đè nhau | nặng | XONG | XONG | giao-dien.js cungTep (2 chỗ) trong datTaiLieu |
| MC-33 | Chip tệp ghép ở hàng đầu | nặng | MOT_PHAN | MOT_PHAN | giao-dien.js:700 veChipGhep `Bản ghép · N dòng` bấm mở mẫu; không có "+N mới", "Đang lấy", giờ lấy (grep 'lấy lúc','Đang lấy dữ liệu mới': 0) |
| MC-34 | Menu bày phím mà không nối | nặng | XONG | XONG | như 15 + tests/kiem-giao-dien.mjs:1160-1175 |
| MC-35 | Phím tắt 25 phím thiết kế | nặng | MOT_PHAN | MOT_PHAN | Hoàn tác/Làm lại/Cắt/Sao chép/Dán nối thật (:3407-3417); Alt+S, F11 vẫn "Chưa làm" (:135,:151) |
| MC-36 | Tooltip thiếu 20/32 câu | nặng | MOT_PHAN | MOT_PHAN | giao-dien.js nay 48 `title=` (trước 37); thấy :1073,:1075,:1126-1128,:283; chưa đối chiếu đủ 32 câu mục 8.10 |
| MC-37 | Hàng hồ sơ 3 dòng | nhẹ | CON | XONG | giao-dien.js:~600 hoso__ten + hoso__giong + hoso__tep + hoso__sotep |
| MC-38 | Hàng đầu vùng văn bản 38px | nhẹ | CON | XONG | giao-dien.js:~685 doc__dau: doc__tep (icon+tên) + thongke + chip + goiy |
| MC-39 | Hàng đầu khi rỗng | nhẹ | CON | XONG | giao-dien.js:671 `<span class="doc__thongke">Chưa có văn bản</span>` |
| MC-40 | Luồng Google Docs (chip) | nhẹ | MOT_PHAN | MOT_PHAN | nút rỗng "Mở từ Google Docs…" có tooltip đúng; không có chip "Google Docs · lấy lúc" (grep 'lấy lúc': 0) |
| MC-41 | Backspace đầu đoạn xoá thẻ | nhẹ | CON | XONG | giao-dien.js:5114 `Backspace && vt === 0` có thẻ -> goTheDoan, rồi mới gopLenDoanTren |
| MC-42 | Đoạn trắng bị lọc | nhẹ | CON | CON | giao-dien.js:5937 `cu.filter((d) => d && d.kieu !== 'blank' && String(d.chu//'').trim() !== '')` vẫn lọc (cùng :2377,:5958) |
| MC-43 | Giọng tự nhân bản chưa có dấu | nhẹ | CON | XONG | giao-dien.js:~600 `g && g.rieng ? <span class="giong-rieng" title="Giọng bạn tự nhân bản">` |
| MC-44 | Khối tiến độ tải giọng | nhẹ | CON | XONG | giao-dien.js:~965 veTienDoGiong: `that ? moHinh.phanTram` thật, thanh chạy qua lại khi không có % |
| MC-45 | Tooltip nút trái/Tìm/hamburger | nhẹ | XONG | XONG | giao-dien.js:211 nhac(...), :283 title="Đóng", hamburger đổi theo S.rail |
| MC-46 | Kích thước gạch ngăn/hàng hồ sơ | nhẹ | CON | MOT_PHAN | css:50 `.congcu__ngan{width:1px;height:22px;margin:0 6px;stroke2}` (thiết kế lề 10px); :160 trai__dau 38px; :164 hoso padding 7px 6px 7px 11px; :649 1x12 |
| MC-47 | Dữ liệu mẫu du-lieu-mau.js | nhẹ | KHONG_RO | KHONG_RO | du-lieu-mau.js 10 khoá tệp (:55-214) vs thiết kế 9; nội dung đối chiếu mục 7 không đọc được bằng mã |
| MC-48 | Gạch ngăn trong menu | nhẹ | XONG | XONG | giao-dien.js roi__ngan 3 chỗ; MENUS có ['-'] |
| MC-49 | Tooltip còn lại (8 chỗ) | nhẹ | MOT_PHAN | XONG | giao-dien.js:~600 hàng hồ sơ "nháy đúp để đổi tên"; :1126-1128 ba thanh trượt; :1073 'Mở màn hình soát văn bản'; :1075 'Ghi cách đọc riêng...'; :896 hàng Cần chú ý |
| MC-50 | Bấm ra ngoài đóng menu | nhẹ | MOT_PHAN | MOT_PHAN | giao-dien.js:4500 `if (!t('.menu, .roi, .hop, .bao, select, input, textarea, button'))` bấm nút/ô khác không đóng |
| MC-51 | Mục 'Mở danh sách tên và số…' | nhẹ | XONG | XONG | giao-dien.js 'Mở danh sách tên' 2 chỗ (dòng thông tin) |
| MC-52 | 'Nhân bản giọng từ file…' | nhẹ | XONG | XONG | giao-dien.js:142 trong MENUS + LENH |
| MC-53 | Tooltip Nghe toàn bộ 3 trạng thái | nhẹ | XONG | XONG | giao-dien.js:~236 nhac + lyDoKhoa (dòng thông tin) |
| MC-54 | Tooltip toàn màn chính | nhẹ | MOT_PHAN | XONG | giao-dien.js:211,227,231,246 + :1363-1364 'Tạm dừng (Space)' 'Dừng (Ctrl+.)' + :283 title="Đóng" |
| MC-55 | Nút Thay thế một chỗ | nhẹ | CON | XONG | giao-dien.js:2537 `dangDung = ketQuaTim[timThu]`, `dungChoCu` thay đúng vị trí |
| MC-56 | Thẻ cảm xúc neo | nhẹ | XONG | XONG | như 12: css:52-53 |
| MC-57 | Backspace nuốt thẻ | nhẹ | CON | XONG | như 41: giao-dien.js:5114-5120 goTheDoan trước khi nối đoạn |
| MC-58 | Hình thức dải het_luot | nhẹ | CON | XONG | tinh-huong.js het_luot `muc: 'err'`; veCanhBao :390 `dai--err` khi err |
| MC-59 | Danh sách rỗng câm | nhẹ | CON | XONG | giao-dien.js:891 `'Chưa có văn bản để soát.'` / tomTat "Không thấy chỗ nào máy dễ đọc sai." |
| MC-60 | Menu Chèn / chú thích cũ | nhẹ | XONG | XONG | giao-dien.js:134-139 Chèn 4 mục, 2 mục xám có lý do |
| MC-61 | Đồng hồ dải phát ước lượng | nhẹ | CON | CON | trang-thai.js:214-219 `d.chu.length / KY_TU_MOI_GIAY`; giao-dien.js:2267,2277 `giayDaNghe += 0.25` |
| MC-62 | Dải đang tạo ưu tiên hơn đang đọc | nhẹ | CON | CON | giao-dien.js:1346 `if (S.situation === 'dang_tao')` đứng trước :1357 `if (S.view !== 'dang_doc')` |
| MC-63 | Tìm/thay thật nhiều hơn mẫu | nhẹ | XONG | XONG | giao-dien.js:2509 toiKetQua, thayThe, #timTruoc/#timSau (dòng thông tin) |
| MC-64 | dang_xuat / vua_xuat_xong mã chết | nhẹ | MOT_PHAN | XONG | grep 'dang_xuat/vua_xuat' trong src/web/*.js: 0; tinh-huong.js NHAN_MAY_DOC chỉ 7 tình huống; xuất thật qua S.exporting :1420 |
| MC-65 | Toast xuất xong: logo + nút X | nhẹ | CON | XONG | hop-thoai.js:225-229 bao__logo + `id="bDongX"` title="Đóng" |
| MC-66 | Đổi tên tệp (nháy đúp) | nhẹ | XONG | XONG | giao-dien.js:4570 dblclick, :4574 moODoiTenTep |
| MC-67 | Máng số thay bằng vòng xoay | nhẹ | CON | XONG | giao-dien.js:742 `dangCho ? '<span class="xoay xoay--nho">'` |
| MC-68 | Biến --close | nhẹ | CON | XONG | app.css:59 `--close: #c42b1c` (không còn --dong) |
| MC-69 | --scrim bộ tối | nhẹ | CON | XONG | app.css:55 sáng .32 và :92 tối .45 |
| MC-70 | Ctrl+. dừng | nhẹ | XONG | XONG | giao-dien.js LENH['Dừng'] + title "Dừng (Ctrl+.)" :1364; e.key === '.' có nhánh |

## Tổng kết nay x mức

| nay | chặn | nặng | nhẹ | cộng |
|---|---|---|---|---|
| XONG | 3 | 28 | 27 | 58 |
| MOT_PHAN | 0 | 4 | 3 | 7 |
| CON | 0 | 1 | 3 | 4 |
| KHONG_RO | 0 | 0 | 1 | 1 |
