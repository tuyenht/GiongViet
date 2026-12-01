# Kết quả: màn Cài đặt và Từ điển phát âm

Nhánh `claude/sua-cai-dat-tu-dien-b2f414`, gốc 4498bd9. Chạy từ **nguồn**; **chưa** build, **chưa** chạy `.exe`, **chưa** nghe loa thật.

Bài kiểm: **P1** `tests/kiem_doi_thiet_lap_dang_doc.py`, **P2** `tests/kiem_tu_dien_va_dat_lai.py`, **J** mục cuối `tests/kiem-giao-dien.mjs`.
Commit: **a** c95677c (Python), **b** 9d5bb5a (giao diện), **c** d192495, 7f91fdb và commit `fix: hai lượt đổi chồng nhau…`. "Cần nhìn" là việc còn phải xem trên cửa sổ thật.

## Cài đặt

| Mã | Trạng thái mới | Làm gì / lý do | Commit | Bài kiểm | Cần nhìn |
|---|---|---|---|---|---|
| CD-01 | xong | Bỏ nhóm Chung thứ hai bên Python | a | J | không |
| CD-02 | xong | Bảng chỉ còn phím có thật; nối thêm Ctrl+0. Bỏ F5 và Ctrl+←/→ khỏi bảng vì không có bộ nghe | a, b | J (Ctrl+0); còn lại đọc mã | bấm Ctrl+0 |
| CD-03 | xong | Bỏ dòng "Tệp danh sách" | a | J | không |
| CD-04, 05, 08, 10, 20 | xong từ trước | Không đụng (thêm mục lục vào danh sách khung nhớ chỗ cuộn) | b | J | không |
| CD-06 | xong | Đổi thiết lập lúc đang đọc: tạm dừng đúng chỗ, báo rõ, bấm Nghe đọc tiếp; danh sách công đức không bị biến thành văn bản | a, b | P1, J | nghe thật, đổi công tắc giữa chừng |
| CD-07 | xong | Chân màn: "Thay đổi được lưu ngay", Đặt lại mặc định (hộp hỏi kê từng mục cũ → mới), Đóng | a, b | P2, J | hộp hỏi khi có nhiều mục |
| CD-09 | xong | Mục lục trái, bấm là cuộn tới nhóm thật (200px) | b | J | không |
| CD-11 | bỏ qua | "Theo hệ thống" là tính năng mới, đụng đường lưu giao diện chung | | | |
| CD-12 | xong | Công tắc gạt 44×22, có chữ Bật/Tắt, vùng bấm 44px | b, c | J | không |
| CD-13 | bỏ qua | Sáu nút bấm một chạm dễ hơn hộp chọn px với người lớn tuổi | | | |
| CD-14 | xong | Một biên 80–200% cho cả nút lẫn phím | b | J | không |
| CD-15, 17, 18, 19 | bỏ qua | GPU, RAM, giấy phép, khay, kênh cập nhật, định dạng mặc định: không có chức năng thật phía sau | | | |
| CD-16 | một phần | Giữ dung lượng và Dọn bộ nhớ đệm (nút cao 44px); phần còn lại không có thật | c | | |
| CD-21 | bỏ qua | Chỉ là hình dạng khung, không đổi cách dùng | | | |

## Từ điển phát âm

| Mã | Trạng thái mới | Làm gì / lý do | Commit | Bài kiểm | Cần nhìn |
|---|---|---|---|---|---|
| TD-01, 08, 16, 20 | xong từ trước | TD-16 thêm: bỏ câu trả lời tìm kiếm về muộn | b | J | không |
| TD-02 | bỏ qua | Cột Phạm vi: tệp từ điển không có chỗ chứa, engine áp chung | | | |
| TD-03 | xong | Nghe thử dừng khi bấm lại / Huỷ / Lưu / đóng màn, kể cả khi máy trả lời muộn | a, b | P2, J | **nghe thật** |
| TD-04 | xong | Giọng chưa nạp xong thì nói ra | a, b | P2, J | lúc vừa mở chương trình |
| TD-05 | xong | Nút ở màn Soát mở thẳng ô thêm từ, điền sẵn chữ bôi đen nếu ngắn | b | J | bôi đen rồi bấm |
| TD-06 | một phần | Câu nhắc: máy đọc cả phần trong ngoặc. Không dựng bộ hiểu ngoặc (thuộc engine) | b | đọc mã | không |
| TD-07 | xong | Lưu / xoá giữ bộ lọc; mục bị lọc che thì báo | a, b | P2, J | không |
| TD-09 | xong | Nhập CSV hai cột, xem trước, mặc định không ghi đè | a, b | P2, J | hộp chọn tệp thật |
| TD-10 | xong | Nghe thử / Sửa / Xoá từng dòng, bằng chữ thay vì biểu tượng 28px | b | J | không |
| TD-11 | xong | Thanh chân bảng | b | đọc mã + xem trình duyệt | không |
| TD-12 | bỏ qua | Không ai đếm số lần dùng | | | |
| TD-13, 14, 15, 19 | xong | Bỏ chữ "anh"; chân bảng; viền nhấn chỉ ở ô đang gõ; nền hàng khi rê chuột | b, c | xem trình duyệt | không |
| TD-17 | xong, khác mẫu | Mũi tên lùi + nút Xong như các màn khác | | đọc mã | không |
| TD-18 | xong | Danh sách "Mục có sẵn đã xoá" kèm Khôi phục | a, b | P2, J | không |

