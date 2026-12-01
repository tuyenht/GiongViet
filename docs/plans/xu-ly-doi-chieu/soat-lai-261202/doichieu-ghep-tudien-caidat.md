# Đối chiếu lại DOI-CHIEU.md dòng 388-525 với mã hiện tại (đọc mã, KHÔNG chạy app/test)

Ghi chú chung: tất cả trạng thái dưới đây là đọc mã tĩnh, chưa chạy .exe hay bài đo nào.
Viết tắt: GD = src/web/giao-dien.js · VBG = src/web/man-vanbanghep.js · NM = src/app/cau_noi_moi.py · CD = src/core/cai_dat.py · ENG = DocCongDuc.py

## Văn bản ghép

| # | vùng | mức | status | evidence |
|---|---|---|---|---|
| VG-01 | Bố cục cả màn hình | chặn | MOT_PHAN | Màn có: GD:1204 `vanbanghep: { ten: 'Văn bản ghép'` (toàn cửa sổ), VBG:496 ba cột. Thiếu thanh dưới 46px đúng thiết kế, thiếu băng "dữ liệu cũ" (grep "Vẫn dùng bản cũ","Dữ liệu cũ" = 0); cột trái 210px (man-vanbanghep.css:24) không phải 240 |
| VG-02 | Dải trái — thư viện mẫu ghép | chặn | MOT_PHAN | Có dropdown VBG:509 "Mẫu ghép trong hồ sơ này" + mẫu theo hồ sơ GD:3009 vbgGhiNho. Thiếu "Đổi tên mẫu này", "Xoá mẫu này", dòng phụ "{n} dòng · khuôn" (grep "Đổi tên mẫu","Xoá mẫu" = 0); "Tạo mẫu ghép mới…" chỉ mở hộp chuyển sang mẫu có sẵn (VBG:518, 1013), không tạo mẫu mới |
| VG-03 | Dải trái — 7 mục nav, đèn, chân | chặn | MOT_PHAN | VBG:486-494 đủ 7 mục + đèn `vanbanghep__dot`; VBG:542 nút "Trả mẫu về ban đầu". Thiếu đèn vàng "cần xem lại", thiếu tooltip nav; nút Trả về chạy GD:3207 không hỏi xác nhận |
| VG-04 | Nguồn: link công khai / Đăng nhập Google | chặn | MOT_PHAN | Link công khai chạy thật: NM:812 moi_tai_bang_tinh, NM:898 `export?format=csv`. Đăng nhập Google không có và đã ẨN (VBG:629 `if (cur.srcType === 1) cur.srcType = 0`); nút tên "Cập nhật dữ liệu" (VBG:688) chứ không phải "Kiểm tra kết nối" |
| VG-05 | Nguồn: File trên máy | chặn | XONG | VBG:640 "File trên máy (.xlsx, .csv, .tsv, .txt)"; NM:940 openpyxl, NM:986 csv.reader; VBG:694,704 ô "Bảng trong tệp" + "Dòng tiêu đề" (Dòng 1/2/3/Không có) |
| VG-06 | Khớp cột — bảng cột, mô hình dữ liệu | chặn | MOT_PHAN | VBG:762-768 có Cột / Dùng làm / Cách đọc / Tên biến, đoán vai trò từ tiêu đề NM:1014. Thiếu dòng "Ví dụ: …" (grep "Ví dụ: {" chỉ ra placeholder VBG:872), thiếu vai trò "Nhóm theo cột"/"Lọc theo ngày" (VBG:778-784 chỉ 6 biến cố định + Bỏ qua), tên biến không sinh từ tên cột bằng slug |
| VG-07 | Hộp thoại "Tạo mẫu ghép mới" | chặn | MOT_PHAN | VBG:1008 veModalTaoMoi: lưới 6 thẻ + nút "Huỷ" (VBG:1041) nhưng tiêu đề "Chọn mẫu ghép", rộng 620px (không 660), bấm thẻ = CHUYỂN sang mẫu có sẵn (GD:3128), không tạo mới; thiếu ghi chú chân và quy tắc hậu tố " (2)" |
| VG-08 | Sáu khuôn mẫu có sẵn | chặn | MOT_PHAN | Có 6 khuôn trong VBG:49,104,159,214,269,324 (công đức, học phí, lương thưởng, bán hàng, lịch trực, tổ dân phố) — KHÁC sáu khuôn của thiết kế (quyengop/bangluong/khenthuong/thongbao...). Bốn khối chữ nằm ở mức JS, ENG:253-255 hằng cũ còn nguyên làm đường lùi |
| VG-09 | Toàn màn — 4 khối, xem trước, thanh dưới | chặn | XONG | Màn tồn tại: GD:1589 `if (S.man === 'vanbanghep') return veManVanBanGhep`, GD:2803 LENH 'Văn bản ghép', VBG 1051 dòng, man-vanbanghep.css 324 dòng |
| VG-10 | Bốn khối văn bản sửa được | chặn | XONG | Ô soạn VBG:871 `#vbgMauText`, VBG:906 `#vbgText_${key}`, công tắc VBG:554; lưu theo hồ sơ GD:5036 vanBanGhep. Lệch nhỏ: ô "sau mỗi N dòng" chỉ 10/20/30/50 (VBG:896-899), mặc định '20' không phải 30 |
| VG-11 | Thanh dưới 46px | chặn | MOT_PHAN | VBG:573-607 có đèn + câu trạng thái + nút "Mở bản ghép để nghe" (VBG:604). Thiếu nút "Lấy dữ liệu mới" ở thanh dưới (nút ở mục Nguồn tên "Cập nhật dữ liệu"), thiếu "{n} đoạn · khoảng {m} phút" (chỉ có "N dòng dữ liệu" VBG:601) |
| VG-12 | .csv thật bị đọc sai | chặn | XONG | ENG:2213-2234 `dau_bang = {".csv": ","...}` + `_tach_truong_csv`, comment nêu đúng lỗi cũ; ENG:20 `import csv`, ENG:2179 csv.reader |
| VG-13 | Quy ước "phủ lên GIỮA" xung đột bố cục | nặng | XONG | GD:1204 `vanbanghep` nằm trong MAN_TOAN_CUA_SO; GD:1258-1264 màn này bỏ menu/cột, chỉ thanh tiêu đề + `.manphu` |
| VG-14 | Bốn khối: công tắc + chọn N dòng | nặng | MOT_PHAN | Công tắc VBG:554-557 nhưng nhãn "✓ Đang bật/× Đang tắt" (không phải "Đang đọc/bỏ qua phần này"); ô chọn VBG:894-900 thiếu 40 và 100 dòng |
| VG-15 | Lời dẫn không theo hồ sơ | nặng | MOT_PHAN | Đường màn ghép đã theo hồ sơ: GD:3009-3011 vbgGhiNho/vbgDoiSang. Đường "Mở danh sách tên và số" vẫn nạp từ kho hồ sơ CŨ: NM:1082 `self._nap_noi_dung()` → src/core/cau_noi.py:276 `ho_so.tim(self._kho_ho_so, ...)` |
| VG-16 | Vòng đời "Lấy dữ liệu mới"/dữ liệu cũ | nặng | MOT_PHAN | Có hẹn giờ 5 phút GD:1482-1491, công tắc "Tự kiểm tra định kỳ" VBG:728, cờ `daTaiThat` VBG:583. Thiếu mốc "lấy lúc 14:03", thiếu băng dữ liệu cũ, thẻ "Khi không lấy được" chỉ là chữ tĩnh (VBG:740-746) |
| VG-17 | Cách đọc 8 lựa chọn | nặng | MOT_PHAN | VBG:791-797 chỉ 5 lựa chọn (thiếu từng chữ số, điểm/thập phân, viết tắt). LƯU Ý: giá trị chọn `c.read` chỉ được ghi (GD:4207) — grep `\.read\b` trong GD không có chỗ đọc; ghepMotCauVBG (GD:1378) bỏ qua nó => ô chọn gần như không tác dụng lên câu ghép |
| VG-18 | Băng "có vấn đề" + đèn cảnh báo | nặng | CON | grep "Mở Khớp cột", "mẫu câu trống", "vấn đề" trong VBG/GD = không có; đèn chỉ on/off (VBG:531) |
| VG-19 | Lọc & nhóm — 3 công tắc lọc | nặng | MOT_PHAN | Công tắc có và ÁP THẬT: VBG:814,825,838; GD:1339 locDongTheoQuyTacVBG (bỏ dòng rỗng, gộp trùng giữ lần đầu, sắp xếp). Thiếu bộ đếm "4 dòng bị bỏ"/"2 dòng gộp lại", gộp không cộng dồn số tiền, không chọn cột trùng |
| VG-20 | Nhóm theo cột + đọc tên nhóm | nặng | CON | `rule.group` chỉ có trong mặc định (VBG:92), không UI, không ai đọc (GD:1339-1376 không có nhánh group); grep "Đọc tên nhóm" = 0 |
| VG-21 | Khoảng ngày | nặng | CON | grep "Từ ngày","dFrom","dTo","Khoảng ngày" trong VBG/GD = 0 |
| VG-22 | Mẫu câu — biến theo tên cột | nặng | MOT_PHAN | Màn ghép dựng câu ở JS (GD:1378 ghepMotCauVBG) nên không còn kẹt {ten}/{tien} của engine; nhưng bộ biến cố định {ten,diachi,sotien,ngay,so,ghichu} (VBG:778-783, NM:1015-1025), không sinh {soquyetdinh},{hovaten}... từ tên cột. Engine ENG:253 mẫu cũ vẫn chỉ {ten}/{tien} |
| VG-23 | Chip chèn dữ liệu | nặng | MOT_PHAN | Có chip VBG:862-867, chèn tại con trỏ GD:3182-3205. Chỉ dùng selectionStart (không thay đoạn đang chọn), không có "chưa có tiêu điểm thì nối cuối + dấu cách", chip không đổi màu khi cột bị vô hiệu |
| VG-24 | Khung xem trước "Bản ghép hoàn chỉnh" | nặng | MOT_PHAN | vePreviewGhep VBG:926-995 có tiêu đề, khối Đầu/Danh sách(4 dòng, "… và N dòng")/Giữa/Cuối dựng bằng ghepMotCauVBG. Thiếu khối "Tên nhóm", thiếu "{n} khối · {n} đoạn" (chỉ "N dòng dữ liệu" VBG:938) |
| VG-25 | Tổng kết "{n} đoạn · khoảng {m} phút" | nặng | CON | grep "khoảng" trong VBG = không có; thanh dưới VBG:600-602 chỉ "N dòng dữ liệu"; công thức phút khác vẫn ở màn chính (thongKe) |
| VG-26 | "Xuống dòng một lần" khi đọc | nặng | MOT_PHAN | ENG:2274-2276 tach_doan vẫn nén một lần xuống dòng thành khoảng trắng. Màn ghép tự tách: GD:3308 `split(/\n+/)` (mỗi dòng = một đoạn) trong khi bộ đếm VBG:882 đếm đoạn bằng `/\n{2,}/` — đếm và đọc lệch nhau; chữ hứa "nghỉ một nhịp" VBG:910 |
| VG-27 | Lối vào màn Văn bản ghép | nặng | XONG | Nút cột trái GD:213-214 "Văn bản ghép"; menu Tệp GD:109 'Văn bản ghép (Live Data)…' (tên khác thiết kế "Ghép danh sách từ Google Sheet…") |
| VG-28 | Nút "Mở bản ghép để nghe" + tệp ghép | nặng | XONG | GD:3299 `data-vbg="apdung"` tạo tệp `loaiTep: 'ghep'` (GD:3358) trong hồ sơ hiện tại, lưu qua moi_luu_van_ban (GD:3362); biểu tượng tệp ghép GD:439 |
| VG-29 | Lớp che + phím tắt (Enter/Esc đổi tên) | nặng | MOT_PHAN | Dropdown VBG:509 + hộp thoại VBG:1019 (z-index 90) có. Không có ô đổi tên nên không có Enter/Escape (grep "Đổi tên mẫu" = 0); hộp "Tạo mới" không đóng bằng Escape riêng |
| VG-30 | Sửa lời dẫn bằng Notepad bị xoá âm thầm | nặng | CON | src/core/kho_cau_hinh.py:35 TEP_GOM có 'noidung.ini', :76 gom `noidung-*.ini`, :126 nhap_tu_tep_cu dời sang _archive/config_backups (đã ghi trong CLAUDE.md §4 là "đầu ra thuần"); đường "Mở danh sách tên và số" vẫn dùng NoiDung của engine (NM:1082,1087) và grep "noidung|sua_file" trong src/web = 0 |
| VG-31 | so_nguoi_nhom chi phối nhịp, không ai đổi | nặng | XONG | CD:128-139 THANH_TRUOT gồm nghi_nguoi, nghi_nhom, so_nguoi_nhom, nghi_doan; CD:192 `*_muc_nhip_doc`; NM:1389 moi_dat_cai_dat nhận khoá số; GD man-caidat.js:192 ô −/+ |
| VG-32 | Tự lưu, không nút Lưu | nặng | MOT_PHAN | Lưu theo hồ sơ có: GD:5036 `vanBanGhep: vbgDeLuu(...)` (bỏ `rows`), nạp lại GD:5129. Nhưng các công tắc/chọn trong màn chỉ gọi `ve()` (GD:3152-3166), không `dat()`/henLuuHoSo — chỉ lưu khi có lần dat() kế tiếp (ví dụ rời màn GD:3113) |
| VG-33 | Chip "Màn hình chính" + liên kết "Từ điển phát âm" | nhẹ | MOT_PHAN | Đường về có: mũi tên VBG:502 + thanh tiêu đề GD:1215 title "Quay lại màn hình chính". Liên kết trong ghi chú VBG:875 là chữ <strong> thường, không bấm được |
| VG-34 | ~120 chuỗi tiếng Việt, tooltip | nhẹ | MOT_PHAN | Nhiều chuỗi đã có (nhãn nav, thẻ nguồn, thẻ "Lấy dữ liệu mới" VBG:719-746, chân xem trước VBG:992); khác nhiều câu so thiết kế (vd. "Cập nhật dữ liệu", "Đang bật"); không đối chiếu từng chuỗi |
| VG-35 | Biến CSS hai bộ màu | nhẹ | XONG | src/web/app.css:28 `--sub-h`, :37 `--chip-bg`, bộ tối :83,92 (không đo lại giá trị từng biến; dòng gốc đã ghi "đã có đủ") |
| VG-36 | say() & bảng 23 mục — code tốt hơn | nhẹ | XONG | Không có lệch cần sửa; ENG:1675 `def number_to_vietnamese` còn nguyên |
| VG-37 | Nội dung khuôn công đức | nhẹ | XONG | Không có lệch; ENG:253 MAU_CAU_MAC_DINH, ENG:255 LOI_DAU_MAC_DINH còn; VBG:96-99 chép lời khuôn công đức |
| VG-38 | Nút "Lấy dữ liệu mới" cũng ở màn chính | nhẹ | XONG | GD:216-218 nút "Đồng bộ Live" ở cột trái màn chính → GD:1493 dongBoDuLieuLive (tên khác thiết kế) |
| VG-39 | Ô trống trong bảng tính — dọn câu | nhẹ | XONG | GD:1378-1403 ghepMotCauVBG: bỏ biến thiếu, bỏ giới từ mồ côi, dồn dấu câu, ép khoảng trắng |
| VG-40 | Mỗi nguồn giữ riêng giá trị | nhẹ | XONG | VBG:647-653 `cur.srcVals = {0:..., 2:...}`, GD:3172-3178 đổi nguồn đổi giá trị (hai nguồn, không phải ba) |
| VG-41 | Băng dữ liệu cũ — hai nút | nhẹ | CON | grep "Vẫn dùng bản cũ","Thử lấy lại" = 0; không có băng `stale` (cờ `stale` chỉ ở VBG:43 và bị bỏ khi lưu VBG:402) |
| VG-42 | Chữ giải thích tự tính theo cấu hình | nhẹ | MOT_PHAN | Có một phần: nhãn/placeholder ô nguồn đổi theo nguồn (VBG:631-643), dòng phụ nav tính động (VBG:487-493), chân dải trái nêu tên hồ sơ (VBG:541). Thiếu các câu ghép động khác (giải thích nhóm, khoảng ngày, "Sẽ đọc N lần") |
| VG-43 | Bộ đếm cạnh ô soạn | nhẹ | MOT_PHAN | VBG:888 "{n} đoạn · {n} ký tự", VBG:856 "{n} ký tự". Thiếu "Sẽ đọc {N} lần trong {M} dòng" ở mục Câu xen giữa |
| VG-44 | Cách đếm "số đoạn" ở thanh dưới/xem trước | nhẹ | CON | Không có phép đếm đoạn của bản ghép (VBG:601,938 chỉ đếm dòng dữ liệu) |
| VG-45 | Trạng thái ban đầu — không rỗng, hai mẫu | nhẹ | XONG | MAU_VAN_BAN_GHEP_MAC_DINH VBG:40-46 có sẵn 6 mẫu có dữ liệu mẫu; không mở ra rỗng (mẫu thứ hai khác thiết kế) |

