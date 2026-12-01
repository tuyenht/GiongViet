# Đối chiếu lại DOI-CHIEU.md dòng 261-387 với code hiện tại (đọc code, chưa chạy gì)

Quy ước đường dẫn: src/web = ui-moi cũ; src/app = giaodien_moi cũ; src/core = giaodien cũ. Số dòng là của code hiện tại.
Ghi chú chung: `[audit]` trong bảng là chữ của tôi. Một phép thử duy nhất đã chạy: `node -e` kiểm một regex (xem TG-01).

## Soát văn bản (21 hàng)

| # | vùng | mức | status | evidence |
|---|---|---|---|---|
| SV-01 | Cột giữa: bảng soát 300px ở dưới | nặng | CON | giao-dien.js:1585 `if (S.man === 'soat') return veManSoat(S, duLieuSoat)` thay veVungDoc; man-soat.css:6 `.soat{flex:1}`; giao-dien.js:3735-3739 "Tới đoạn" vẫn đặt `man:'chinh'` |
| SV-02 | Nút "Soát văn bản" không có trạng thái bật | nặng | CON | giao-dien.js:222-224 chỉ có lớp `mo` (la-khoa), title "Xem các chỗ dễ đọc sai..."; :2785 `'Soát văn bản': () => moManSoat()` luôn soát lại |
| SV-03 | Thẻ "Cần chú ý" cột phải rỗng | nặng | CON | giao-dien.js:2048 và :5098 `chuY: { tomTat: '', loai: [] }`; grep `chuY` không có chỗ nào gán lại từ duLieuSoat; :821 `!chuY ? ''` vẫn vẽ thẻ rỗng (object truthy) |
| SV-04 | Tô cả câu thay vì phần đổi | nặng | CON | man-soat.js:193-194 `d.doi ? <mark>${esc(d.doc)}</mark>`; soat_moi.py:98 chỉ trả goc/doc/doi |
| SV-05 | Thiếu 5 loại cảnh báo (ngày, giờ, SĐT, đoạn dài, tên riêng) | nặng | CON | soat.py chỉ có `_ky_tu_la`, `_viet_tat_thieu` (:39,:43); soat_moi.py:63 vẫn gọi `soat.soat_van_ban`; man-soat.js:24-29 chỉ 4 tên loại |
| SV-06 | Thanh trạng thái: giờ giả, "Cột 1" | nặng | MOT_PHAN | Đã bỏ giờ giả: giao-dien.js:1132-1139 `Đã lưu ${gioLuuCuoi}` / `Chưa lưu`; có tổng đoạn :1173 `Đoạn x/tổng`. Còn "Cột 1" khi chưa có chữ (:1174, :4651). Không có chuỗi "soát lúc" / "Tệp chưa soát" (grep `soát lúc`: 0) |
| SV-07 | Đổi tab/hồ sơ khi đang ở màn soát, bảng giữ dữ liệu tệp cũ | nặng | CON | giao-dien.js:5102-5115 chuyenSang không đụng duLieuSoat; trang-thai.js:253-261 doiHoSo/doiTab chỉ xoá soatBoQua, không đặt man:'chinh'; ve() :1264-1266 vẫn vẽ cột trái khi man='soat' |
| SV-08 | Soát lỗi (null) thành ngõ cụt | nặng | CON | man-soat.js:49-52 nhánh `!D` chỉ có một câu chữ, không có nút Xong; giao-dien.js:5276-5277 `duLieuSoat = await api(...)` rồi đặt man:'soat' không kiểm null; Escape (:4423) chỉ dongHetMenu, không đổi S.man |
| SV-09 | Đánh dấu chỗ sai ngay trong câu (gạch sóng, tên loại, nền dòng) | nặng | CON | Có mã gạch sóng giao-dien.js:600-611 + man-soat.css:158-165, nhưng CHỈ chạy khi `S.man==='soat'` mà lúc ấy veGiua trả bảng soát thay danh sách đoạn (:1585) nên không bao giờ hiện; chỉ loại viettat; không có nhãn loại cuối dòng; không có câu "Bấm một dòng để nhảy tới đoạn" |
| SV-10 | Kết quả soát không đi theo tệp | nặng | CON | Cùng gốc SV-07. giao-dien.js:5261 `let duLieuSoat = null` biến toàn cục; chỉ reset ở các đường sửa văn bản (:4744...4950), không reset ở chuyenSang/datTaiLieu (:2001) |
| SV-11 | Cột "Đề xuất" dài bị cắt | nặng | CON | man-soat.js:153 `esc(v.chiTiet || '')`; soat.py:130 vẫn thêm "Xuất hiện ở N dòng. "; man-soat.css:81 `.soat__c4{width:300px}` + :87-89 nowrap/ellipsis; grep `deXuat`/`de_xuat` trong src: 0 |
| SV-12 | Câu phụ "N chỗ cần chú ý · M lỗi nên sửa" | nhẹ | CON | man-soat.js:58 `chỗ cần chú ý · ${esc(cy.moTa)}`; soat_moi.py:72 `moTa: "N đoạn có chữ"` |
| SV-13 | Câu phụ không trừ chỗ đã Bỏ qua | nhẹ | CON | man-soat.js:58 dùng cy.nang+cy.nhe; :90,:95-99 đếm viên lọc từ conLai |
| SV-14 | Bấm loại ở thẻ "Cần chú ý" không lọc | nhẹ | CON | giao-dien.js:3771-3774 `[data-chuy]` chỉ chonDoan; grep `soatLoai`/`kind` trong src/web: 0 (và thẻ luôn rỗng, xem SV-03) |
| SV-15 | Menu: Soát lại (Ctrl+K), hai mục Xem, F11 | nhẹ | MOT_PHAN | Có: giao-dien.js:133 `['Soát văn bản','Ctrl+K']` và :4441 xử lý Ctrl+K. Thiếu: menu Xem (:146-150) không có "Chỗ cần chú ý"/"Văn bản sau chuẩn hoá"; F11 `'Chưa làm'` (:149) |
| SV-16 | Nút đóng + tên cửa sổ " — đang soát" | nhẹ | CON | man-soat.js:68 `<button class="nut" data-lenh="Đóng soát">Xong</button>` không title; giao-dien.js:1262 `veThanhTieuDe(ten, null)` → "{tên} — Giọng Việt", không hậu tố |
| SV-17 | Bề rộng cột 140/280/140 + câu rỗng | nhẹ | CON | man-soat.css:77-83 vẫn 150/300/150 ("lấy đúng bản mẫu"); man-soat.js:140 `Không có mục nào ở nhóm này.` |
| SV-18 | Chữ "Dòng" thay vì "Đoạn" trong câu cảnh báo | nhẹ | CON | soat.py:91 và :108 `Dòng này chứa`; :130 `Xuất hiện ở ... dòng` |
| SV-19 | window.prompt khi thêm vào từ điển | nhẹ | XONG | giao-dien.js:5394-5396 `themVaoTuDien` → `moHopDayTuPhatAm` → hộp trong ứng dụng `veHopDayTu` (hop-thoai.js:237); grep `window.prompt`: 0 chỗ. Liên kết "Từ điển phát âm ›" có ở giao-dien.js:833. (Còn 2 window.confirm: :3406, :5498) |
| SV-20 | Chấm đỏ báo lỗi ở cột trái | nhẹ | CON | giao-dien.js:480-499 veItemHoSo không có chấm/số tệp; `cham--err` chỉ còn ở thẻ cột phải :826 |
| SV-21 | Thứ tự dòng cảnh báo (lỗi lên đầu) | nhẹ | CON | soat_moi.py:64 `van_de.sort(key=lambda v: (v["muc"] != soat.MUC_NANG, v["dong"]))`; soat.py:152 cùng phép sắp |

