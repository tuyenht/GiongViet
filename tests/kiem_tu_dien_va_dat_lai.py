# -*- coding: utf-8 -*-
"""Bài canh: từ điển phát âm (kiểm mục, nhập CSV, lấy lại mục đã xoá, nghe thử)
và nút Đặt lại mặc định của màn Cài đặt.

LOAI_BAI = "canh"   -> xanh là tốt.

Gọi hàm THẬT của ApiMoi và tu_dien. Mọi thứ ghi vào thư mục tạm, không phát tiếng.
"""
LOAI_BAI = "canh"
import os as _os, sys as _sys
from pathlib import Path as _Path
_os.environ.setdefault('GIONGVIET_GOC', str(_Path(__file__).resolve().parent.parent))
_sys.path.insert(0, _os.environ['GIONGVIET_GOC'])
import io
import shutil
import sys
import tempfile
from pathlib import Path

sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding="utf-8",
                              line_buffering=True)
TAM = Path(tempfile.mkdtemp(prefix="kiem_tudien_"))
_os.environ["GIONGVIET_DATA"] = str(TAM)

import DocCongDuc as engine                                    # noqa: E402
from src.core import cai_dat, kho_cau_hinh, tu_dien            # noqa: E402
kho_cau_hinh.dat_goc(TAM)
from src.app.cau_noi_moi import ApiMoi                         # noqa: E402

engine.BASE_DIR = TAM
engine.CONFIG_FILE = TAM / "cauhinh.ini"
engine.TUDIEN_FILE = TAM / "tudien.ini"
_lech = []


def ok(dieu, nhan, them=""):
    print(("  ĐẠT  " if dieu else "  LỆCH ") + nhan
          + (f"  →  {them}" if them != "" else ""))
    if not dieu:
        _lech.append(nhan)


class _BoDoc:
    def __init__(self):
        self.index, self.dang_doc, self.so_tam_dung = 0, False, 0

    def dung(self, giu_vi_tri=False):
        pass

    def tam_dung(self):
        self.so_tam_dung += 1

    def dat_playlist(self, pl, cfg):
        self.index = 0

    def cap_nhat_cfg(self, cfg):
        pass


class _CuaSo:
    chon = None

    def create_file_dialog(self, *a, **k):
        return self.chon


class _NgheThu:
    def __init__(self):
        self.da_phat = []

    def phat(self, cfg, ma, cau="", loc=""):
        self.da_phat.append((ma, cau))


class _Thu(ApiMoi):
    def __init__(self):
        self._cfg = engine.load_config()
        self._tuy_chon = {"thu_muc_xuat": "D:/xuat"}
        self._records, self._canh_bao = [], []
        self._noidung = engine.NoiDung()
        self._tudien = engine.load_tudien(engine.TUDIEN_FILE)
        self._loai_tai_lieu = "vanban"
        self._playlist, self._doan, self._doan_cua_mau = [], [], []
        self._trong_so_cache, self._moc_phat = {}, None
        self._nghe_rieng, self._hen_nap_truoc = False, None
        self._bo_doc, self._window = _BoDoc(), _CuaSo()
        self._bo_nghe_thu, self._loc_am = _NgheThu(), ""
        self._bo_mo_hinh = type("M", (), {"san_sang": True})()

    def _day(self, patch):
        pass

    def _nap_truoc_mau_dau(self, vi_tri=None):
        pass


def nap_lai():
    return engine.load_tudien(engine.TUDIEN_FILE)


print("=== A. Chữ làm hỏng bảng thì bị từ chối, có lý do ===")
a = _Thu()
kq = a.moi_sua_tu_dien("them", "AFF", "a ép ép")
ok(kq and not kq.get("loi") and nap_lai().get("AFF") == "a ép ép",
   "mồi: thêm mục thường, còn sau khi nạp lại")
for tu in ("a=b", "giờ: phút", "#hash", ";cham", "[nhom", "hai\ndòng", "/(/", ""):
    truoc = dict(a._tudien)
    kq = a.moi_sua_tu_dien("them", tu, "đọc gì đó")
    ok(kq and kq.get("loi") and a._tudien == truoc, f"từ chối {tu!r}", kq and kq.get("loi"))
    kq = a.them_tu(tu, "đọc gì đó")
    ok(kq and kq.get("loi") and a._tudien == truoc, f"hộp Dạy máy cũng từ chối {tu!r}")
ok(a.moi_sua_tu_dien("them", "ABC", "").get("loi"), "thiếu cách đọc thì nói ra")
for tu in engine.TUDIEN_MAC_DINH:
    if tu_dien.loi_muc(tu, "x"):
        ok(False, f"mục có sẵn bị từ chối oan: {tu}")
