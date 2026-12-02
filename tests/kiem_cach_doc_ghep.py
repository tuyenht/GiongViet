# -*- coding: utf-8 -*-
"""BÀI CANH (xanh = tốt): «Cách đọc» từng cột và đường nạp bảng tính.

Ô chọn «Cách đọc» ở màn Văn bản ghép từng chỉ GHI giá trị chứ không nơi nào đọc:
đổi sang "Số tiền" hay "Từng chữ số" thì máy vẫn đọc y như cũ. Bài này gọi thẳng
hàm cầu mà giao diện gọi.

Chạy trên thư mục tạm, không mạng, không mở cửa sổ, không phát tiếng.
Chạy:  py tests/kiem_cach_doc_ghep.py
"""
import datetime
import io
import shutil
import sys
import tempfile
from pathlib import Path

_GOC = str(Path(__file__).resolve().parent.parent)
sys.path.insert(0, _GOC)
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding="utf-8")

import openpyxl                                                     # noqa: E402

from giaodien_moi import cach_doc, cau_noi_moi                       # noqa: E402

loi = 0


def ok(dk, nhan, them=""):
    global loi
    print(f"  {'ĐẠT ' if dk else 'LỆCH'} {nhan}{'  →  ' + str(them) if them != '' else ''}")
    if not dk:
        loi += 1


class GiaCuaSo:
    def __init__(self, tra=None):
        self.tra, self.dem = tra, 0

    def create_file_dialog(self, *a, **k):
        self.dem += 1
        return self.tra


# Không dựng ApiMoi thật (nó nạp mô hình): hai phương thức này chỉ cần _window.
api = cau_noi_moi.ApiMoi.__new__(cau_noi_moi.ApiMoi)
api._window = GiaCuaSo()


def doc(cach, gt):
    return api.moi_doc_o_ghep([[cach, gt]])[0]


print("--- A. Mỗi «Cách đọc» đổi ô thành lời khác nhau ---")
for cach, gt, mong in [
    ("Số tiền", "2.500.000", "hai triệu năm trăm nghìn đồng"),
    ("Số tiền", "500000.0", "năm trăm nghìn đồng"),
    ("Số tiền", "2.500.000,00 đ", "hai triệu năm trăm nghìn đồng"),
    ("Số tiền", "1,5 triệu", "một triệu năm trăm nghìn đồng"),
    ("Số điện thoại", "2500", "hai năm không không"),
    ("Số điện thoại", "0912.345.678", "không chín một hai, ba bốn năm, sáu bảy tám"),
    ("Số đếm", "1.234", "một nghìn hai trăm ba mươi bốn"),
    ("Thập phân", "8,75", "tám phẩy bảy năm"),
    ("Thập phân", "8,50", "tám phẩy năm"),
    ("Ngày tháng", "15/08/2026", "ngày 15 tháng 8 năm 2026"),
    ("Ngày tháng", "2026-08-15 00:00:00", "ngày 15 tháng 8 năm 2026"),
    ("Ngày tháng", "8/2026", "tháng 8 năm 2026"),
    ("Tên riêng", "NGUYỄN VĂN AN", "Nguyễn Văn An"),
    ("Tên riêng", "Ô/b Tư", "ông bà Tư"),
    ("Đọc thường", "2.500.000", "2.500.000"),
]:
    ra = doc(cach, gt)["noi"]
    ok(ra == mong, f"{cach}: {gt}", ra)

print("\n--- B. Không chắc thì đọc nguyên văn, không bịa số ---")
for cach, gt in [("Số tiền", "2 chỉ vàng"), ("Số tiền", "20 thùng mì"),
                 ("Số tiền", "-500.000"), ("Số tiền", "200 USD"),
                 ("Số tiền", "1000000000000"), ("Số tiền", "2.000.000 triệu"),
                 ("Số tiền", "500000.5"), ("Ngày tháng", "31/02/2026"),
                 ("Ngày tháng", "Thứ hai"), ("Số đếm", "A12"),
                 ("Cách lạ", "x"), ("Số tiền", "²")]:
    ra = doc(cach, gt)["noi"]
    ok(ra == gt, f"{cach}: {gt}", ra)
