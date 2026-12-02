# Đối chiếu lại sau đợt sửa — Văn bản ghép, Từ điển phát âm, Cài đặt

Đọc mã tĩnh, không chạy app/test. Viết tắt: VBG = src/web/man-vanbanghep.js · GD = src/web/giao-dien.js · TD = src/web/man-tudien.js · CDJ = src/web/man-caidat.js · CDP = src/core/cai_dat.py · NM = src/app/cau_noi_moi.py · ENG = DocCongDuc.py. "trước" = trạng thái trong soat-lai-261202/doichieu-ghep-tudien-caidat.md.

## Văn bản ghép

| # | vùng | mức | trước | nay | evidence |
|---|---|---|---|---|---|
| VG-01 | Bố cục cả màn hình | chặn | MOT_PHAN | XONG | man-vanbanghep.css:24 `width: 240px; flex: 0 0 240px`; css:210 `clamp(290px, 27vw, 392px)`; VBG:1098 thanh dưới. Lệch nhỏ: băng cảnh báo nằm trong cột giữa (VBG:1086 `id="vbgBang"`), thanh dưới `min-height: 56px` (css:313) không phải 46 |
| VG-02 | Dải trái — thư viện mẫu ghép | chặn | MOT_PHAN | XONG | VBG:1135 "Đổi tên mẫu này…", VBG:1136 "Xóa mẫu này…", VBG:1138 "Tạo mẫu ghép mới…"; GD:3802 `data-vbgtaomau` → vbgTaoMau tạo mẫu mới; dòng phụ VBG:1128 "{n} dòng · Google Sheet" |
| VG-03 | Dải trái — 7 mục nav, đèn, chân | chặn | MOT_PHAN | XONG | VBG:1055 đèn `canhbao` (vàng) khi có vấn đề; VBG:1053 `title=` tooltip nav; GD:3930 "Trả mẫu về ban đầu?" hỏi xác nhận (moHopHoi) |
| VG-04 | Nguồn: link công khai / Đăng nhập Google | chặn | MOT_PHAN | MOT_PHAN | VBG:1232-1245 chỉ 2 nguồn (link công khai, file máy); VBG:1280 nút "Kiểm tra kết nối" có. Đăng nhập Google: tìm "Đăng nhập", "dang_nhap" trong VBG + NM = 0 |
| VG-05 | Nguồn: File trên máy | chặn | XONG | XONG | VBG:1241 "File trên máy (.xlsx, .csv, .tsv, .txt)"; VBG:1285,1291 ô "Bảng trong tệp", "Dòng tiêu đề"; GD:3943 chon_tep |
| VG-06 | Khớp cột — bảng cột, mô hình dữ liệu | chặn | MOT_PHAN | XONG | VBG:1214-1219 `_vbgViDu` "Ví dụ: …"; VBG:1198 vai trò '@nhom' 'Nhóm theo cột này', '@ngay' 'Lọc theo ngày'; VBG:670 vbgTenBien sinh `{tên}` từ tiêu đề cột |
| VG-07 | Hộp thoại "Tạo mẫu ghép mới" | chặn | MOT_PHAN | XONG | VBG:1553 `width:660px` + tiêu đề "Tạo mẫu ghép mới"; VBG:1572 ghi chú chân; VBG:607-614 hậu tố " (2)"; GD:3803 bấm thẻ = tạo mẫu |
| VG-08 | Sáu khuôn mẫu có sẵn | chặn | MOT_PHAN | MOT_PHAN | VBG:49-324 có 6 khuôn mặc định + VBG:382-418 thêm quyengop/ketqua/thongbao (9 khuôn). Không có preset 'bangluong' (grep bangluong = 0; "Lương thưởng" gắn id khenthuong, VBG:159); hocphi/donhang/phuongxa không có trong thiết kế. Không so từng khối chữ |
| VG-09 | Toàn màn — 4 khối, xem trước, thanh dưới | chặn | XONG | XONG | GD:1458 `vanbanghep: { ten: 'Văn bản ghép'`; VBG:1021 veManVanBanGhep; GD:3436 LENH 'Văn bản ghép' |
| VG-10 | Bốn khối văn bản sửa được | chặn | XONG | XONG | VBG:1418 `#vbgMauText`, VBG:1449 `#vbgText_${key}`; GD:3840 data-vbgcongtac; lệch nhỏ cũ vẫn còn: mặc định sauMoi '20' (VBG:94) không phải 30 |
| VG-11 | Thanh dưới | chặn | MOT_PHAN | XONG | VBG:1101 nút "Lấy dữ liệu mới" (title "Tải lại danh sách từ bảng tính"); VBG:1104 `vbgTongKet`; VBG:1106 "Mở bản ghép để nghe" |
| VG-12 | .csv thật bị đọc sai | chặn | XONG | XONG | ENG:2225 `dau_bang = {".csv": ","…}`; ENG:2187 `_tach_truong_csv`; ENG:20 `import csv` |
| VG-13 | Quy ước "phủ lên GIỮA" xung đột bố cục | nặng | XONG | XONG | GD:1456 `MAN_TOAN_CUA_SO`; GD:1510 `const toan = MAN_TOAN_CUA_SO[S.man]`; GD:1458 có vanbanghep |
| VG-14 | Bốn khối: công tắc + chọn N dòng | nặng | MOT_PHAN | XONG | VBG:1080 "✓ Đang đọc phần này"/"× Đang bỏ qua phần này"; VBG:1442 `['10','20','30','40','50','100', …]` |
| VG-15 | Lời dẫn không theo hồ sơ | nặng | MOT_PHAN | XONG | src/core/cau_noi.py:285-292 `_nap_noi_dung` "Lời dẫn đi theo hồ sơ"; NM:1228 gọi lại khi đổi hồ sơ; GD vbgGhiNho/vbgDoiSang (VBG:552-562) |
| VG-16 | Vòng đời "Lấy dữ liệu mới"/dữ liệu cũ | nặng | MOT_PHAN | XONG | VBG:1015 "lấy lúc ${vbgGioTai}"; VBG:969 "Không lấy được dữ liệu mới. Đang dùng bản lấy lúc"; VBG:972-973 "Vẫn dùng bản cũ"/"Thử lấy lại"; VBG:1307 "Tự lấy lại định kỳ"; GD:1794 setInterval 5 phút |
| VG-17 | Cách đọc 8 lựa chọn | nặng | MOT_PHAN | MOT_PHAN | VBG:1178 VBG_CACH_DOC có 7 lựa chọn, thiếu "Viết tắt đọc đầy" (VBG:1175-1177 ghi rõ cố ý bỏ). Ô chọn nay có tác dụng: GD:1691 ghepMotCauVBG gọi `vbgDocO(c.read, val)` → src/app/cach_doc.py |
| VG-18 | Băng "có vấn đề" + đèn cảnh báo | nặng | CON | XONG | VBG:912 vbgVanDe ("Mẫu câu đang trống nên mỗi dòng không có gì để đọc"); VBG:979-982 "Còn N chỗ nữa cần xem lại" + nút "Mở {mục}"; VBG:1055 đèn `canhbao` |
| VG-19 | Lọc & nhóm — 3 công tắc lọc | nặng | MOT_PHAN | XONG | VBG:1357 `${dem.thieu} dòng bị bỏ`; VBG:1362 `${dem.trung} dòng gộp lại`; GD:1636-1650 cộng dồn số tiền; VBG:1363 "Coi là trùng khi giống nhau ở" (chọn cột). Mặc định trung=false (VBG:503) khác "cả ba BẬT" của thiết kế |
| VG-20 | Nhóm theo cột + đọc tên nhóm | nặng | CON | XONG | VBG:1371 công tắc "Nhóm theo cột"; VBG:1377 "Đọc tên nhóm"; VBG:835 vbgChiaNhom, VBG:865 chèn đoạn tên nhóm |
| VG-21 | Khoảng ngày | nặng | CON | XONG | VBG:1381 "Khoảng ngày", VBG:1386 "Từ ngày"/"Đến ngày"; GD:1618-1627 lọc theo `quy.tuNgay/denNgay`, đếm ngoaiNgay/khongNgay |
| VG-22 | Mẫu câu — biến theo tên cột | nặng | MOT_PHAN | XONG | VBG:670 `vbgTenBien` sinh `{soquyetdinh}`… từ tiêu đề; VBG:1195 vbgCacVaiTro thêm biến riêng; GD:1691 ghepMotCauVBG dùng cột gán, không phụ thuộc {ten}/{tien} của engine |
| VG-23 | Chip chèn dữ liệu | nặng | MOT_PHAN | XONG | GD:3906-3916 "Đang bôi đen thì thay phần bôi đen" (selectionStart..End); chưa vào ô thì nối cuối + dấu cách (GD:3911). Chip không đổi màu khi cột bị vô hiệu: chỉ lọc `c.varName` (VBG:1409) — vô hiệu thì chip biến mất |
| VG-24 | Khung xem trước "Bản ghép hoàn chỉnh" | nặng | MOT_PHAN | XONG | VBG:1483 `Tên nhóm (${nhom.length} nhóm)`; VBG:1502 `${khoi.length} khối · ${ban.doan.length} đoạn` |
| VG-25 | Tổng kết "{n} đoạn · khoảng {m} phút" | nặng | CON | XONG | VBG:900-905 vbgTongKet `${n} đoạn · … khoảng ${…} phút`; dùng soGiay của màn chính; hiện ở thanh dưới VBG:1104 |
| VG-26 | "Xuống dòng một lần" khi đọc | nặng | MOT_PHAN | XONG | VBG:819-821 vbgTachDoan `split(/\n+/)` — MỘT quy tắc cho bộ đếm (VBG:1435), xem trước và bài đọc (GD:4013 vbgThanhTaiLieu); VBG:1453 chữ hướng dẫn khớp |
| VG-27 | Lối vào màn Văn bản ghép | nặng | XONG | XONG | GD:215 nút `data-lenh="Văn bản ghép (Live Data)…"`; GD:109 menu Tệp; GD:3436-3437 LENH |
| VG-28 | Nút "Mở bản ghép để nghe" + tệp ghép | nặng | XONG | XONG | GD:3966 `data-vbg="apdung"`; GD:4031 `loaiTep: {…[ten]: 'ghep'}`; GD:4035 moi_luu_van_ban |
| VG-29 | Lớp che + phím tắt (Enter/Esc đổi tên) | nặng | MOT_PHAN | XONG | VBG:1122-1124 ô "Tên mới của mẫu" + "Enter để giữ tên mới, Esc để thôi"; GD:5051-5055 `vbgTenMau` Enter/Escape; GD:5198 Escape đóng menu/hộp tạo mới; VBG:1117 lớp che `dong_menu` |
| VG-30 | Sửa lời dẫn bằng Notepad bị xoá âm thầm | nặng | CON | XONG | Màn ghép sửa bốn khối ngay trong màn (VBG:1449) và lưu theo hồ sơ (VBG:585 vbgDeLuu). Tìm `sua_file`, `noidung` trong src/web/*.js = 0 (chỉ còn phương thức Python src/core/cau_noi.py:609 `sua_file`, không ai gọi từ giao diện) |
| VG-31 | so_nguoi_nhom chi phối nhịp, không ai đổi | nặng | XONG | XONG | CDP:122-133 `_muc_nhip_doc` duyệt thẳng `du_lieu.THANH_TRUOT`; CDP:217 đưa vào nhóm "Cách đọc"; CDJ:219-244 ô − / + |
| VG-32 | Tự lưu, không nút Lưu | nặng | MOT_PHAN | XONG | GD:1775-1778 `function doiVBG() { henLuuHoSo(); ve(); }`; GD:3845,3853,3861 mọi công tắc gọi doiVBG; GD:4893 vbgquy gọi henLuuHoSo |
| VG-33 | Chip "Màn hình chính" + liên kết "Từ điển phát âm" | nhẹ | MOT_PHAN | XONG | VBG:1037 nút lùi title "Quay lại màn hình chính"; VBG:1424 `<button … data-lenh="Từ điển phát âm">` → GD:3426 LENH |
| VG-34 | ~120 chuỗi tiếng Việt, tooltip | nhẹ | MOT_PHAN | KHONG_RO | Đã khớp thêm: "Kiểm tra kết nối" VBG:1280, "Đang đọc phần này" VBG:1080. Không đối chiếu từng chuỗi với thiết kế (cần so ~120 chuỗi) |
| VG-35 | Biến CSS hai bộ màu | nhẹ | XONG | XONG | src/web/app.css còn `--sub-h`, `--chip-bg` (8 lần xuất hiện); không đo giá trị từng biến |
| VG-36 | say() & bảng 23 mục — code tốt hơn | nhẹ | XONG | XONG | ENG:1686 `def number_to_vietnamese` còn |
| VG-37 | Nội dung khuôn công đức | nhẹ | XONG | XONG | ENG:253 `MAU_CAU_MAC_DINH = "{ten}, phát tâm công đức số tiền {tien}."`; ENG:255 LOI_DAU_MAC_DINH |
| VG-38 | Nút "Lấy dữ liệu mới" cũng ở màn chính | nhẹ | XONG | XONG | GD:220 nút "Đồng bộ Live" cột trái → GD:1853 dongBoDuLieuLive |
| VG-39 | Ô trống trong bảng tính — dọn câu | nhẹ | XONG | XONG | GD:1691-1727 ghepMotCauVBG bỏ giới từ mồ côi, dồn dấu câu, ép khoảng trắng |
| VG-40 | Mỗi nguồn giữ riêng giá trị | nhẹ | XONG | XONG | VBG:1248-1253 `cur.srcVals = {0:…, 2:…}`; GD:3890-3893 đổi nguồn đổi giá trị |
| VG-41 | Băng dữ liệu cũ — hai nút | nhẹ | CON | XONG | VBG:972 "Vẫn dùng bản cũ" (`dung_ban_cu` → GD:3868), VBG:973 "Thử lấy lại" (`lay_moi`) |
| VG-42 | Chữ giải thích tự tính theo cấu hình | nhẹ | MOT_PHAN | XONG | VBG:1225 vbgChuNgay `${dem.ngoaiNgay} dòng ngoài khoảng ngày…`; VBG:1360 giải thích gộp trùng theo tên cột; VBG:1445 "Sẽ đọc N lần trong M dòng" |
| VG-43 | Bộ đếm cạnh ô soạn | nhẹ | MOT_PHAN | XONG | VBG:1435 `${đoạn} đoạn · ${ký tự} ký tự`; VBG:1445 `Sẽ đọc ${vbgDemGiua(…)} lần trong ${…} dòng` |
| VG-44 | Cách đếm "số đoạn" ở thanh dưới/xem trước | nhẹ | CON | XONG | VBG:900-901 `const n = ban.doan.length` đếm đoạn của cả bản ghép; VBG:1502 "{n} khối · {n} đoạn" |
| VG-45 | Trạng thái ban đầu — không rỗng, hai mẫu | nhẹ | XONG | XONG | VBG:40-48 MAU_VAN_BAN_GHEP_MAC_DINH có sẵn mẫu với dòng dữ liệu mẫu; VBG:1012 nhãn "Dữ liệu mẫu · N dòng · chưa phải danh sách của bạn" |

## Từ điển phát âm

| # | vùng | mức | trước | nay | evidence |
|---|---|---|---|---|---|
| TD-01 | Tên màn "Từ điển phát âm" | nặng | XONG | XONG | GD:1456-1457 `tudien: { ten: 'Từ điển phát âm'`; GD:3426 LENH |
| TD-02 | Cột lọc trái / cột Phạm vi / ô chọn Phạm vi | nặng | CON | CON | TD:6-10 "Đặc tả gốc có thêm cột 'Phạm vi'… dựng cột ấy là bày ra một ô chọn không đổi được gì"; bảng chỉ 3 cột (TD:60-62). Cố ý, chưa dựng |
| TD-03 | Nghe thử không dừng khi đóng màn | nặng | CON | XONG | GD:7060 `dat({ …, dangNgheThu: the, ngheTuDien: khoa })` đặt cờ TRƯỚC khi gọi `moi_nghe_cau` (GD:7061); GD:7063-7066 lượt phát muộn bị dừng; GD:3436 'Đóng từ điển' → dungNgheThu |
| TD-04 | Nghe thử im lặng khi mô hình chưa sẵn sàng | nặng | CON | XONG | NM:757-758 `if not self._bo_mo_hinh.san_sang: return {"loi": "Giọng đọc đang được chuẩn bị…"}`; GD:7067-7070 hiện moBao + hạ nút |
| TD-05 | Đường vào `#them` từ màn Soát | nặng | CON | XONG | man-soat.js:289 nút `data-tudienthem="1"` → GD:3644 `moManTuDien(true)` → GD:6928 `tuDienSua: { tuCu: '', tu, doc: '' }` + focus GD:6929 (điền sẵn chữ bôi đen) |
| TD-06 | Chỉ dẫn trong ngoặc của "Đọc thành" | nặng | CON | XONG | TD:119-120 gợi ý "Đừng ghi chú thêm trong ngoặc như “(đọc chậm)”: máy sẽ đọc luôn cả phần đó"; ô mẫu không còn ngoặc (TD:107,112). Quyết định: ngoặc không là cú pháp, engine không phân tích; không có kiểm tra tự động khi gõ ngoặc |
| TD-07 | Mất bộ lọc sau khi lưu | nặng | CON | XONG | NM:1723 `moi_sua_tu_dien(self, viec, tu, doc, tu_cu, tim="")` truyền `tim`; GD:6972 `const tim = S.tuDienTim`; GD:6988 `timTuDien` lại nếu ô tìm đổi |
| TD-08 | Bố cục toàn cửa sổ | nặng | XONG | XONG | GD:1456 `MAN_TOAN_CUA_SO` có `tudien`; GD:1510 dùng `toan` |
| TD-09 | Nhập từ tệp CSV | nhẹ | CON | XONG | TD:34 nút "Nhập từ tệp CSV…" `data-tudiencsv`; TD:128 veNhapTuDien (xem trước, "Nhập N mục"); NM:1697,1710 `moi_nhap_tu_dien` |
| TD-10 | Ba nút hành động trong dòng | nhẹ | CON | XONG | TD:90-96 "Nghe thử"/"Sửa"/"Xoá" trong từng dòng (aria-label; nút chữ chứ không biểu tượng, không có `title`) |
| TD-11 | Thanh trạng thái dưới bảng | nhẹ | CON | MOT_PHAN | TD:44-48 chân màn 3 câu ("Áp dụng ngay cho lần nghe và lần xuất kế tiếp"…); số đếm vẫn ở thanh trên (TD:36). Tìm "chưa có cách đọc riêng" = 0 |
| TD-12 | Cột "Lần dùng" | nhẹ | CON | CON | TD:9-10 "Cột 'Lần dùng' cũng bỏ vì không ai đếm được con số đó" |
| TD-13 | Câu đếm xưng "anh" | nhẹ | CON | XONG | TD:17-18 `${hienThi}/${tong} mục · ${rieng} mục tự thêm` — hết xưng "anh" |
| TD-14 | Ghi chú chân cột trái | nhẹ | CON | CON | TD:45 "Máy đọc theo bảng này ở mọi văn bản." vẫn khác nguyên văn thiết kế ("Từ điển được áp dụng trước khi đọc, ưu tiên cao hơn…"); DOI-CHIEU ghi "cần chủ dự án chốt" |
| TD-15 | Viền 2px chỉ ô đang focus | nhẹ | CON | XONG | man-giong.css:262-267 viền trung tính `var(--txt3)`; màu nhấn chỉ ở `.tudien__o input:focus { border-color: var(--acc) }` |
| TD-16 | Ô tìm — con trỏ nhảy cuối | nhẹ | XONG | XONG | GD:4643-4650 gõ chỉ đặt `S.tuDienTim` + hẹn timTuDien 120 ms, không ve(); GD:6944-6952 timTuDien chỉ thay innerHTML bảng |
| TD-17 | Đường quay lại (pill + mũi tên) | nhẹ | MOT_PHAN | MOT_PHAN | Mũi tên lùi trong thanh tiêu đề (title "Quay lại màn hình chính", như đã ghi ở lần soát trước); không pill "‹ Màn hình chính"; TD:37 nút "Xong" `data-lenh="Đóng từ điển"` vẫn còn |
| TD-18 | Khôi phục mục mặc định đã xoá | nhẹ | CON | XONG | TD:70-77 "Mục có sẵn đã xoá" + nút "Khôi phục" `data-tudienlay`; GD:7012 `moi_khoi_phuc_tu_dien`; NM:1684 |
| TD-19 | Hover dòng bảng | nhẹ | CON | XONG | man-giong.css:219 `.tudien__hang:hover { background: var(--sub-h); }`; TD:83 hàng mang class `tudien__hang` |
| TD-20 | Chiều cao dòng/cắt chữ — code tốt hơn | nhẹ | XONG | XONG | man-giong.css:217 `overflow-wrap: anywhere`; :210-212 hàng xuống dòng ở màn hẹp |

## Cài đặt

| # | vùng | mức | trước | nay | evidence |
|---|---|---|---|---|---|
| CD-01 | Nhóm "Chung" hiện hai lần | nặng | CON | XONG | CDP:205-247 chỉ phát 3 nhóm ma "doc"/"tep"/"may" (không còn "chung"); CDJ:29-33 "Chung" chỉ dựng một lần từ veNhomGiaoDien |
| CD-02 | Bảng phím tắt in phím không tồn tại | nặng | MOT_PHAN | XONG | CDP:23-33 PHIM_TAT 9 dòng; mỗi phím đều có bộ nghe: GD:5220 Ctrl+0, GD:5222 Ctrl+., GD:5223 Ctrl+K, GD:5205 Ctrl+H, GD:5229 F1, GD:5181-5182 Ctrl+O / Ctrl+E (dòng 120-121 trong khối keydown), GD:2727 phím cách. Bảng khác 6 dòng của thiết kế (không có Ctrl+←/→, Alt+1..3) nhưng không còn phím giả |
| CD-03 | Dòng "Tệp danh sách" + câu gợi ý sai | nặng | CON | XONG | CDP:224-230 nhóm "Tệp" chỉ còn "Thư mục xuất mặc định"; tìm "Tệp danh sách" trong CDP = 0 |
| CD-04 | Chỗ đổi khoảng nghỉ khi đọc | nặng | XONG | XONG | CDP:122-133 `_muc_nhip_doc` duyệt THANH_TRUOT; CDP:217; CDJ:236-243 nút "− Bớt"/"+ Thêm" |
| CD-05 | Bấm là danh sách cuộn vọt về đầu | nặng | XONG | XONG | GD:1494-1495 `KHUNG_CUON` có '.caidat' và '.caidat__mucluc'; GD:1502 lưu scrollTop |
| CD-06 | Đang nghe, đổi công tắc: tiếng tắt mà UI báo đang đọc | nặng | CON | XONG | NM:325-327 `self._day({"state": "tam_dung", …}); return "tam_dung" if dang_doc`; NM:1633 `docDaDung=viec_doc`; GD:6880-6884 thông báo "Máy đã tạm dừng/dừng đọc" (đọc mã, chưa chạy) |
| CD-07 | Chân bảng "Thay đổi được lưu ngay" + Đặt lại + Đóng | nhẹ | CON | XONG | CDJ:46-53 "Thay đổi được lưu ngay." + "Đặt lại mặc định…" (`data-cddatlai`) + "Đóng"; GD:6888 hoiDatLaiCaiDat liệt kê từng mục |
| CD-08 | Phím Ctrl+K Soát văn bản | nhẹ | XONG | XONG | GD:5223 `if (c && k === 'k') … LENH['Soát văn bản']` |
| CD-09 | Thanh bên trái 240px, 6 nhóm | nhẹ | CON | MOT_PHAN | CDJ:20-30 mục lục `caidat__mucluc` 7 nút bấm cuộn tới nhóm; man-giong.css:274 `width: 200px` (không 240); ẩn dưới 760px (css:280); không có chân "Bản quyền đã kích hoạt"; nhóm khác tên thiết kế |
| CD-10 | Thanh tiêu đề "Cài đặt — Giọng Việt" + chip | nhẹ | XONG | XONG | GD:1459 `caidat: { ten: 'Cài đặt', dong: 'Đóng cài đặt' }`; mũi tên lùi ở thanh tiêu đề như lần soát trước (không dựng lại chữ "— Giọng Việt" ở lượt này) |
| CD-11 | Chủ đề: "Theo hệ thống" | nhẹ | CON | CON | CDJ:134-136 chỉ chip "Sáng"/"Tối"; tìm `prefers-color-scheme`, "Theo hệ thống" trong src/web = 0 |
| CD-12 | Công tắc dạng viên thuốc 44×22 | nhẹ | CON | XONG | CDJ:25-30 `veCongTac` `<button class="cdgat" role="switch">` + chữ Bật/Tắt; man-giong.css:234-248 `.cdgat__ranh`/`.cdgat__num` (không đo kích thước) |
| CD-13 | Cỡ chữ: hộp chọn 18 px | nhẹ | CON | CON | CDJ:17-18 CO_CHU_CHON 6 chip phần trăm (80…200); CDJ:151-153 vẫn chip, không hộp chọn px |
| CD-14 | Hai đường đổi cỡ chữ cùng một biên | nhẹ | CON | XONG | CDJ:17 chip thấp nhất 80; GD:3507 `Math.max(80, Math.min(200, …))` — cùng biên 80–200 |
| CD-15 | Nhóm "Xuất file" 6 dòng | nhẹ | CON | CON | CDP:220-231 nhóm "Tệp" chỉ còn 1 dòng "Thư mục xuất mặc định"; tìm "Quy tắc đặt tên", "khay hệ thống", "Mở thư mục sau" trong CDP = 0 |
| CD-16 | Nhóm "Bộ nhớ" | nhẹ | MOT_PHAN | MOT_PHAN | CDJ:58-75 nhóm "Bộ nhớ đệm âm thanh (Cache)": `${dungLuongMB} MB / ${gioiHanMB} MB` + nút "Dọn sạch bộ nhớ đệm" (`btnXoaCacheDia`); không có thanh dung lượng mô hình, giới hạn RAM, cảnh báo RAM |
| CD-17 | Nhóm "Về Giọng Việt" | nhẹ | CON | CON | CDP:244 chỉ `_chu("Phiên bản", …)`; tìm "kênh cập nhật", "giấy phép", "báo cáo lỗi" trong CDP/CDJ = 0 |
| CD-18 | Nhóm "Giọng & mô hình" | nhẹ | CON | CON | CDP:237-243 "Bộ giọng đọc lưu tại" (chữ, không nút Đổi) + "Chạy trên: CPU"; không GPU, luồng CPU |
| CD-19 | Bốn dòng còn lại của nhóm Chung | nhẹ | CON | CON | CDJ:130-157 nhóm "Chung" chỉ Màu nền + Cỡ chữ; tìm "Mở tệp gần nhất", "Thu nhỏ xuống khay", "Tự động soát" trong CDJ/CDP = 0 |
| CD-20 | Khung cửa sổ màn Cài đặt (7 dải → 2 tầng) | nhẹ | XONG | XONG | GD:1456 `MAN_TOAN_CUA_SO` có `caidat`; GD:1899 `if (S.man === 'caidat') return veManCaiDat` |
| CD-21 | Hình dạng vùng danh sách (bảng/dòng/chấm) | nhẹ | CON | CON | man-giong.css:282-290 `.caidat__nhom` thẻ nền layer2 bo 8px; `.caidat__muc` hàng dẹt `border-top` (css:288-291), không thẻ riêng từng dòng, không chấm tròn |

## Số đếm

Mức theo cột "mức" của DOI-CHIEU.md (chặn/nặng/nhẹ như bản soát trước: VG-01..12 chặn, VG-13..32 nặng, VG-33..45 nhẹ; TD-01..08 nặng, TD-09..20 nhẹ; CD-01..06 nặng, CD-07..21 nhẹ).

| Section | mức | tổng | XONG | MOT_PHAN | CON | KHONG_RO |
|---|---|---|---|---|---|---|
| Văn bản ghép | chặn | 12 | 10 | 2 | 0 | 0 |
| Văn bản ghép | nặng | 20 | 19 | 1 | 0 | 0 |
| Văn bản ghép | nhẹ | 13 | 12 | 0 | 0 | 1 |
| **Văn bản ghép cộng** | | 45 | 41 | 3 | 0 | 1 |
| Từ điển phát âm | chặn | 0 | 0 | 0 | 0 | 0 |
| Từ điển phát âm | nặng | 8 | 7 | 0 | 1 | 0 |
| Từ điển phát âm | nhẹ | 12 | 8 | 2 | 2 | 0 |
| **Từ điển cộng** | | 20 | 15 | 2 | 3 | 0 |
| Cài đặt | chặn | 0 | 0 | 0 | 0 | 0 |
| Cài đặt | nặng | 6 | 6 | 0 | 0 | 0 |
| Cài đặt | nhẹ | 15 | 6 | 2 | 7 | 0 |
| **Cài đặt cộng** | | 21 | 12 | 2 | 7 | 0 |

Còn CON/MOT_PHAN ở chặn/nặng: VG-04 (chặn, MOT_PHAN: không có đăng nhập Google), VG-08 (chặn, MOT_PHAN: khuôn không trùng sáu khuôn thiết kế, thiếu bangluong), VG-17 (nặng, MOT_PHAN: 7/8 cách đọc, bỏ "Viết tắt đọc đầy" có chủ ý), TD-02 (nặng, CON: cột Phạm vi bỏ có chủ ý).

Đi LÙI (trước XONG, nay không còn XONG): không có hàng nào.
