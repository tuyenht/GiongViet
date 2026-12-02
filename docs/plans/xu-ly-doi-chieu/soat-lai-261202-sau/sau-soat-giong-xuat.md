# Đối chiếu lại sau đợt sửa — Soát văn bản · Thư viện giọng · Xuất file âm thanh

Đọc code hiện tại (chưa chạy gì). Đường dẫn: src/web = ui-moi cũ. "trước" = trạng thái ở soat-lai-261202. Chiều cao/bề rộng pixel chỉ theo CSS đọc được, chưa đo.

## Soát văn bản (21)

| # | vùng | mức | trước | nay | evidence |
|---|---|---|---|---|---|
| SV-01 | Bảng soát ở dưới, văn bản ở trên | nặng | CON | XONG | giao-dien.js:1894 `<div class="cot-giua">${veVungDoc()}${veBangSoat()}</div>`; man-soat.css:10 `height: min(300px, 40vh)` |
| SV-02 | Nút Soát văn bản có trạng thái bật | nặng | CON | XONG | giao-dien.js:224-226 `aria-pressed="${S.man === 'soat'}"`, "Bảng kết quả soát đang mở — bấm để đóng lại" |
| SV-03 | Thẻ Cần chú ý có số liệu thật | nặng | CON | XONG | giao-dien.js:945 `tinhChuY`, :955 `t.chuY = gomChuY(kq)`; cau_noi_moi.py:1792 `def moi_chu_y` |
| SV-04 | Tô đúng phần đổi, không cả câu | nặng | CON | XONG | soat_moi.py:183 `_phan_doi` (difflib); man-soat.js:296 `vePhanDoi` bọc `<mark>` từng khúc |
| SV-05 | Đủ 8 loại cảnh báo | nặng | CON | MOT_PHAN | Có ngày/giờ/đoạn dài: soat_moi.py:74 `_soat_ngay_gio`, :110 `_soat_doan_dai`. Không có số điện thoại, tên riêng (tìm "sdt/điện thoại/tên riêng" trong soat_moi.py: 0) |
| SV-06 | Thanh trạng thái: giờ giả, "Cột 1" | nặng | MOT_PHAN | XONG | giao-dien.js:1415 `Đoạn ${soDoan}/${tk.tongDoan}`, :1413 "Chưa có văn bản"; :6364 `Đã soát lúc ${gioSoat}` / 'Chưa soát · '; "Cột 1" không còn |
| SV-07 | Đổi tab/hồ sơ khi đang soát | nặng | CON | XONG | giao-dien.js:6276 `ketQuaSoat = duLieuSoat && dauSoat === dauVanBan()`; :1510 `if (toan) boKetQuaSoat()`; :6316 `henSoatLai` soát lại |
| SV-08 | Soát lỗi thành ngõ cụt | nặng | CON | XONG | man-soat.js:122-126 nhánh `!D` có `${NUT_DONG_SOAT}` + nút "Soát lại"; giao-dien.js:6385-6389 null thì không mở màn, báo toast |
| SV-09 | Đánh dấu chỗ sai trong câu | nặng | CON | XONG | giao-dien.js:674,764 `dauSoatCuaDoan`; man-soat.js:85 `soat-wavy-`, :107 `doan__loai`, :204 "Bấm một dòng để nhảy tới đoạn tương ứng"; man-soat.css:219 |
| SV-10 | Kết quả soát đi theo tệp | nặng | CON | XONG | giao-dien.js:6273 `dauVanBan()` gồm profile+tệp+nội dung; :6276 so dấu mỗi lần vẽ |
| SV-11 | Cột Đề xuất ngắn, không cắt | nặng | CON | XONG | soat_moi.py:142 `v["deXuat"] = f"Dạy máy cách đọc…"`; man-soat.js:236 `esc(v.deXuat \|\| v.chiTiet)`, chi tiết dài chuyển vào title (:235) |
| SV-12 | Câu phụ "N chỗ · M lỗi nên sửa" | nhẹ | CON | XONG | man-soat.js:135 `${tt.conLai.length} chỗ cần chú ý · ${tt.nang} lỗi nên sửa trước khi xuất` |
| SV-13 | Câu phụ trừ chỗ đã Bỏ qua | nhẹ | CON | XONG | man-soat.js:132 `tt = tomTatSoat(S, D)` (đã lọc soatBoQua :53) dùng cho câu phụ |
| SV-14 | Bấm loại ở thẻ phải lọc bảng | nhẹ | CON | XONG | giao-dien.js:4484-4485 `soatLoai: n.dataset.chuy`; man-soat.js:202 viên "…✕" "Bỏ lọc theo loại" |
| SV-15 | Menu: Soát lại (Ctrl+K), Xem, F11 | nhẹ | MOT_PHAN | MOT_PHAN | Có: giao-dien.js:133 `['Soát văn bản','Ctrl+K']`, :146 `['Chỗ cần chú ý'…],['Văn bản sau chuẩn hoá'…]`. Còn thiếu: :151 `['Toàn màn hình','F11','Chưa làm']` |
| SV-16 | Nút đóng tooltip + " — đang soát" | nhẹ | CON | XONG | man-soat.js:112-113 `title="Đóng bảng kết quả soát"`; giao-dien.js:1519 `ten + ' — đang soát'` |
| SV-17 | Bề rộng cột 140/280/140 + câu rỗng | nhẹ | CON | MOT_PHAN | Câu rỗng đã đúng: man-soat.js:222 "Không có cảnh báo nào thuộc nhóm này." Cột vẫn cũ: man-soat.css:94-97 `150px` / `300px` / `150px` |
| SV-18 | "Dòng" thành "Đoạn" | nhẹ | CON | XONG | soat_moi.py:137 `re.sub(r"\b(D\|d)òng\b"→"Đoạn"/"đoạn")` trong `_hoan_thien` (soat.py:91 vẫn "Dòng", dùng chung cho công đức) |
| SV-19 | window.prompt khi thêm từ điển | nhẹ | XONG | XONG | hop-thoai.js:301 `veHopDayTu`; grep `window.prompt\|confirm(` trong src: 0 |
| SV-20 | Chấm đỏ báo lỗi ở cột trái | nhẹ | CON | MOT_PHAN | Có chấm ở dòng tệp đang xem: giao-dien.js:556 `${on ? veChamSoat() : ''}`, :6370. Không có chấm ở dòng hồ sơ, không có "{n} tệp" |
| SV-21 | Thứ tự dòng cảnh báo (lỗi lên đầu) | nhẹ | CON | CON | soat_moi.py:170 `van_de.sort(key=lambda v: (v["muc"] != soat.MUC_NANG, v["dong"]))` (hàng "cần chủ dự án chốt") |