Ngoài bảng, đã sửa: xoá mục dùng hộp hỏi của chương trình (nói rõ lấy lại được hay không); **mất dữ liệu**: chữ có dấu `=`, `:` hoặc mở đầu `#`, `;`, `[` làm hỏng tệp từ điển, nay bị chặn kèm lời giải thích; xoá một dòng không còn vứt mục đang gõ dở.

## Kiểm chứng

- 31 phép đặt ngược lỗi (23 giao diện, 8 Python): phép nào cũng làm bài kiểm đỏ.
- Cổng `--cong` báo **đóng** vì ba bài `kiem_am_thanh_loc`, `kiem_audit_toan_dien`, `kiem_toan_giong_rieng`: worktree không có `bin/`, `data/`; chạy ở gốc 4498bd9 cũng không có hai thư mục ấy thì đỏ y hệt. Ngoài ba bài đó không có bài đỏ ngoài dự kiến. Cần chạy lại cổng ở kho chính sau khi ghép.
- Một lượt soát độc lập (Opus) tìm ra 8 chỗ, không chỗ nào nặng; sửa cả 8. Trong đó 7 chỗ có bài kiểm; câu báo sau khi gửi lại cả bài ở hộp "Dạy máy phát âm" chỉ đọc mã. Còn lại: khoá xếp hàng chỉ che các lượt dựng lại, chưa che mở tệp khác đúng lúc ấy.
- Nhìn bằng trình duyệt, dữ liệu mẫu, chưa phải cửa sổ thật: 400, 768, 1280px; nền sáng và tối. Không cuộn ngang, mọi nút đạt 44px, không lỗi console. Đã bắt và sửa một chỗ trùng tên kiểu `.congtac` với màn khác.
- Theo chuẩn giao diện: cỡ chữ, vùng bấm, nhãn chữ, hỏi trước khi xoá, trạng thái lỗi: đạt. Phím cách trên công tắc: đạt (bài kiểm). Đi trọn bằng bàn phím, đọc màn hình, phóng 200%, tốc độ, tương phản đo bằng công cụ: **chưa kiểm**. Di động: không áp dụng (cửa sổ tối thiểu 1024×680).

## Đụng vào vùng của phiên khác (mẩu nhỏ)

- Bộ nghe phím: phím cách ở công tắc gạt không còn bị cướp thành Nghe; thêm `'0'` vào `PHIM_DAU_TOAN_CUC` và một dòng Ctrl+0.
- `KHUNG_CUON`: thêm `.caidat__mucluc`.
- `man-soat.js`: thêm thuộc tính `data-tudienthem` trên nút sẵn có.

## Thấy mà KHÔNG sửa (ngoài phạm vi)

1. **Nặng, `DocCongDuc.py`, cần chủ dự án duyệt.** Đo trên thư mục tạm, từ nguồn. `doc_cau_hinh()` chỉ đọc kho khi tệp `cauhinh.ini` còn trên đĩa, mà lúc khởi động tệp ấy đã bị dời vào kho: **mọi thiết lập "Cách đọc" về mặc định sau mỗi lần mở lại**. Thêm nữa, `save_config` ghi mục `[GiongDoc]` còn `doc_cau_hinh` đọc `[Giọng Việt]`, nên mã giọng và phong cách không đọc lại được. Gợi ý: bỏ điều kiện tệp phải tồn tại; đọc `[GiongDoc]` trước rồi lùi về tên kia. Hệ quả: màn Cài đặt chạy đúng trong phiên nhưng không nhớ qua lần mở sau cho tới khi sửa chỗ này.
2. `moi_nghe_toan_bo` gọi `moi_dat_doan(self._doan)` khi đang nghe riêng một đoạn: danh sách công đức thành văn bản thường. Thuộc màn chính.
3. Xoá giọng ở Thư viện giọng còn dùng `window.confirm`. Thuộc phiên khác.
4. Trang không có thẻ `viewport`; vô hại với cửa sổ máy bàn.