ok(doc("Số tiền", "")["noi"] == "", "ô rỗng vẫn rỗng")
ok(doc("Số tiền", None)["noi"] == "", "ô None không thành chữ 'None'")
ok(doc("Đọc thường", 0)["noi"] == "0", "số 0 không biến mất")
ra = doc("Số tiền", "2.500.000")
ok(ra["so"] == 2500000 and ra["ngay"] == "", "kèm trị số để cộng dồn", ra["so"])
ok(doc("Đọc thường", "5/8/26")["ngay"] == "2026-08-05", "kèm ngày để lọc khoảng")
ok(api.moi_doc_o_ghep(None) == [], "không gửi gì thì trả rỗng")

print("\n--- C. Đoán cột theo NGUYÊN TỪ ---")
cot = cach_doc.doan_cot(["Học lực", "Họ tên", "SĐT", "Điểm", "Tên mẹ", "", "Chủ hộ"])
ok(cot[0]["varName"] == "", "'Học lực' không bị nhận là cột họ tên")
ok(cot[1]["varName"] == "{ten}", "'Họ tên' là cột tên")
ok(cot[2]["read"] == "Số điện thoại", "'SĐT' đọc từng chữ số")
ok(cot[3]["read"] == "Thập phân", "'Điểm' đọc thập phân")
ok(cot[4]["varName"] == "{tenme}", "cột tên thứ hai có biến riêng", cot[4]["varName"])
ok(cot[5]["head"] == "Cột F", "tiêu đề rỗng vẫn có tên")
bien = [c["varName"] for c in cach_doc.doan_cot(["Tên", "Họ", "Họ", "Họ"])]
ok(len(set(bien)) == 4, "không biến nào cấp cho hai cột", bien)
ok(cach_doc.chu_cot(25) == "Z" and cach_doc.chu_cot(26) == "AA"
   and cach_doc.chu_cot(52) == "BA", "tên cột sau Z đúng như bảng tính")

print("\n--- D. Nạp tệp thật trên đĩa ---")
T = Path(tempfile.mkdtemp(prefix="gv-cach-doc-"))
try:
    wb = openpyxl.Workbook()
    ws = wb.active
    ws.title = "Tháng 8"
    ws.append(["Họ tên", "Số tiền", "Ngày nộp"])
    ws.append(["Nguyễn Văn An", 500000.0, datetime.datetime(2026, 8, 15)])
    wb.save(T / "a.xlsx")
    kq = api.moi_tai_bang_tinh(str(T / "a.xlsx"), 2, "", "Dòng 1")
    r = kq["rows"][0]
    ok(r["B"] == "500000", "số thực của Excel không dính đuôi .0", r["B"])
    ok(r["C"] == "15/08/2026", "ngày của Excel ra dạng Việt Nam", r["C"])

    kq = api.moi_tai_bang_tinh(str(T / "khong-co.xlsx"), 2, "", "Dòng 1")
    ok(bool(kq and kq.get("loi")) and "rows" not in kq,
       "tệp đã mất thì báo lỗi, KHÔNG lấy tệp mẫu thế vào")

    api._window = GiaCuaSo((str(T / "a.xlsx"),))
    kq = api.moi_tai_bang_tinh("", 2, "", "Dòng 1")
    ok(api._window.dem == 1 and kq.get("thanhCong"),
       "bấm “Chọn tệp…” thì mở hộp chọn tệp thật")
    api._window = GiaCuaSo(None)
    ok(api.moi_tai_bang_tinh("", 2, "", "Dòng 1") is None, "huỷ hộp chọn thì thôi")

    (T / "cu.csv").write_bytes("Ho ten;Ghi chu\r\nLan;gói quà".encode("cp1252"))
    kq = api.moi_tai_bang_tinh(str(T / "cu.csv"), 2, "", "Dòng 1")
    ok(kq["rows"][0]["B"] == "gói quà", "CSV không phải UTF-8 không rơi dấu", kq["rows"])
    (T / "bom.csv").write_bytes("Họ tên,Số tiền\nLan,5".encode("utf-8-sig"))
    kq = api.moi_tai_bang_tinh(str(T / "bom.csv"), 2, "", "Dòng 1")
    ok(kq["cols"][0]["head"] == "Họ tên", "CSV của Excel không dính ký tự BOM")
    (T / "u16.csv").write_bytes("Họ tên,Số tiền\nLan,5".encode("utf-16"))
    kq = api.moi_tai_bang_tinh(str(T / "u16.csv"), 2, "", "Dòng 1")
    ok(kq["cols"][0]["head"] == "Họ tên", "CSV UTF-16 đọc được")
