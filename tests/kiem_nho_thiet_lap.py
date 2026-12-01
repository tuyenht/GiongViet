# -*- coding: utf-8 -*-
"""Thiết lập đã lưu có ĐỌC LẠI ĐƯỢC ở lần mở sau không.

Rủi ro thật: người dùng vào Cài đặt chỉnh "Đọc số thành chữ", khoảng nghỉ, chọn
giọng… chương trình ghi xuống kho. Mở lại thì mọi thứ về mặc định — với người
lớn tuổi đó là "máy không nghe lời".

Hai đường hỏng được, bài này canh cả hai:
  A. Thiết lập nằm trong kho giongviet.db, còn tệp cauhinh.ini rời thì KHÔNG
     còn trên đĩa (GiongViet.py dời nó đi lúc khởi động). Đường đọc mà đòi
     tệp rời phải tồn tại thì không bao giờ ngó tới kho.
  B. Tên mục. save_config ghi mục [GiongDoc]; đường đọc phải đọc đúng mục ấy.
     CLAUDE.md đã dặn: đổi tên mục này là mất cấu hình người dùng.

AN TOÀN: kho và BASE_DIR được kéo về tempfile.mkdtemp trước khi gọi bất cứ hàm
ghi nào. Không nạp mô hình, không phát tiếng, không chạm dữ liệu thật.

Chạy:  py tests/kiem_nho_thiet_lap.py
"""
LOAI_BAI = "canh"
# --- dat goc du an tu vi tri tep nay ---
import os as _os, sys as _sys
from pathlib import Path as _Path
_os.environ.setdefault('GIONGVIET_GOC', str(_Path(__file__).resolve().parent.parent))
_sys.path.insert(0, _os.environ['GIONGVIET_GOC'])
# --- het shim ---
import io
import shutil
import sys
import tempfile
from pathlib import Path

sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding="utf-8",
                              line_buffering=True)

TAM = Path(tempfile.mkdtemp(prefix="kiem_nho_thietlap_"))
_os.environ["GIONGVIET_DATA"] = str(TAM)

import DocCongDuc as engine                                     # noqa: E402
import kho_cau_hinh                                             # noqa: E402

KHO_THAT = kho_cau_hinh.goc()
engine.BASE_DIR = TAM
engine.CONFIG_FILE = TAM / "cauhinh.ini"
kho_cau_hinh.dat_goc(TAM)

_lech = []


def ok(dieu, nhan, them=""):
    print(("  ĐẠT  " if dieu else "  LỆCH ") + nhan
          + (f"  →  {them}" if them != "" else ""))
    if not dieu:
        _lech.append(nhan)


try:
    print("--- 0. Bài có đứng trên thư mục tạm không ---")
    ok(kho_cau_hinh.goc() == TAM and KHO_THAT != TAM,
       "kho đã kéo về thư mục tạm, không phải kho thật", str(TAM))

    print("\n--- A. Ghi xuống kho, không còn tệp rời, rồi đọc lại ---")
    mac_dinh = engine.load_config()
    cfg = dict(mac_dinh)
    # Mỗi giá trị đều KHÁC mặc định, để "đọc ra mặc định" không thể đỗ oan.
    cfg["nghi_nguoi"] = mac_dinh["nghi_nguoi"] + 0.7
    cfg["nghi_nhom"] = mac_dinh["nghi_nhom"] + 1.1
    cfg["so_nguoi_nhom"] = mac_dinh["so_nguoi_nhom"] + 7
    cfg["nghi_doan"] = mac_dinh["nghi_doan"] + 0.4
    cfg["nhan_manh_tien"] = not mac_dinh["nhan_manh_tien"]
    cfg["nghi_cau"] = mac_dinh["nghi_cau"] + 0.3
    cfg["nghi_doan_vb"] = mac_dinh["nghi_doan_vb"] + 0.5
    cfg["so_ky_tu"] = mac_dinh["so_ky_tu"] + 40
    cfg["doc_so_bang_chu"] = not mac_dinh["doc_so_bang_chu"]
    cfg["bo_markdown"] = not mac_dinh["bo_markdown"]
    engine.save_config(cfg)

    ok(not engine.CONFIG_FILE.exists(),
       "thiết lập nằm trong kho, không có tệp cauhinh.ini rời trên đĩa "
       "(đúng tình trạng của bản đang chạy)")
    ok(kho_cau_hinh.doc("cauhinh.ini") is not None, "kho có bản ghi cauhinh.ini")

    sau = engine.load_config()
    for khoa in ("nghi_nguoi", "nghi_nhom", "so_nguoi_nhom", "nghi_doan",
                 "nhan_manh_tien", "nghi_cau", "nghi_doan_vb", "so_ky_tu",
                 "doc_so_bang_chu", "bo_markdown"):
        muon, co = cfg[khoa], sau[khoa]
        khop = abs(muon - co) < 0.006 if isinstance(muon, float) else muon == co
        ok(khop, f"{khoa} đọc lại đúng giá trị đã lưu", f"lưu {muon!r} · đọc {co!r}")

    print("\n--- B. Giọng và phong cách: ghi mục nào thì đọc mục ấy ---")
    khac = next(t for t in engine.PHONG_CACH if t != engine.PHONG_CACH_MAC_DINH)
    cfg["vieneu_voice_id"] = "giong_thu_nghiem_001"
    cfg["phong_cach"] = khac
    engine.save_config(cfg)
    sau = engine.load_config()
    ok(sau["vieneu_voice_id"] == "giong_thu_nghiem_001",
       "mã giọng đọc lại được", repr(sau["vieneu_voice_id"]))
    ok(sau["phong_cach"] == khac, "phong cách đọc lại được",
       f"lưu {khac!r} · đọc {sau['phong_cach']!r}")

    print("\n--- C. Tệp cũ còn mang tên mục kia vẫn đọc được ---")
    kho_cau_hinh.ghi("cauhinh.ini",
                     "[Giọng Việt]\nvieneu_voice_id = giong_cu\nphong_cach = "
                     + khac + "\n")
    sau = engine.load_config()
    ok(sau["vieneu_voice_id"] == "giong_cu",
       "bản ghi cũ dùng tên mục [Giọng Việt] không bị bỏ rơi",
       repr(sau["vieneu_voice_id"]))
finally:
    kho_cau_hinh.dat_goc(KHO_THAT)
    shutil.rmtree(TAM, ignore_errors=True)

print()
if _lech:
    print(f"ĐỎ — {len(_lech)} chỗ lệch")
    sys.exit(1)
print("XANH — khớp hết")