## Thư viện giọng (38)

| # | vùng | mức | trước | nay | evidence |
|---|---|---|---|---|---|
| TG-01 | Lọc giới tính | nặng | CON | XONG | man-giong.js:70 `gioiCua` ưu tiên `g.gioi`, tách từ `split(/[^\p{L}]+/u)`; :91 `gioiCua(g) !== gioi`; thu_vien_giong.py:149 `"gioi": gioi_cua(…)` |
| TG-02 | Menu "⋯" trên thẻ giọng | nặng | CON | MOT_PHAN | man-giong.js:336-348 có Đổi tên, Lưu bản sao, Mặc định, Xem chi tiết, Xoá; không có "Thêm mẫu" (grep them_mau: 0) nên chưa đủ 7 mục |
| TG-03 | Xoá giọng không dùng window.confirm | nặng | CON | XONG | giao-dien.js:6703 `moHopHoi(\`Xoá ${ten} khỏi máy?\`…` kèm hậu quả hồ sơ; nút "Quay lại" là nút chính |
| TG-04 | Xoá giọng đang dùng có đường lùi | nặng | CON | XONG | giao-dien.js:6705 "sẽ chuyển về …", :6724-6731 đổi `profiles` sang `giongThayThe`, :6733 báo từng hồ sơ |
| TG-05 | Màn riêng, cột trái điều hướng | nặng | MOT_PHAN | MOT_PHAN | Màn toàn cửa sổ giữ nguyên; man-giong.js:14-19 vẫn là chip ngang, mục 4 `🌐 Đa ngôn ngữ`, không có cột trái |
| TG-06 | Hạn mức nhân bản + dung lượng cột trái | nặng | CON | CON | grep `han_muc\|hanMuc\|quota\|lượt nhân bản` trong src: 0; dung lượng chỉ ở thanh chân man-giong.js:316 `D.boNho` |
| TG-07 | Thông báo sau "Dùng giọng này" | nặng | CON | XONG | giao-dien.js:4418 `baoDoiGiong`, :6673 "Đã đổi giọng cho hồ sơ …" + nút "Quay lại màn hình chính" |
| TG-08 | Nhãn nút theo lối vào / mặc định hồ sơ mới | nặng | CON | MOT_PHAN | man-giong.js:443 "Dùng cho hồ sơ này", :447 "Mặc định cho hồ sơ mới", menu :340 đặt mặc định; chưa có băng "Đang chọn giọng cho hồ sơ" theo lối vào |
| TG-09 | Nút Xoá phơi ngoài thẻ | nặng | MOT_PHAN | XONG | man-giong.js:347-348 Xoá nằm cuối menu «⋯» sau vạch ngăn; hàng nút thẻ :434-446 không còn Xoá |
| TG-10 | Luồng nhân bản: hộp trong app, hai nguồn | nặng | MOT_PHAN | MOT_PHAN | hop-thoai.js:449 `veHopNhanBanGiong`; khối điều kiện :574 `nb-dieukien`, ô tích :687; nguồn "thu âm trực tiếp" không có (xem TG-11) |
| TG-11 | Thu âm trực tiếp | nặng | CON | CON | grep `getUserMedia\|MediaRecorder\|sounddevice` trong src: 0; giao-dien.js:143 `'Thu âm để tạo giọng mới…','','Chưa làm — chưa có phần thu âm'` |
| TG-12 | Bước kiểm tra bản ghi | nặng | MOT_PHAN | MOT_PHAN | hop-thoai.js:594-651 điểm /100, SNR, tỉ lệ giọng, cắt vùng 5-12s, hộp "khó nghe" :648; không có kiểm ≥30s, dò số người nói |
| TG-13 | Bước 0 + khối điều kiện tệp | nặng | MOT_PHAN | MOT_PHAN | hop-thoai.js:574-581 khối "Bản ghi tốt cần" (định dạng, ≥5s, một người, quyền); không có bước 0 hai ô, không nêu giới hạn 200MB |
| TG-14 | Ô tích cam kết quyền | nặng | CON | XONG | hop-thoai.js:686-690 `id="nbDongY"` "Tôi xác nhận mình là chủ giọng nói…"; :734 nút cần tích mới tạo |
| TG-15 | Ô tên không window.prompt, có Quay lại | nặng | XONG | XONG | hop-thoai.js:665 `id="nbTenGiong"`, :668 "đổi lại lúc nào cũng được", :727 `‹ Quay lại` |
| TG-16 | Tiến độ chạy nền | nặng | MOT_PHAN | MOT_PHAN | Có: giao-dien.js:1424 `Đang tạo giọng … · bước ${buocNhanBan(...)}/3` ở thanh trạng thái; hop-thoai.js:697 "Bước x/3", :729 "Đóng, để máy chạy tiếp". Không có "còn khoảng" (grep: 0) |
| TG-17 | Bước "Giọng đã sẵn sàng" | nặng | MOT_PHAN | MOT_PHAN | hop-thoai.js:707-719: độ tương đồng, "Học từ x giây", "Chưa giống lắm?", Nghe thử mẫu, Dùng giọng này ngay; không có sóng âm |
| TG-18 | Bước lỗi có chỗ hiện + Tạo lại | nặng | MOT_PHAN | XONG | hop-thoai.js:568-573 `nb-hong` "Chưa tạo được giọng này… Bản ghi của bạn vẫn còn nguyên", :734 nút "Tạo lại"; `loiMsg` nay được vẽ |
| TG-19 | Toast nhiều dòng dính liền | nặng | CON | XONG | hop-thoai.js:233 `e(d.ten).replace(/\n/g, '<br>')` |
| TG-20 | GIONG nạp lại sau nhân bản | nặng | XONG | XONG | giao-dien.js:6607 `datGiongThat(await api('moi_danh_sach_giong'))`; :6740 `napLaiGiong` |
| TG-21 | Tiêu đề riêng từng toast, ✓/✕ | nhẹ | CON | MOT_PHAN | giao-dien.js:6657 `moBaoGiong(tieuDe,…)` với "Đã xoá giọng …", "Chưa xoá được"; không thấy ký hiệu ✓/✕ trong tiêu đề |
| TG-22 | Nút nghe thử "Đang nghe…" + tooltip | nhẹ | MOT_PHAN | MOT_PHAN | man-giong.js:437 title "Dừng nghe thử"/"Nghe thử một câu bằng giọng này"; :438 nhãn vẫn `Dừng` |
| TG-23 | Ba tooltip mỗi thẻ | nhẹ | MOT_PHAN | XONG | man-giong.js:437 (Nghe thử), :443 (Dùng cho hồ sơ này), :445 "Tuỳ chọn khác cho giọng này" |
| TG-24 | Thanh chân: đếm giọng + giọng đang dùng | nhẹ | CON | XONG | man-giong.js:316 `Đang xem ${…} trên ${tong} giọng`, :322 `Giọng đang dùng cho hồ sơ “…”` |
| TG-25 | Sóng âm mọi thẻ | nhẹ | CON | CON | man-giong.js:474 trống khi `!g.song.length`; thu_vien_giong.py:152 `"song": []` cho giọng dựng sẵn (:170 chỉ giọng riêng có sóng thật) |
| TG-26 | Mục "Đang tải về" + trạng thái tải | nhẹ | CON | CON | man-giong.js:14-19 bốn mục, mục 4 là Đa ngôn ngữ; grep `Đang tải về` trong src: 0 |
| TG-27 | Lọc theo Vùng | nhẹ | CON | XONG | man-giong.js:23 `LOC_VUNG`, :92 `g.vung !== vung`, :201 `<select id="locVungGiong">` |
| TG-28 | Nút "Nhân bản giọng mới" ở thanh công cụ | nhẹ | CON | XONG | man-giong.js:204 `data-nhanbangiong="1"` "Nhân bản giọng mới" trong `giongkho__thanh` |
| TG-29 | Trạng thái rỗng khi lọc | nhẹ | CON | XONG | man-giong.js:110-114 chỉ hiện "Không có giọng nào khớp…" + "Bỏ lọc, xem tất cả giọng" |
| TG-30 | Chú thích đầu tệp nói sai | nhẹ | CON | XONG | man-giong.js:9-10 "Nhân bản, đổi tên, xoá giọng riêng ghi THẬT vào thư mục giong_rieng/…" (câu "CHƯA CÓ nút" đã bỏ) |
| TG-31 | Lưới co giãn, chip/ô tìm cỡ lớn | nhẹ | CON | XONG | man-giong.css:38 `minmax(min(340px, 100%), 1fr)`, :25 chip `height: 44px`, :27 `.giongkho__nut{min-height:44px}` (theo CSS, chưa đo) |
| TG-32 | Hộp "hết lượt nhân bản" | nhẹ | CON | CON | grep `han_muc\|hết lượt nhân bản` trong src/web, src/app: 0 (tinh-huong.js:66 `het_luot` là tình huống mẫu thanh trạng thái, không phải nhân bản) |
| TG-33 | Chú thích đầu tệp trùng TG-30 | nhẹ | CON | XONG | cùng chỗ với TG-30 (man-giong.js:9-10) |
| TG-34 | Thêm mẫu cho giọng đã có | nhẹ | CON | CON | grep `them_mau\|themMau\|Thêm mẫu` trong src: 0 |
| TG-35 | Khung hộp nhân bản: dải bước, tiêu đề đổi | nhẹ | MOT_PHAN | MOT_PHAN | hop-thoai.js:464 tiêu đề đổi theo bước, :471-486 dải 3 bước có nhãn, nút huỷ đổi theo bước (:728-735); nhãn bước ("Chọn thể loại/Thu âm mẫu/Tải tệp & Tạo") chưa đối chiếu với bản thiết kế |
| TG-36 | Kéo thả tệp ở bước chọn tệp | nhẹ | CON | CON | giao-dien.js:2440 `lyDoKhongNhanTha`: chỉ nhận ở màn chính/soát; :2484 drop gọi `moTepTha` (mở văn bản), không vào hộp nhân bản |
| TG-37 | Câu "vài phút… vẫn soạn được" | nhẹ | CON | XONG | hop-thoai.js:699 "Máy sẽ xử lý vài phút, trong lúc đó bạn vẫn soạn văn bản được" |
| TG-38 | Biến CSS `--wave` | nhẹ | CON | XONG | man-giong.css:5-6 `--wave` hai bộ màu, :109 `background: var(--wave)` |