finally:
    shutil.rmtree(T, ignore_errors=True)

print("\n--- E. Nạp Google Sheet (mạng giả) ---")


class GiaTra(io.BytesIO):
    def __enter__(self):
        return self

    def __exit__(self, *a):
        return False


goc_mo, da_goi = cau_noi_moi.urllib.request.urlopen, []
LINK = "https://docs.google.com/spreadsheets/d/abc123/edit"
try:
    def mo_dang_nhap(req, timeout=0):
        return GiaTra("<!doctype html><html>Đăng nhập, Google</html>".encode())
    cau_noi_moi.urllib.request.urlopen = mo_dang_nhap
    kq = api.moi_tai_bang_tinh(LINK, 0, "", "Dòng 1")
    ok(bool(kq.get("loi")), "bảng riêng tư: báo lỗi chứ không đọc trang đăng nhập")

    def mo_ten(req, timeout=0):
        da_goi.append(req.full_url)
        if "htmlview" in req.full_url:
            raise OSError("không có danh sách bảng")
        return GiaTra("Họ tên\nLan".encode())
    cau_noi_moi.urllib.request.urlopen = mo_ten
    api.moi_tai_bang_tinh(LINK, 0, "Tháng 9", "Dòng 1")
    ok(len(da_goi) == 2 and "gviz" in da_goi[1],
       "không rõ danh sách bảng thì gọi đúng bảng theo TÊN")

    def mo_thieu(req, timeout=0):
        if "htmlview" in req.full_url:
            return GiaTra(b'items.push({name: "Mot", pageUrl: "x?gid=0"')
        return GiaTra("Họ tên\nLan".encode())
    cau_noi_moi.urllib.request.urlopen = mo_thieu
    kq = api.moi_tai_bang_tinh(LINK, 0, "Khong co bang nay", "Dòng 1")
    ok(kq["currentSheet"] == "Mot", "bảng đã mất thì báo đúng tên bảng đang đọc",
       kq["currentSheet"])
finally:
    cau_noi_moi.urllib.request.urlopen = goc_mo

print()
print("--- Đơn vị viết DÍNH LIỀN ký hiệu tiền không được làm rơi đơn vị ---")
for chu, muon in (("500kđ", 500_000), ("5trđ", 5_000_000), ("1 triệuđ", 1_000_000),
                  ("1,5 triệuđ", 1_500_000), ("300 nghìnđồng", 300_000),
                  ("20kVND", 20_000), ("500k đ", 500_000), ("500.000đ", 500_000),
                  ("2 triệu đồng", 2_000_000), ("500", 500)):
    ok(cach_doc.tri_so_tien(chu) == muon, f"{chu!r} là {muon:,} đồng".replace(",", "."),
       cach_doc.tri_so_tien(chu))
ok("năm trăm nghìn" in cach_doc.doc_o("500kđ", "Số tiền"),
   "lời đọc của '500kđ' là năm trăm nghìn đồng", cach_doc.doc_o("500kđ", "Số tiền"))
ok(cach_doc.tri_so_tien("2.000.000 triệu") is None,
   "số đã đủ ba nhóm mà còn thêm 'triệu' vẫn để nguyên văn cho người soát")

print()
print("--- Ô công thức của Excel mang sai số dấu phẩy động ---")
ok(cach_doc.o_excel(0.1 * 3 * 1e6) == "300000", "0.1*3*1e6 hiện là 300000",
   cach_doc.o_excel(0.1 * 3 * 1e6))
ok(cach_doc.o_excel(1234.5) == "1234.5" and cach_doc.o_excel(500000.0) == "500000"
   and cach_doc.o_excel(-2.50) == "-2.5", "số lẻ thật và số nguyên giữ đúng")

print(f"\n{'XANH — cách đọc chạy thật' if not loi else f'ĐỎ — {loi} chỗ lệch'}")
sys.exit(1 if loi else 0)