## Từ điển phát âm

| # | vùng | mức | status | evidence |
|---|---|---|---|---|
| TD-01 | Tên màn "Từ điển phát âm" | nặng | XONG | GD:1202 `tudien: { ten: 'Từ điển phát âm'`, thanh tiêu đề GD:1214 `${esc(nhan)} — Giọng Việt` |
| TD-02 | Cột lọc trái / cột Phạm vi / ô chọn Phạm vi | nặng | CON | man-tudien.js:6-10 ghi rõ cố ý bỏ cột Phạm vi; bảng chỉ 3 cột (man-tudien.js:36-38); không có cột lọc trái |
| TD-03 | Nghe thử không dừng khi đóng màn | nặng | CON | GD:5591 ngheThuCachDoc vẫn `api('moi_nghe_cau', doc)` không đặt `S.dangNgheThu`; GD:2801 'Đóng từ điển' gọi dungNgheThu() nhưng hàm đó thoát ngay khi `!S.dangNgheThu` (GD:5603) |
| TD-04 | Nghe thử im lặng khi mô hình chưa sẵn sàng | nặng | CON | NM:646-657 `if not self._bo_mo_hinh.san_sang ...: return None`; GD:5591-5595 không kiểm kết quả, không báo |
| TD-05 | Đường vào `#them` từ màn Soát | nặng | CON | man-soat.js:205-206 nút dùng lệnh 'Từ điển phát âm' → GD:5551 moManTuDien() đặt `tuDienSua: null` (không bung sẵn form) |
| TD-06 | Chỉ dẫn trong ngoặc của "Đọc thành" | nặng | CON | ENG:1797-1801,1911-1913 thay chữ nguyên văn theo regex/chuỗi; grep không thấy bộ phân tích ngoặc |
| TD-07 | Mất bộ lọc sau khi lưu | nặng | CON | NM:1459-1497 moi_sua_tu_dien trả `self.moi_tu_dien()` không truyền `tim`; GD:5582-5586 suaTuDien chỉ `dat({...S, tuDienSua:null})`, `S.tuDienTim` giữ nguyên |
| TD-08 | Bố cục toàn cửa sổ | nặng | XONG | GD:1202 `tudien` trong MAN_TOAN_CUA_SO; GD:1258-1264 bỏ menu/công cụ/hai cột |
| TD-09 | Nhập từ tệp CSV | nhẹ | CON | grep "CSV" trong man-tudien.js, GD:5551-5600 và moi_tu_dien/moi_sua_tu_dien = không có |
| TD-10 | Ba nút hành động trong dòng | nhẹ | CON | man-tudien.js:60-62 chỉ "Sửa","Xoá" dạng chữ, không "Nghe thử", không tooltip |
| TD-11 | Thanh trạng thái dưới bảng | nhẹ | CON | man-tudien.js:27-28 chỉ một dòng đếm ở thanh trên; không có thanh 44px dưới bảng, không "chưa có cách đọc riêng" |
| TD-12 | Cột "Lần dùng" | nhẹ | CON | man-tudien.js:9-10 "Cột 'Lần dùng' cũng bỏ vì không ai đếm được" |
| TD-13 | Câu đếm xưng "anh" | nhẹ | CON | man-tudien.js:28 `mục anh tự thêm`; GD:5575 cùng chuỗi |
| TD-14 | Ghi chú chân cột trái | nhẹ | CON | man-tudien.js:47 "Máy sẽ đọc theo bảng này ở mọi văn bản. Hỗ trợ bắt chuỗi…" khác nguyên văn thiết kế |
| TD-15 | Viền 2px chỉ ô đang focus | nhẹ | CON | man-giong.css:177-183 `.tudien__o input` luôn `border-bottom-width:2px; border-bottom-color: var(--acc)` cho cả hai ô |
| TD-16 | Ô tìm — con trỏ nhảy cuối | nhẹ | XONG | GD:3910-3918 gõ chỉ đặt `S.tuDienTim` + hẹn timTuDien, không ve(); GD:5558 timTuDien chỉ thay innerHTML bảng |
| TD-17 | Đường quay lại (pill + mũi tên) | nhẹ | MOT_PHAN | Có mũi tên lùi trong thanh tiêu đề GD:1218-1220 (title "Quay lại màn hình chính"); không có pill "‹ Màn hình chính"; nút "Xong" (man-tudien.js:29) vẫn còn |
| TD-18 | Khôi phục mục mặc định đã xoá | nhẹ | CON | CD tu_dien.py:52 vẫn trả `daXoa`; grep `daXoa` trong man-tudien.js/GD từ điển = không dùng (GD:4941 là biến khác) |
| TD-19 | Hover dòng bảng | nhẹ | CON | man-soat.css:75 hover chỉ cho `.soat__hang[data-soatdoan]`; dòng từ điển (man-tudien.js:53) không có thuộc tính đó |
| TD-20 | Chiều cao dòng/cắt chữ — code tốt hơn | nhẹ | XONG | Không có lệch cần sửa; `.soat__hang` min-height (man-soat.css:60) giữ nguyên hướng cho chữ dài xuống dòng |

