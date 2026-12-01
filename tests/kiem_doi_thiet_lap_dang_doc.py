# -*- coding: utf-8 -*-
"""Bài canh: đổi thiết lập hay sửa từ điển GIỮA LÚC ĐANG ĐỌC.

LOAI_BAI = "canh"   -> xanh là tốt.

Chạy ApiMoi và BoDoc THẬT (chỉ thay loa và đường đẩy sang giao diện). Lỗi đã
gặp: gạt một công tắc ở Cài đặt lúc đang đọc thì loa im, giao diện nhận
"san_sang" nên lần bấm Nghe kế tiếp đọc lại từ đoạn 1; và sửa một từ trong từ
điển khi đang mở danh sách công đức thì danh sách biến thành văn bản thường.

An toàn: mọi thứ ghi vào thư mục tạm. Không nạp mô hình, không phát tiếng.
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
import threading
from pathlib import Path

sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding="utf-8",
                              line_buffering=True)
TAM = Path(tempfile.mkdtemp(prefix="kiem_doi_dangdoc_"))
_os.environ["GIONGVIET_DATA"] = str(TAM)

import DocCongDuc as engine                                    # noqa: E402
from src.core import kho_cau_hinh                              # noqa: E402
kho_cau_hinh.dat_goc(TAM)
from src.core.bo_doc import BoDoc                              # noqa: E402
from src.app.cau_noi_moi import ApiMoi                         # noqa: E402

engine.BASE_DIR = TAM
engine.CONFIG_FILE = TAM / "cauhinh.ini"
engine.TUDIEN_FILE = TAM / "tudien.ini"
# giai_phong_bo_nho_he_thong chỉ dọn bộ nhớ của tiến trình; không liên quan bài.
engine.giai_phong_bo_nho_he_thong = lambda *a, **k: None

_lech = []


def ok(dieu, nhan, them=""):
    print(("  ĐẠT  " if dieu else "  LỆCH ") + nhan
          + (f"  →  {them}" if them != "" else ""))
    if not dieu:
        _lech.append(nhan)


class _Loa:
    def __init__(self):
        self.cfg = {}

    def stop(self):
        pass

    def clear_cache(self):
        pass

    def prefetch(self, *a):
        pass


class _Thu(ApiMoi):
    def __init__(self):
        self._cfg = engine.load_config()
        self._tuy_chon = {"theme": "light", "zoom": 100, "thu_muc_xuat": ""}
        self._records, self._canh_bao = [], []
        self._noidung = engine.NoiDung()
        self._tudien = engine.load_tudien(engine.TUDIEN_FILE)
        self._loai_tai_lieu = "vanban"
        self._playlist, self._doan, self._doan_cua_mau = [], [], []
        self._trong_so_cache, self._moc_phat = {}, None
        self._nghe_rieng = False
        self._hen_nap_truoc = None
        self.goi = []
        self._bo_doc = BoDoc(self._day)
        self._bo_doc.speaker = _Loa()

    def _day(self, patch):
        patch = dict(patch)
        i = int(patch.get("pos") or 0) - 1
        if 0 <= i < len(self._doan_cua_mau):
            patch["doan"] = self._doan_cua_mau[i]
        self.goi.append(patch)

    def _nap_truoc_mau_dau(self, vi_tri=None):
        pass

    def dang_doc_gia(self, i):
        """Giả vòng đọc đang chạy ở mẩu i: một luồng sống tới khi có cờ dừng."""
        self._bo_doc.index = i
        self._bo_doc._stop.clear()
        self._bo_doc._worker = threading.Thread(
            target=self._bo_doc._stop.wait, args=(20,), daemon=True)
        self._bo_doc._worker.start()
        self.goi.clear()


def van_ban():
    a = _Thu()
    a.moi_dat_doan([{"kieu": "p", "chu": f"Đoạn số {n}. " + "Một câu khá dài để cắt. " * 25}
                    for n in range(1, 7)])
    return a


def cong_duc():
    tep = TAM / "congduc.txt"
    tep.write_text("".join(f"Nguyễn Văn {chr(65 + n)}\t{100 + n}000\n" for n in range(12)),
                   encoding="utf-8")
    a = _Thu()
    a._records = engine.parse_data_file(tep)
    if isinstance(a._records, tuple):
        a._records = a._records[0]
    a._loai_tai_lieu = "congduc"
    a._dung_lai_playlist_moi()
    return a


print("=== 1. Văn bản thường, gạt công tắc lúc đang đọc ===")
a = van_ban()
i = next(k for k, d in enumerate(a._doan_cua_mau) if d == 4) + 1
ok(a._doan_cua_mau[i] == 4 and len(a._playlist) > 8, "mồi: đang ở mẩu thứ hai của đoạn 4")
tu_cu = a._playlist[i]["tu"]
a.dang_doc_gia(i)
ok(a._bo_doc.dang_doc, "mồi: bộ đọc đang chạy")
kq = a.moi_dat_cai_dat("doc_so_bang_chu", not a._cfg["doc_so_bang_chu"])
ok(not a._bo_doc.dang_doc, "không tự phát tiếp")
ok(a._doan_cua_mau[a._bo_doc.index] == 4 and a._playlist[a._bo_doc.index]["tu"] == tu_cu,
   "giữ đúng đoạn và đúng chỗ trong đoạn", a._bo_doc.index)
ok(a.goi and a.goi[-1].get("state") == "tam_dung" and a.goi[-1].get("doan") == 4,
   "gói CUỐI sang giao diện là tam_dung ở đoạn 4", a.goi[-1:])
ok(kq and kq.get("docDaDung") == "tam_dung", "trả lời có nói đã tạm dừng")

print("=== 2. Đổi độ dài mẩu: cách cắt đổi, chỗ đọc vẫn đúng đoạn ===")
a = van_ban()
i = max(k for k, d in enumerate(a._doan_cua_mau) if d == 3)
tu_cu = a._playlist[i]["tu"]
so_cu = len(a._playlist)
a.dang_doc_gia(i)
a._cfg["so_ky_tu"] = 600
a._dung_lai_playlist_moi()
m = a._playlist[a._bo_doc.index]
ok(len(a._playlist) != so_cu, "mồi: số mẩu đổi thật", f"{so_cu} → {len(a._playlist)}")
ok(a._doan_cua_mau[a._bo_doc.index] == 3 and m["tu"] <= tu_cu < m["den"],
   "mẩu mới chứa đúng chữ đang đọc dở")

print("=== 3. Đang nghe riêng một đoạn: về playlist đầy đủ, không hứa đọc tiếp ===")
a = van_ban()
a._playlist, a._doan_cua_mau = a._dung_playlist([2])
a._bo_doc.playlist, a._nghe_rieng = a._playlist, True
a.dang_doc_gia(0)
kq = a.moi_dat_cai_dat("bo_markdown", not a._cfg["bo_markdown"])
ok(a._nghe_rieng is False and set(a._doan_cua_mau) == set(range(1, 7)), "playlist đủ sáu đoạn")
ok(a.goi[-1].get("state") == "san_sang", "giao diện về sẵn sàng", a.goi[-1:])
ok(kq.get("docDaDung") == "dung", "trả lời nói đã dừng")

print("=== 4. Không đọc gì thì không báo gì ===")
a = van_ban()
a.goi.clear()
kq = a.moi_dat_cai_dat("bo_markdown", not a._cfg["bo_markdown"])
ok(not any(g.get("state") == "tam_dung" for g in a.goi), "không đẩy tam_dung")
ok(not kq.get("docDaDung"), "không báo đã dừng")

print("=== 5. Sửa từ điển khi đang mở danh sách công đức ===")
for viec, ds in (("them", ("UBNDX", "ủy ban")), ("sua", ("UBNDX", "ủy ban xã", "UBNDX")),
                 ("xoa", ("UBNDX",))):
    a = cong_duc()
    if viec != "them":
        a._tudien["UBNDX"] = "ủy ban"
    ok(len(a._records) >= 10 and len(a._playlist) >= 10, f"{viec}: mồi danh sách có người",
       len(a._playlist))
    so = len(a._playlist)
    a.dang_doc_gia(7)
    kq = a.moi_sua_tu_dien(viec, *ds)
    ok(kq is not None and not kq.get("loi"), f"{viec}: lưu được")
    ok(a._loai_tai_lieu == "congduc" and len(a._records) >= 10,
       f"{viec}: vẫn là danh sách công đức", a._loai_tai_lieu)
    ok(len(a._playlist) == so and a._bo_doc.index == 7, f"{viec}: giữ chỗ đang đọc",
       a._bo_doc.index)
    ok(a.goi[-1].get("state") == "tam_dung", f"{viec}: giao diện nhận tam_dung")

print("=== 6. Đang nghỉ sau mẩu cuối ===")
a = van_ban()
a.dang_doc_gia(len(a._playlist))
kq = a.moi_dat_cai_dat("bo_markdown", not a._cfg["bo_markdown"])
ok(kq.get("docDaDung") == "tam_dung" and a._bo_doc.index == len(a._playlist) - 1,
   "không hứa đọc tiếp rồi quay về đầu bài", a._bo_doc.index)

print("=== 7. Hai lượt đổi chồng nhau (mỗi lời gọi một luồng) ===")
a = van_ban()
i = max(k for k, d in enumerate(a._doan_cua_mau) if d == 5)
a.dang_doc_gia(i)
goc_dung, da_vao = a._dung_playlist, threading.Event()


def cham(*x, **k):
    # Lượt đầu nằm lại đúng lúc chỗ đọc vừa bị đặt về 0; lượt sau về đích SAU CÙNG.
    if not da_vao.is_set():
        da_vao.set()
        mo.wait(1.5)
    else:
        t1.join(1)
    return goc_dung(*x, **k)


mo = threading.Event()
a._dung_playlist = cham
t1 = threading.Thread(target=a._dung_lai_playlist_moi, daemon=True)
t1.start()
ok(da_vao.wait(5), "mồi: lượt đầu đang dở dang")
t2 = threading.Thread(target=a._dung_lai_playlist_moi, daemon=True)
t2.start()
t2.join(0.5)
mo.set()
t1.join(5)
t2.join(5)
ok(a._doan_cua_mau[a._bo_doc.index] == 5, "chồng lượt vẫn giữ chỗ đang đọc",
   a._doan_cua_mau[a._bo_doc.index])
ok(a.goi[-1].get("state") == "tam_dung", "giao diện vẫn nhận tam_dung cuối cùng")

shutil.rmtree(TAM, ignore_errors=True)
print("\n" + ("ĐỎ — %d chỗ lệch" % len(_lech) if _lech else "XANH — khớp hết"))
sys.exit(1 if _lech else 0)