## Xuất file âm thanh (18)

| # | vùng | mức | trước | nay | evidence |
|---|---|---|---|---|---|
| XF-01 | Hàng "Khoảng lặng giữa các đoạn" | nặng | CON | XONG | hop-thoai.js:94 `Khoảng lặng giữa các đoạn`, :95 `<input type="range" id="xNghi">` |
| XF-02 | Ba ô đánh dấu | nặng | CON | MOT_PHAN | Có "Thêm 1 giây im lặng ở đầu tệp" (:100-101) và thẻ cảm xúc (:103-104). Không có ô "đọc số tiền" (grep `Đọc số tiền\|docTien` trong hop-thoai.js, giao-dien.js: 0) |
| XF-03 | Dòng ước tính là số thật | nặng | CON | XONG | hop-thoai.js:25 `chuUocTinhXuat` lấy `d.uocTinh[d.tach]`; giao-dien.js:2629 `uocTinh: (goi && goi.tach)` |
| XF-04 | Menu Xuất khi chưa có chữ | nặng | CON | XONG | giao-dien.js:2599-2603 "Chưa có văn bản — hãy Dán văn bản hoặc Mở tệp trước" qua `moBao(…, 'Chưa xuất được')` |
| XF-05 | Ctrl+E hỏi lyDoKhoa | nặng | CON | XONG | giao-dien.js:5182-5183 `Ctrl+E → yeuCauXuat()`; :2600 `lyDoKhoa(S)` |
| XF-06 | Space/Esc khi hộp xuất mở | nặng | CON | XONG | giao-dien.js:5028 `if (phimTrongHopXuat(e)) return;`; :2727 chặn Space ngoài ô/nút, :2698 Esc đóng hộp |
| XF-07 | Ctrl+E chết khi con trỏ trong văn bản | nặng | XONG | XONG | giao-dien.js:5167 `if (!phimToanCucKhiDangGo(e)) return;`, chú thích :5155-5163 |
| XF-08 | Tên tệp xuất lọc ký tự | nặng | XONG | XONG | xuat_moi.py:318 `ten_an_toan = luu_tep.ten_tep_an_toan(ten)` |
| XF-09 | Băng ước tính cuối thân hộp | nhẹ | CON | XONG | hop-thoai.js:107-111 `.xuat__uoc` (icon + chữ) nằm trong `hop__than`; man-hinh-chinh.css:748 nền `--acc-soft` 14px |
| XF-10 | Chân hộp: thứ tự và cỡ nút | nhẹ | CON | XONG | hop-thoai.js:114-117 `hop__chan--doi`: "Bắt đầu xuất" trước, "Huỷ" sau, cả hai `nut--rong` |
| XF-11 | Ô tên/định dạng cao bằng nhau, đuôi trong ô | nhẹ | CON | XONG | hop-thoai.js:58-60 `.xuat__khung` chứa input + `#xDuoi`; man-hinh-chinh.css:724 `height: 36px` (theo CSS, chưa đo) |
| XF-12 | Phụ đề có chữ "giọng" | nhẹ | CON | XONG | hop-thoai.js:45 `'giọng ' + d.tenGiong`; :52 ghép `[tenTep, N đoạn, giong]` |
| XF-13 | Tiến độ "đoạn" thay vì "mục" | nhẹ | CON | XONG | xuat_moi.py:205 `Đang xử lý đoạn {…}/{max(so_doan)}`; :206 "mục" chỉ còn khi thiếu bản đồ đoạn |
| XF-14 | Tiêu điểm vào ô Tên tệp | nhẹ | CON | XONG | giao-dien.js:2637-2638 `$('#xTen').focus(); select()` lúc mở hộp |
| XF-15 | Nút Mở thư mục ở toast | nhẹ | CON | XONG | giao-dien.js:3733 `api('mo_thu_muc', (S.toast \|\| {}).thuMuc)` (thư mục của chính kết quả xuất) |
| XF-16 | Nhãn bốn trường: bỏ chữ hoa 12px | nhẹ | CON | XONG | hop-thoai.js:57 `class="xuat__nhan"`; man-hinh-chinh.css:720 `font-size: 14px; color: var(--txt2)`, không uppercase (theo CSS) |
| XF-17 | Ba nút tròn "Tách tệp" | nhẹ | CON | XONG | man-hinh-chinh.css:738-742 `.hop--xuat .tron__vong{border-width:1.5px}`, chấm 8px; :737 gợi ý `margin-left:0; 14px` (theo CSS) |
| XF-18 | Hàng "Lưu vào" cao 36px | nhẹ | CON | XONG | man-hinh-chinh.css:734-735 `.hop--xuat .xuat__duong{height:36px}`, `#xChon{height:36px}` (theo CSS, chưa đo) |