## Cài đặt

| # | vùng | mức | status | evidence |
|---|---|---|---|---|
| CD-01 | Nhóm "Chung" hiện hai lần | nặng | CON | man-caidat.js:29 veNhomGiaoDien("Chung") + man-caidat.js:32 `(D.nhom).map(veNhomCaiDat)`; CD:152-169 Python vẫn phát nhóm `"ma": "chung"`, NM:1363-1378 moi_cai_dat không lọc (chưa chạy để xác nhận hiển thị) |
| CD-02 | Bảng phím tắt in phím không tồn tại | nặng | MOT_PHAN | CD:21-29 đã đổi thành 7 dòng (Space, Ctrl+←/→, Ctrl+., Ctrl++/−, Ctrl+0, F5, F1); GD:4437-4447 xác nhận Ctrl+. Ctrl+± F1 có; Ctrl+0 và F5 chưa tìm thấy bộ nghe (chưa xác minh); vẫn khác 6 dòng của thiết kế (thiếu Ctrl+E, Ctrl+K, Alt+1..3 trong bảng dù GD:4418,4435,4448 có phím) |
| CD-03 | Dòng "Tệp danh sách" + câu gợi ý sai | nặng | CON | CD:200-202 vẫn `_duong_dan("data_file", "Tệp danh sách", "Tệp mở sẵn mỗi lần khởi động chương trình.")`; man-caidat.js:219-228 chỉ hiện chữ, không nút Đổi |
| CD-04 | Chỗ đổi khoảng nghỉ khi đọc | nặng | XONG | du_lieu.py THANH_TRUOT: nghi_nguoi/nghi_nhom/so_nguoi_nhom/nghi_doan (:128-140), nghi_cau/nghi_doan_vb/so_ky_tu (:143-148); CD:192 `*_muc_nhip_doc`; man-caidat.js:192 ô −/+ ; NM:1389 nhận khoá số |
| CD-05 | Bấm là danh sách cuộn vọt về đầu | nặng | XONG | GD:1238-1241 KHUNG_CUON gồm `'.caidat'`; GD:1287 trả lại scrollTop sau dựng |
| CD-06 | Đang nghe, đổi công tắc: tiếng tắt mà UI báo đang đọc | nặng | CON | NM:242 `self._bo_doc.dung(giu_vi_tri=True)` dừng tiếng khi đổi thiết lập; GD:5535 datCaiDat chỉ `ve()`, không đổi `S.view`; GD:5519 moManCaiDat không dừng/đồng bộ bộ đọc (đọc mã, chưa chạy) |
| CD-07 | Chân bảng "Thay đổi được lưu ngay" + Đặt lại + Đóng | nhẹ | CON | man-caidat.js:26 chỉ nút "Xong" ở thanh trên; grep "Thay đổi được lưu ngay" = 0; "Đặt lại mặc định" ở GD:926 thuộc cột phải giọng, không phải Cài đặt |
| CD-08 | Phím Ctrl+K Soát văn bản | nhẹ | XONG | GD:4435 `if (c && k === 'k') ... LENH['Soát văn bản']` |
| CD-09 | Thanh bên trái 240px, 6 nhóm | nhẹ | CON | man-caidat.js:22-34 một cột cuộn, không thanh bên |
| CD-10 | Thanh tiêu đề "Cài đặt — Giọng Việt" + chip | nhẹ | XONG | GD:1203 `caidat: { ten: 'Cài đặt'`, GD:1214 `${nhan} — Giọng Việt`, GD:1218 mũi tên lùi title "Quay lại màn hình chính" (không phải chip chữ) |
| CD-11 | Chủ đề: "Theo hệ thống" | nhẹ | CON | man-caidat.js:142-143 chỉ chip Sáng/Tối; grep `prefers-color-scheme` trong src/web = 0 |
| CD-12 | Công tắc dạng viên thuốc 44×22 | nhẹ | CON | man-caidat.js:174-176 công tắc là chip chữ "✓ Đang bật/× Đang tắt" dùng `.soat__chip` |
| CD-13 | Cỡ chữ: hộp chọn 18 px | nhẹ | CON | man-caidat.js:14,151-153 sáu chip phần trăm (70…200%) thay hộp chọn px |
| CD-14 | Hai đường đổi cỡ chữ cùng một biên | nhẹ | CON | GD:3380 chip đặt `zoom: +n.dataset.cdzoom` (70 cho phép) vs GD:2871 doiCoChu kẹp `Math.max(80, …)` — biên 70 vs 80 |
| CD-15 | Nhóm "Xuất file" 6 dòng | nhẹ | CON | CD:196-208 nhóm "Tệp" chỉ có "Thư mục xuất mặc định" (đổi được) + "Tệp danh sách"; grep định dạng mặc định, quy tắc đặt tên, mở thư mục sau xuất, khay hệ thống trong CD = không có |
| CD-16 | Nhóm "Bộ nhớ" | nhẹ | MOT_PHAN | man-caidat.js:38-57 nhóm "Bộ nhớ đệm âm thanh (Cache)": dung lượng + nút "Dọn sạch bộ nhớ đệm" thật. Thiếu thanh dung lượng mô hình, tự xoá khi đóng, giới hạn RAM, cảnh báo RAM |
| CD-17 | Nhóm "Về Giọng Việt" | nhẹ | CON | CD:222 chỉ dòng "Phiên bản"; grep kênh cập nhật, giấy phép, báo cáo lỗi trong CD/man-caidat = 0 |
| CD-18 | Nhóm "Giọng & mô hình" | nhẹ | CON | CD:215-221 chỉ chữ "Bộ giọng đọc lưu tại" (không nút Đổi…) + "Chạy trên"; không GPU, luồng CPU |
| CD-19 | Bốn dòng còn lại của nhóm Chung | nhẹ | CON | man-caidat.js:133-157 chỉ Màu nền + Cỡ chữ; GD:5086 moLaiTepDangXem vẫn không có công tắc; grep "khay hệ thống", "Tự động soát" = 0 |
| CD-20 | Khung cửa sổ màn Cài đặt (7 dải → 2 tầng) | nhẹ | XONG | GD:1258-1264 màn toàn cửa sổ: chỉ `veThanhTieuDe` + `veVienKeo` + `.manphu` (không menu/công cụ/cột) |
| CD-21 | Hình dạng vùng danh sách (bảng/dòng/chấm) | nhẹ | CON | man-giong.css:187-194: `.caidat__nhom` vẫn là thẻ, `.caidat__muc` vẫn là hàng dẹt `flex-wrap:wrap` (man-giong.css:194), không bảng nền/dấu tròn |

