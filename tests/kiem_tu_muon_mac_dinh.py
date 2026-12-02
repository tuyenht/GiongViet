# -*- coding: utf-8 -*-
"""Từ mượn tiếng Anh trong từ điển mặc định: cách viết phiên âm có ĐỌC ĐƯỢC không.

Lỗi thật, chủ dự án nghe trên bản .exe ngày 2/12/2026: dòng tiêu đề
"KỊCH BẢN TRI ÂN KHÁCH HÀNG & CHỐT ĐƠN LIVESTREAM" đọc "livestream" chưa chuẩn.
Từ điển mặc định đổi nó thành "lai-xtrim"; tầng phát âm không ghép được "xtr"
nên đánh vần chữ x thành "ếch" — nghe ra "lai ếch trim".

Cả họ cùng gốc: một âm tiết phiên âm mà tầng phát âm không đọc nổi như MỘT âm
tiết thì nó tách ra, đánh vần, hoặc nuốt mất nguyên âm. Bài này cho thư viện
phát âm đọc thật từng âm tiết của mọi mục từ mượn trong từ điển mặc định.

GIỚI HẠN: mục A chỉ bắt được âm tiết bị TÁCH hoặc MẤT NGUYÊN ÂM. Âm tiết đọc
được nhưng ra sai âm ("ciu" đọc thành "xiu") thì nó không thấy — thêm từ mượn
mới thì vẫn phải nghe thử một lần.

Không nạp mô hình giọng, không phát tiếng, không chạm dữ liệu người dùng.

Chạy:  py tests/kiem_tu_muon_mac_dinh.py
"""
LOAI_BAI = "canh"
# --- dat goc du an tu vi tri tep nay ---
import os as _os, sys as _sys
from pathlib import Path as _Path
_os.environ.setdefault('GIONGVIET_GOC', str(_Path(__file__).resolve().parent.parent))
_sys.path.insert(0, _os.environ['GIONGVIET_GOC'])
# --- het shim ---
import io
import re
import sys

sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding="utf-8",
                              line_buffering=True)

import DocCongDuc as engine                                     # noqa: E402

_lech = []


def ok(dieu, nhan, them=""):
    print(("  ĐẠT  " if dieu else "  LỆCH ") + nhan
          + (f"  →  {them}" if them != "" else ""))
    if not dieu:
        _lech.append(nhan)


try:
    import sea_g2p
    from sea_g2p import Normalizer
    chuan = Normalizer("vi")
    g2p = sea_g2p.G2P()
except Exception as e:                                          # noqa: BLE001
    print(f"Không nạp được thư viện phát âm ({e}) — bài này không đo được gì.")
    print("ĐỎ — 1 chỗ lệch")
    sys.exit(1)

# Ký hiệu nguyên âm trong chuỗi âm vị thư viện trả về.
NGUYEN_AM = set("aeiouəɛɔɪʊɯɤæɑɐyøœ")


def am_vi(chu):
    return g2p.convert(chuan.normalize(chu)).strip()


print("--- A. Mỗi âm tiết phiên âm phải đọc ra đúng MỘT tiếng, có nguyên âm ---")
tu_muon = {k: v for k, v in engine.TUDIEN_MAC_DINH.items() if k.startswith("/")}
ok(len(tu_muon) >= 15, "tìm thấy các mục từ mượn trong từ điển mặc định", len(tu_muon))
for khoa, doc in tu_muon.items():
    hong = []
    for tieng in re.split(r"[-\s]+", doc):
        if not tieng:
            continue
        av = am_vi(tieng)
        if " " in av or not (set(av) & NGUYEN_AM):
            hong.append(f"«{tieng}» → {av!r}")
    ok(not hong, f"{khoa}  =  {doc}", "; ".join(hong))

print("\n--- B. Câu đã nghe sai trên bản .exe ---")
CFG = {"doc_so_bang_chu": False, "bo_markdown": True}
td = dict(engine.TUDIEN_MAC_DINH)
for chu in ("KỊCH BẢN TRI ÂN KHÁCH HÀNG & CHỐT ĐƠN LIVESTREAM",
            "buổi livestream tối nay", "Buổi Live Stream bán hàng", "xem live-stream",
            "các buổi livestreams", "đang livestreaming"):
    kq = engine.chuan_hoa_van_ban(chu, td, CFG)
    nghe = chuan.normalize(kq)
    ok("lai trim" in nghe and "xtrim" not in nghe, f"{chu!r} nghe ra «lai trim»", nghe)
    ok("ɛks" not in g2p.convert(nghe), "…và không có tiếng đánh vần chữ x", g2p.convert(nghe))

print("\n--- C. Mấy từ cùng họ vừa sửa ---")
# (ChatGPT không nằm ở đây: một tầng trước đã đọc "GPT" thành "gờ pê tê" — cách
#  đọc ấy nghe được, và mục từ điển của nó đã được mục A soi từng âm tiết.)
for chu, muon in (("cụm Kubernetes", "kiu bơ nét tịt"),
                  ("vào trang web của chùa", "trang web")):
    nghe = chuan.normalize(engine.chuan_hoa_van_ban(chu, td, CFG))
    ok(muon in nghe, f"{chu!r} nghe ra «{muon}»", nghe)

print()
if _lech:
    print(f"ĐỎ — {len(_lech)} chỗ lệch")
    sys.exit(1)
print("XANH — khớp hết")