## Thư viện giọng (38 hàng)

| # | vùng | mức | status | evidence |
|---|---|---|---|---|
| TG-01 | Lọc giới tính sai | nặng | CON | Nam sửa được (man-giong.js:64-67 `laNam` trừ "miền nam"). Nữ HỎNG: :69-72 `/\bnữ\b/i`; ĐÃ CHẠY node: `/\bnữ\b/i.test('Thục Đoan (Nữ)')`=false, `test('Nữ')`=false (ữ không phải ký tự từ trong regex JS, nên \b cuối không khớp). hop() :91 không dùng `g.gioi` dù thu_vien_giong.py:123 đã trả |
| TG-02 | Menu "⋯" trên thẻ giọng (7 mục) | nặng | CON | man-giong.js:357-366 chỉ Nghe thử + Dùng giọng này; grep `doi_ten\|them_mau\|xuat_giong\|Tuỳ chọn khác` trong src/web: 0 |
| TG-03 | Xoá giọng dùng window.confirm | nặng | CON | giao-dien.js:5498 `window.confirm(\`Xoá giọng “${ten}” khỏi máy?...`; không nói hồ sơ chuyển giọng nào |
| TG-04 | Xoá giọng đang dùng, không đường lùi | nặng | CON | giao-dien.js:5497-5505 xoaGiongRieng chỉ nạp lại duLieuGiong rồi ve(); không gọi datGiongThat / không sửa S.profiles |
| TG-05 | Màn là panel nhúng, không có cột trái riêng | nặng | MOT_PHAN | Nay đứng riêng toàn cửa sổ: giao-dien.js:1200-1205 MAN_TOAN_CUA_SO.giong + nút lùi :1213. Còn lệch: bốn mục điều hướng thành chip ngang (man-giong.js:16-21, mục 4 là "Đa ngôn ngữ", không phải "Đang tải về"), không có cột trái 240px |
| TG-06 | Hạn mức nhân bản + dung lượng ở cột trái | nặng | CON | grep `han_muc\|hanMuc\|quota` trong src: 0; dung lượng chỉ ở thanh chân man-giong.js:173-175 `D.boNho` |
| TG-07 | Không có thông báo sau "Dùng giọng này" | nặng | CON | giao-dien.js:3695-3708 nhánh `[data-giong]` không gọi moBao |
| TG-08 | Nhãn nút chính theo lối vào / "mặc định cho hồ sơ mới" | nặng | CON | man-giong.js:363-365 chỉ `✓ Đang dùng` / `Dùng giọng này`; không có băng "Đang chọn giọng cho hồ sơ" |
| TG-09 | Nút Xoá phơi ngoài thẻ | nặng | MOT_PHAN | Đã dời khỏi hàng nút chính lên đầu thẻ: man-giong.js:303-306 `the-giong__xoa-top` (icon + chữ Xoá). Vẫn là một cú bấm, chưa vào menu "⋯" |
| TG-10 | Luồng nhân bản: hộp trong ứng dụng, hai nguồn | nặng | MOT_PHAN | Có hộp 5 bước trong ứng dụng: hop-thoai.js:386-635 (`veHopNhanBanGiong`), ô tên có nhãn :572-573, kiểm chất lượng tệp (SNR, điểm) :503-516. Thiếu: nguồn "Thu âm trực tiếp", khối 4 điều kiện, ô tích quyền |
| TG-11 | Thu âm trực tiếp | nặng | CON | grep `getUserMedia\|MediaRecorder\|sounddevice\|pyaudio\|soundcard` trong src/*.py, src/web/*.js, DocCongDuc.py: 0. hop-thoai.js:431-490 (bước 2) chỉ hiện đoạn mẫu để đọc, không thu |
| TG-12 | Bước kiểm tra bản ghi | nặng | MOT_PHAN | Có phân tích tệp: hop-thoai.js:503-558 điểm /100, SNR, tỉ lệ giọng, sóng + kéo vùng cắt 5-12s, nghe đoạn; cau_noi_moi.py:1842 `moi_phan_tich_file_am_thanh`. Thiếu: kiểm ≥30s, dò số người nói, ba dòng kết luận, hộp đỏ chặn "ngắn/hai người" |
| TG-13 | Bước 0 + khối điều kiện tệp | nặng | MOT_PHAN | Không có bước 0 hai ô. Có ba mẹo ở bước 2 (ồn, mic, một giọng) hop-thoai.js:433-463; không có điều kiện định dạng/200MB/≥30s/quyền |
| TG-14 | Ô tích cam kết quyền dùng giọng | nặng | CON | grep `chủ giọng\|đồng ý\|xác nhận\|quyền` trong hop-thoai.js: 0; ô tích duy nhất là `nbChkDaNgonNgu` (:578), không liên quan |
| TG-15 | Ô tên bằng window.prompt, mất tệp khi Huỷ, không Quay lại | nặng | XONG | window.prompt đã hết (grep: 0). Ô tên trong hộp hop-thoai.js:572-573; nút `‹ Quay lại` ở bước 2 và 3 :624; tệp đã chọn giữ trong S.nhanBanWizard.fileDaChon. (Thiếu chú thích "đổi lại lúc nào cũng được", không đáng kể) |
| TG-16 | Tiến độ khi chạy nền | nặng | MOT_PHAN | Bước 4 có vòng xoay + chữ tiến độ hop-thoai.js:592-600; nút "Chạy nền (Đóng cửa sổ)" :626 → giao-dien.js:3670-3672; ô nét đứt báo tiến độ man-giong.js:374-380. Thiếu: veTrangThai (giao-dien.js:1161-1169) không có nhánh dangNhanBan nên rời màn giọng là không thấy gì; không có "bước x/y", "còn khoảng" |
| TG-17 | Bước "Giọng đã sẵn sàng" | nặng | MOT_PHAN | hop-thoai.js:603-618: tiêu đề thành công, độ tương đồng, nút "Nghe thử mẫu" và "Đặt làm giọng đọc hiện tại" (đã có nút dùng ngay). Thiếu: dòng thông tin mẫu, sóng, câu "Chưa giống lắm?" |
| TG-18 | Bước lỗi 7 | nặng | MOT_PHAN | Lỗi đưa về bước 3 giữ nguyên tệp/tên: giao-dien.js:5478-5494 (buoc:3, loiMsg). Nhưng `loiMsg` không được vẽ ở đâu (grep trong hop-thoai.js: 0), lỗi chỉ ra toast 5s :5494. Chữ `pip install torch`/GGUF trong thông báo đã hết (DocCongDuc.py chỉ còn :828,:889,:1029 ngoài đường tạo giọng). Không có nút "Tạo lại" riêng |
| TG-19 | Thông báo góc nhiều dòng dính liền | nặng | CON | hop-thoai.js:191 `e(d.ten)` không đổi `\n`→`<br>`; app.css:504 `.bao__noi` không có white-space; DocCongDuc.py:1113 vẫn có `\n` trong lỗi |
| TG-20 | GIONG không nạp lại sau nhân bản | nặng | XONG | giao-dien.js:5447 `datGiongThat(await api('moi_danh_sach_giong'))` ngay trong callback giongXong; chú thích :5442-5446 nêu đúng lỗi này |
| TG-21 | Tiêu đề riêng từng loại toast, ✓, ✕ | nhẹ | CON | giao-dien.js:2731 `moBao(chu, tieuDe='Thông báo')`; lời gọi :5473-5475, :5504 không truyền tiêu đề; hop-thoai.js:189-196 chỉ có nút "Đóng" |
| TG-22 | Nút nghe thử: nhãn "Đang nghe…" + tooltip | nhẹ | MOT_PHAN | man-giong.js:358-362 có title `Dừng đọc thử`/`Nghe thử giọng này` (khác chữ thiết kế) nhưng nhãn vẫn `Dừng`, không phải "Đang nghe…" |
| TG-23 | Ba tooltip mỗi thẻ | nhẹ | MOT_PHAN | Có title cho Nghe thử (:360), Xoá (:303), tên (:299); nút "Dùng giọng này" (:365) không title; không có "⋯" |
| TG-24 | Thanh chân: đếm giọng + footRight | nhẹ | CON | man-giong.js:159 đếm ở thanh công cụ; :173-175 thanh chân chỉ `D.boNho`; không có "Giọng đang dùng cho hồ sơ ..." |
| TG-25 | Sóng âm mọi thẻ (26 vạch, seed) | nhẹ | CON | man-giong.js:392-396 veSongAm trống khi `!g.song.length`; thu_vien_giong.py:126,:147-152 giọng dựng sẵn không có sóng (quyết định cố ý, chờ chủ dự án) |
| TG-26 | Mục "Đang tải về" + trạng thái tải | nhẹ | CON | man-giong.js:16-21 LOC_GIONG 4 mục nhưng mục 4 là `dangu`; grep `Đang tải về` trong src/web: 0 |
| TG-27 | Lọc theo Vùng | nhẹ | CON | man-giong.js:23 chỉ LOC_GIOI; không có chip vùng (grep `giongvung`: 0) dù thu_vien_giong.py:122 đã trả `vung` |
| TG-28 | Nút "Nhân bản giọng mới" ở thanh công cụ | nhẹ | CON | man-giong.js:118-161 thanh công cụ không có; lối vào vẫn là ô nét đứt :382 |
| TG-29 | Trạng thái rỗng khi lọc | nhẹ | CON | man-giong.js:164-170: tiêu đề "Giọng của tôi" + ô nét đứt vẫn hiện cùng "Không tìm thấy giọng nào khớp." |
| TG-30 | Chú thích đầu man-giong.js nói sai | nhẹ | CON | man-giong.js:9-12 "CHƯA CÓ nút Nhân bản giọng mới và Xoá giọng ... khoa_du_lieu.py bịt lại" vẫn còn; giao-dien.js:3705-3706 chú thích tương tự còn |
| TG-31 | Lưới thẻ co giãn, ô tìm/chip cỡ nhỏ | nhẹ | CON | man-giong.css:29 `repeat(auto-fill, minmax(258px, 1fr))`; chip `.soat__chip` cao 26px (man-soat.css:34) |
| TG-32 | Hộp "hết lượt nhân bản" | nhẹ | CON | grep `han_muc\|hanMuc\|quota\|lượt nhân bản`: 0; cần Hội đồng (lật quyết định) |
| TG-33 | Chú thích đầu tệp trùng TG-30 | nhẹ | CON | Cùng một chỗ: man-giong.js:9-12 chưa sửa |
| TG-34 | Chế độ "Thêm mẫu cho giọng đã có" | nhẹ | CON | grep `them_mau\|themMau\|addTo` trong src: 0; DocCongDuc.py:1098 tao_giong_rieng vẫn chặn trùng tên (:1116-1119) |
| TG-35 | Khung hộp nhân bản: dải bước có nhãn, tiêu đề đổi theo bước | nhẹ | MOT_PHAN | Một hộp duy nhất 680px với dải 3 bước có nhãn + nút ×: hop-thoai.js:386-411. Còn lệch: tiêu đề hộp cố định "Nhân bản giọng nói AI" (:389), nhãn bước khác thiết kế, chữ nút huỷ không đổi Đóng/Huỷ theo bước |
| TG-36 | Kéo thả tệp ở bước 0 | nhẹ | CON | grep `dragover\|addEventListener('drop'\|ondrop` trong src: 0 |
| TG-37 | Câu "khoảng 5 phút... vẫn soạn được" | nhẹ | CON | Không có (grep `5 phút`, `vẫn soạn` trong src/web: 0); chỉ "Việc này mất vài phút. Cứ để máy chạy." man-giong.js:379 |
| TG-38 | Biến CSS `--wave` | nhẹ | CON | grep `--wave` trong src/web: 0 kết quả |

## Xuất file âm thanh (18 hàng)

| # | vùng | mức | status | evidence |
|---|---|---|---|---|
| XF-01 | Hàng "Khoảng lặng giữa các đoạn" | nặng | CON | hop-thoai.js:35-82 veHopXuat chỉ có Tên tệp/Định dạng, Lưu vào, Tách tệp; grep `Khoảng lặng` trong src/web: 0 |
| XF-02 | Ba ô đánh dấu (số tiền, thẻ cảm xúc, 1 giây im lặng) | nặng | CON | hop-thoai.js:35-82 không có checkbox; grep `Chèn 1 giây\|Đọc số tiền`: 0 trong src/web |
| XF-03 | Dòng ước tính là số viết cứng | nặng | CON | hop-thoai.js:17-24 vẫn `11,6 MB`, `khoảng 27 giây`; giao-dien.js:2162-2171 hopXuat không lấy `goi.tach` dù cau_noi_moi.py:1203 đã tính thật |
| XF-04 | Mục menu Xuất khi chưa có chữ: bấm không phản hồi | nặng | CON | giao-dien.js:2155-2157 `if (!doan.length) return;`; mục menu :107 không có cờ chưa-làm/disabled |
| XF-05 | Ctrl+E không hỏi lyDoKhoa | nặng | CON | giao-dien.js:4418-4419 `Ctrl+E → return moHopXuat()` không gọi lyDoKhoa (so với Space :4473); cau_noi_moi.py:1221-1235 moi_bat_dau_xuat không kiểm san_sang |
| XF-06 | Phím Space/Esc trong lúc hộp xuất mở | nặng | CON | keydown giao-dien.js:4299-4477 không có chốt exportOpen/xuatGiaiDoan (grep: 0 trong vùng đó); :4466-4476 Space vẫn phát; :4423 Escape chỉ dongHetMenu (trang-thai.js:303 không đụng exportOpen) |
| XF-07 | Ctrl+E chết khi con trỏ trong văn bản | nặng | XONG | giao-dien.js:4391-4403 `if (!phimToanCucKhiDangGo(e)) return;` + :4396-4397 chú thích "Ctrl+E ... CHẠY khi con trỏ đứng ngoài và CHẾT khi trong" là mô tả lỗi cũ đã sửa |
| XF-08 | Tên tệp xuất không lọc ký tự | nặng | XONG | xuat_moi.py:226-231 `luu_tep.ten_tep_an_toan(ten)` trước khi ghép đường dẫn |
| XF-09 | Băng ước tính ở cuối thân hộp | nhẹ | CON | hop-thoai.js:77-78 `<span class="c-goiy" style="flex:1" id="xUoc">` trong hop__chan; app.css:143 12.5px txt3 |
| XF-10 | Chân hộp: thứ tự và cỡ nút | nhẹ | CON | hop-thoai.js:79-80 Huỷ trước, Bắt đầu xuất sau, không dùng `nut--rong` (app.css:396 chỉ dùng cho giai đoạn 2-3) |
| XF-11 | Ô tên/định dạng lệch cao, đuôi ngoài ô | nhẹ | CON | hop-thoai.js:45-47 `.onhap` + `<span id="xDuoi">` nằm ngoài ô; :50 `width:170px` |
| XF-12 | Phụ đề thiếu chữ "giọng" | nhẹ | CON | hop-thoai.js:38 `${tenTep} · ${soDoan} đoạn · ${tenGiong}`; app.css:382 `.hop__phu` 13px txt3 |
| XF-13 | Tiến độ "mục" thay vì "đoạn" | nhẹ | CON | xuat_moi.py:442 `Đang xử lý mục {da_lam}/{tong}`; :210 tong_muc = len(playlist) |
| XF-14 | Tiêu điểm ô Tên tệp lúc mở hộp | nhẹ | CON | hop-thoai.js:45 input không autofocus; giao-dien.js:2175-2608 veLopNoi không focus #xTen (focus chỉ ở :1269,:1277,:3821) |
| XF-15 | Nút Mở thư mục ở toast dùng nguồn khác | nhẹ | CON | giao-dien.js:3069 `api('mo_thu_muc', hopXuat && hopXuat.thuMuc)` |
| XF-16 | Nhãn bốn trường: chữ hoa 12px | nhẹ | CON | hop-thoai.js:43,51,60,68 `class="the__nhan"`; man-hinh-chinh.css:416-417 12px, uppercase, txt3 |
| XF-17 | Ba nút tròn "Tách tệp" | nhẹ | CON | man-hinh-chinh.css:680 `border-width:5px` (vành dày + lỗ), :682 `.tron__goiy{margin-left:auto;font-size:12.5px}` |
| XF-18 | Hàng "Lưu vào" cao 36px | nhẹ | CON | hop-thoai.js:62-63 `.onhap xuat__duong` + `.nut nut--vien` (cao 32px, app.css:177,238 theo ghi chú cũ; chưa đo lại số px) |

## Đếm

| Phần | XONG | MOT_PHAN | CON | KHONG_RO | Tổng |
|---|---|---|---|---|---|
| Soát văn bản | 1 | 2 | 18 | 0 | 21 |
| Thư viện giọng | 2 | 11 | 25 | 0 | 38 |
| Xuất file âm thanh | 2 | 0 | 16 | 0 | 18 |
| Cộng | 5 | 13 | 59 | 0 | 77 |

Tách theo mức:

| Phần / mức | XONG | MOT_PHAN | CON |
|---|---|---|---|
| Soát - nặng (11) | 0 | 1 (SV-06) | 10 (SV-01,02,03,04,05,07,08,09,10,11) |
| Soát - nhẹ (10) | 1 (SV-19) | 1 (SV-15) | 8 (SV-12,13,14,16,17,18,20,21) |
| Thư viện - nặng (20) | 2 (TG-15, TG-20) | 8 (TG-05,09,10,12,13,16,17,18) | 10 (TG-01,02,03,04,06,07,08,11,14,19) |
| Thư viện - nhẹ (18) | 0 | 3 (TG-22,23,35) | 15 (TG-21,24-34,36,37,38) |
| Xuất - nặng (8) | 2 (XF-07, XF-08) | 0 | 6 (XF-01..06) |
| Xuất - nhẹ (10) | 0 | 0 | 10 (XF-09..18) |

Chưa kiểm: không chạy ứng dụng nên mọi kết luận "hiện ra gì trên màn" là suy từ mã; chiều cao pixel (XF-11, XF-18, TG-31) chỉ theo CSS đọc được.
