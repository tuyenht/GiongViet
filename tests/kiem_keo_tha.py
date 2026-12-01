# -*- coding: utf-8 -*-
"""Kéo thả tệp: ApiMoi lấy đúng đường dẫn trong kho của pywebview.

Gọi HÀM THẬT trên kho THẬT của pywebview, tệp nằm trong thư mục tạm. Không mở
cửa sổ, không nạp mô hình.
"""
import os as _os, sys as _sys
from pathlib import Path as _Path
_os.environ.setdefault('GIONGVIET_GOC', str(_Path(__file__).resolve().parent.parent))
_sys.path.insert(0, _os.environ['GIONGVIET_GOC'])
import io
import sys
import tempfile
from pathlib import Path

sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding="utf-8")

from webview.dom import _dnd_state
from giaodien_moi import cau_noi_moi

# Lỗi thử nghiệm không được ghi vào nhật ký thật của người dùng.
cau_noi_moi.nhat_ky.ghi_loi = lambda *a, **k: None

loi = 0


def ok(dk, nhan, them=""):
    global loi
    print(f"  {'ĐẠT ' if dk else 'LỆCH'} {nhan}{'  ->  ' + str(them) if them else ''}")
    loi += 0 if dk else 1


# Hai hàm này không đụng trạng thái nào của Api nên không cần dựng cả máy đọc.
api = object.__new__(cau_noi_moi.ApiMoi)

_dnd_state["num_listeners"] = 0
_dnd_state["paths"].clear()
ok(api.moi_bat_keo_tha().get("ok") and _dnd_state["num_listeners"] >= 1,
   "bật được đường hứng: pywebview không bỏ qua tệp thả nữa")
api.moi_bat_keo_tha()
ok(_dnd_state["num_listeners"] == 1, "gọi nhiều lần không đội số lên")

with tempfile.TemporaryDirectory() as tam:
    cu, moi = Path(tam, "cu"), Path(tam, "moi")
    cu.mkdir(), moi.mkdir()
    (cu / "bài.txt").write_text("CHỮ CŨ", encoding="utf-8")
    (moi / "bài.txt").write_text("CHỮ MỚI", encoding="utf-8")
    _dnd_state["paths"] += [("bài.txt", str(cu / "bài.txt")),
                            ("bài.txt", str(moi / "bài.txt"))]
    kq = api.moi_mo_tep_tha("bài.txt")
    ok([d["chu"] for d in kq.get("doan", [])] == ["CHỮ MỚI"],
       "lượt thả mới thắng mục sót của lượt trước", kq)
    ok(not _dnd_state["paths"], "dùng xong thì gỡ khỏi kho")
    ok("loi" in api.moi_mo_tep_tha("bài.txt"), "không có trong kho thì không mở gì")
    ok("loi" in api.moi_mo_tep_tha(str(moi / "bài.txt")),
       "giao diện gửi thẳng đường dẫn cũng không mở được")

    for ten in ("a.rtf", "b.xls", "c.exe", "khongduoi"):
        (moi / ten).write_text("x", encoding="utf-8")
        _dnd_state["paths"].append((ten, str(moi / ten)))
        ok("Chưa đọc được loại tệp" in api.moi_mo_tep_tha(ten).get("loi", ""),
           f"từ chối {ten}")
    (moi / "hong.docx").write_text("không phải zip", encoding="utf-8")
    _dnd_state["paths"].append(("hong.docx", str(moi / "hong.docx")))
    ok("loi" in api.moi_mo_tep_tha("hong.docx"), "tệp .docx hỏng báo lỗi chứ không nổ")
    _dnd_state["paths"].append(("moi", str(moi)))
    ok("thư mục" in api.moi_mo_tep_tha("moi").get("loi", ""), "thả thư mục thì nói rõ")

print("XANH" if not loi else f"ĐỎ — {loi} chỗ lệch")
sys.exit(1 if loi else 0)