# Bằng chứng phép chặn là cần: ghi thẳng một chữ mở đầu bằng ngoặc vuông thì nạp lại ra chữ khác.
tep = TAM / "thu" / "tudien.ini"
tep.parent.mkdir()
engine.luu_tudien(tep, {**engine.TUDIEN_MAC_DINH, "[nhom]": "x", "ZZZ": "dét"})
ok("ZZZ" not in engine.load_tudien(tep), "mồi: không chặn thì mục khác của người dùng mất thật")

print("=== B. Sửa và tìm ===")
kq = a.moi_sua_tu_dien("sua", "AFF", "a-ép-ép", "AFF", "aff")
ok(kq["tim"] == "aff" and [m["tu"] for m in kq["muc"]] == ["AFF"],
   "lưu xong bảng vẫn theo ô tìm", kq["hienThi"])
kq = a.moi_sua_tu_dien("sua", "UBND", "x", "AFF")
ok(kq.get("loi") and a._tudien["UBND"] == "Ủy ban nhân dân" and "AFF" in a._tudien,
   "đổi tên trùng mục khác thì không âm thầm ghi đè", kq.get("loi"))
kq = a.moi_sua_tu_dien("them", "AFF", "áp")
ok(kq.get("docCu") == "a-ép-ép", "thêm chữ đã có: trả cách đọc cũ để báo lại")

print("=== C. Lấy lại mục có sẵn đã xoá ===")
kq = a.moi_sua_tu_dien("xoa", "UBND")
ok([m["tu"] for m in kq["dsDaXoa"]] == ["UBND"] and "UBND" not in nap_lai(),
   "xoá xong thì nằm trong danh sách lấy lại được")
kq = a.moi_khoi_phuc_tu_dien("UBND")
ok(not kq["dsDaXoa"] and nap_lai().get("UBND") == "Ủy ban nhân dân",
   "lấy lại, còn sau khi nạp lại")
ok(a.moi_khoi_phuc_tu_dien("UBND") is None and a.moi_khoi_phuc_tu_dien("la") is None,
   "mục đang có hay mục lạ thì không làm gì")

print("=== D. Nhập CSV ===")


def nhap(ten, du_lieu):
    p = TAM / ten
    p.write_bytes(du_lieu)
    a._window.chon = [str(p)]
    return a.moi_chon_nhap_tu_dien()


BANG = ("Từ,Đọc thành\r\nKXQ,khu công nghiệp\r\nUBND,ủy ban khác\r\nAFF,áp\r\n"
        "a=b,hỏng\r\nKXQ,đọc kiểu khác\r\nba,cột,dư\r\n\"X,Y\",ích i\r\nthiếu,\r\n")
truoc = dict(a._tudien)
for ten, tho in (("u8.csv", BANG.encode("utf-8")), ("bom.csv", BANG.encode("utf-8-sig")),
                 ("u16.csv", BANG.encode("utf-16"))):
    xem = nhap(ten, tho)
    ok(xem.get("dem") == {"moi": 2, "trung": 1, "giong": 1, "loi": 4},
       f"{ten}: đếm đúng từng loại", xem.get("dem") or xem)
ok(a._tudien == truoc, "xem trước KHÔNG ghi gì")
ok(next(m for m in xem["muc"] if m["tu"] == "UBND")["docCu"] == "Ủy ban nhân dân",
   "mục trùng có kèm cách đọc đang dùng")
for ngan in (";", "\t"):
    xem = nhap("khac.csv", f"KXW{ngan}khu chế xuất, Hà Nội\nVNX{ngan}vê en nờ\n".encode())
    ok(xem.get("dem", {}).get("moi") == 2 and "," in xem["muc"][0]["doc"],
       f"ngăn bằng {ngan!r}, dấu phẩy trong cách đọc còn nguyên")
nhap("u8.csv", BANG.encode())
kq = a.moi_nhap_tu_dien(False)
ok((kq["them"], kq["doi"]) == (2, 0) and nap_lai().get("KXQ") == "khu công nghiệp"
   and nap_lai().get("UBND") == "Ủy ban nhân dân", "mặc định chỉ thêm mục mới, không ghi đè")
ok("a=b" not in nap_lai() and nap_lai().get("X,Y") == "ích i",
   "dòng lỗi bị bỏ, dòng có ngoặc kép vào đúng")
kq = a.moi_nhap_tu_dien(True)
ok((kq["them"], kq["doi"]) == (0, 0), "không còn gì chờ thì bấm lại không ghi gì")
nhap("u8.csv", BANG.encode())
kq = a.moi_nhap_tu_dien(True)
ok((kq["them"], kq["doi"]) == (0, 1) and nap_lai().get("UBND") == "ủy ban khác",
   "chọn đổi cả mục trùng thì mới đổi")