## Số đếm

Chặn/nặng/nhẹ theo cột "Mức" của chính DOI-CHIEU.md.

| Section | mức | tổng | XONG | MOT_PHAN | CON | KHONG_RO |
|---|---|---|---|---|---|---|
| Văn bản ghép | chặn | 12 | 4 | 8 | 0 | 0 |
| Văn bản ghép | nặng | 20 | 4 | 11 | 5 | 0 |
| Văn bản ghép | nhẹ | 13 | 7 | 4 | 2 | 0 |
| **Văn bản ghép cộng** | | 45 | 15 | 23 | 7 | 0 |
| Từ điển phát âm | chặn | 0 | 0 | 0 | 0 | 0 |
| Từ điển phát âm | nặng | 8 | 2 | 0 | 6 | 0 |
| Từ điển phát âm | nhẹ | 12 | 2 | 1 | 9 | 0 |
| **Từ điển cộng** | | 20 | 4 | 1 | 15 | 0 |
| Cài đặt | chặn | 0 | 0 | 0 | 0 | 0 |
| Cài đặt | nặng | 6 | 2 | 1 | 3 | 0 |
| Cài đặt | nhẹ | 15 | 3 | 1 | 11 | 0 |
| **Cài đặt cộng** | | 21 | 5 | 2 | 14 | 0 |

Còn CON ở mức chặn: không có (Văn bản ghép còn 8 dòng chặn MOT_PHAN).
Còn CON ở mức nặng: VG-18 (băng vấn đề), VG-20 (nhóm theo cột), VG-21 (khoảng ngày), VG-25 (tổng kết đoạn/phút), VG-30 (Notepad lời dẫn bị dời), TD-02 (phạm vi), TD-03 (nghe thử không dừng), TD-04 (nghe thử im lặng), TD-05 (đường #them), TD-06 (ngoặc "Đọc thành"), TD-07 (mất bộ lọc sau lưu), CD-01 (nhóm Chung hiện hai lần), CD-03 (Tệp danh sách), CD-06 (tắt tiếng ngầm khi đổi công tắc).