## Đếm

| Phần | XONG | MOT_PHAN | CON | KHONG_RO | Tổng |
|---|---|---|---|---|---|
| Soát văn bản | 16 | 4 | 1 | 0 | 21 |
| Thư viện giọng | 20 | 11 | 7 | 0 | 38 |
| Xuất file âm thanh | 17 | 1 | 0 | 0 | 18 |
| Cộng | 53 | 16 | 8 | 0 | 77 |

Tách theo mức:

| Phần / mức | XONG | MOT_PHAN | CON |
|---|---|---|---|
| Soát - nặng (11) | 10 | 1 (SV-05) | 0 |
| Soát - nhẹ (10) | 6 | 3 (SV-15, 17, 20) | 1 (SV-21) |
| Thư viện - nặng (20) | 10 | 8 (TG-02, 05, 08, 10, 12, 13, 16, 17) | 2 (TG-06, 11) |
| Thư viện - nhẹ (18) | 10 | 3 (TG-21, 22, 35) | 5 (TG-25, 26, 32, 34, 36) |
| Xuất - nặng (8) | 7 | 1 (XF-02) | 0 |
| Xuất - nhẹ (10) | 10 | 0 | 0 |

Đi lùi (trước XONG, nay không): không có. Năm hàng XONG cũ (SV-19, TG-15, TG-20, XF-07, XF-08) vẫn còn bằng chứng.

Chưa kiểm: không chạy ứng dụng; "hiện ra gì trên màn" suy từ mã. Chiều cao/cỡ chữ (TG-31, XF-11, 16, 17, 18) chỉ theo CSS. TG-35 chưa đối chiếu nhãn bước với bản thiết kế.