for ten, tho in (("cp.csv", b"\xd0\xfd\xc3\x28,x\n"), ("rong.csv", b""),
                 ("mot.csv", "chỉ một cột\n".encode()),
                 ("nhi.csv", b"PK\x03\x04\x00\x00,\x00a\n")):
    xem = nhap(ten, tho)
    ok(xem and xem.get("loi"), f"{ten}: nói lý do thay vì im lặng", xem and xem.get("loi"))
a._window.chon = None
ok(a.moi_chon_nhap_tu_dien() is None, "bấm Huỷ ở hộp chọn tệp")

print("=== E. Nghe thử ===")
kq = a.moi_nghe_cau("ủy ban")
ok(kq and kq.get("ma") == a._cfg.get("vieneu_voice_id")
   and a._bo_nghe_thu.da_phat[-1][1] == "ủy ban",
   "phát được thì trả mã giọng để giao diện biết cái gì đang kêu")
# Trong lúc lượt A còn chờ bộ đọc ngừng, người dùng bấm sang từ B.
goc_tam_dung = a._bo_doc.tam_dung
def _chen():
    a._bo_doc.tam_dung = goc_tam_dung
    a.moi_nghe_cau("từ B")
a._bo_doc.tam_dung = _chen
a.moi_nghe_cau("từ A")
ok(a._bo_nghe_thu.da_phat[-1][1] == "từ B", "bấm sang từ khác thì không nghe nhầm từ cũ",
   a._bo_nghe_thu.da_phat[-1][1])
a._bo_mo_hinh.san_sang = False
n, t = len(a._bo_nghe_thu.da_phat), a._bo_doc.so_tam_dung
kq = a.moi_nghe_cau("ủy ban")
ok(kq and kq.get("loi") and len(a._bo_nghe_thu.da_phat) == n and a._bo_doc.so_tam_dung == t,
   "giọng chưa sẵn sàng thì nói ra và không đụng bộ đọc", kq)

print("=== F. Đặt lại mặc định ở Cài đặt ===")
goc = dict(a._cfg)
ok(a.moi_xem_dat_lai() == [], "đang ở mặc định: không có gì để đặt lại", a.moi_xem_dat_lai())
a.moi_dat_cai_dat("nghi_cau", 1.5)
a.moi_dat_cai_dat("doc_so_bang_chu", not goc["doc_so_bang_chu"])
a._cfg["vieneu_voice_id"] = "GiongRieng"
a._cfg["nghi_nhom"] = 7.0
# Có tệp cấu hình thật trên đĩa thì engine ưu tiên nó; mặc định vẫn phải đúng.
engine.CONFIG_FILE.write_text("[DocVanBan]\nnghi_giua_cau = 1.9\n", encoding="utf-8")
khac = a.moi_xem_dat_lai()
ok([m["khoa"] for m in khac] == ["doc_so_bang_chu", "nghi_cau"],
   "kể đúng các mục đang khác, chỉ của loại tài liệu đang mở", khac)
ok(khac and khac[-1]["cu"] == "1,5 giây" and khac[-1]["moi"] == "0,25 giây",
   "có trị cũ và trị mới để hỏi")
engine.CONFIG_FILE.unlink()
kq = a.moi_dat_lai_cai_dat()
ok(a._cfg["nghi_cau"] == goc["nghi_cau"]
   and a._cfg["doc_so_bang_chu"] == goc["doc_so_bang_chu"], "về đúng mặc định")
ok(a._cfg["vieneu_voice_id"] == "GiongRieng" and a._cfg["nghi_nhom"] == 7.0
   and a._tuy_chon["thu_muc_xuat"] == "D:/xuat",
   "giọng, thư mục, mục của loại khác: giữ nguyên")
ok("nghi_giua_nhom = 7.00" in engine.doc_tep_cau_hinh(engine.CONFIG_FILE), "đã ghi xuống")

print("=== G. Bảng Cài đặt ===")
bang = cai_dat.du_lieu(a._cfg, a._tuy_chon, "vanban", "")
ok([n["ma"] for n in bang["nhom"]] == ["doc", "tep", "may"],
   "không gửi nhóm Chung: giao diện tự vẽ màu nền và cỡ chữ", [n["ma"] for n in bang["nhom"]])
ok(not any(m.get("khoa") == "data_file" for n in bang["nhom"] for m in n["muc"]),
   "không hứa mở sẵn một tệp mà chương trình không mở")

shutil.rmtree(TAM, ignore_errors=True)
print("\n" + ("ĐỎ — %d chỗ lệch" % len(_lech) if _lech else "XANH — khớp hết"))
sys.exit(1 if _lech else 0)
