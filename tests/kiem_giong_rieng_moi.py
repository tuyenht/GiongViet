# -*- coding: utf-8 -*-
"""Đổi tên, lưu bản sao, đặt mặc định và xoá một giọng riêng — gọi HÀM THẬT của
ApiMoi trên danh sách giọng giả. Không đụng data/, không mở cửa sổ, không nạp
mô hình.   Chạy:  py tests/kiem_giong_rieng_moi.py"""
import sys
import tempfile
import threading
from pathlib import Path

GOC = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(GOC))
for _s in (sys.stdout, sys.stderr):
    if hasattr(_s, "reconfigure"):
        _s.reconfigure(encoding="utf-8")

import DocCongDuc as engine                                    # noqa: E402
from src.app import cau_noi_moi                                # noqa: E402
from src.core import cau_noi, du_lieu, he_thong, thu_vien_giong  # noqa: E402

TAM = Path(tempfile.mkdtemp(prefix="gv-giong-"))
lech = 0


def ok(dk, nhan, them=""):
    global lech
    if not dk:
        lech += 1
    print(f"  {'ĐẠT ' if dk else 'LỆCH'} {nhan}", "" if dk else them)


def dung():
    """Một ApiMoi trần: đủ trường cho các hàm đang đo, không chạy __init__."""
    (TAM / "mau.wav").write_bytes(b"RIFF-mau")
    kho = [dict(id="rieng_001", ten="Giọng bà nội", file=str(TAM / "mau.wav"),
                do_khop=71.5, ngay_tao="2026-11-30 08:00:00"),
           dict(id="rieng_002", ten="Cô Tư (nữ)", file="")]
    luu = {"n": 0, "tuyChon": 0}
    engine.doc_ds_giong_rieng = lambda: [dict(g) for g in kho]

    def ghi(ds):
        luu["n"] += 1
        kho[:] = [dict(g) for g in ds]
    engine.luu_ds_giong_rieng = ghi
    engine.xoa_giong_rieng = lambda ma: ghi([g for g in kho if g["id"] != ma])

    def ghi_tc(tc):
        luu["tuyChon"] += 1
    he_thong.luu_tuy_chon = ghi_tc
    cau_noi.Api._nap_giong = lambda self: None      # mô hình chưa sẵn
    cau_noi.Api._du_lieu_thu_vien = lambda self: {}
    a = object.__new__(cau_noi_moi.ApiMoi)
    a._dang_nhan_ban = False
    a._khoa = threading.RLock()
    a._cfg = {"vieneu_voice_id": "Minh Đức"}
    a._tuy_chon = {"giong_mac_dinh": ""}
    a._voices = du_lieu.danh_sach_giong(
        [dict(id="Minh Đức", ten="Minh Đức (nam - miền Bắc)")]
        + [dict(id=g["id"], ten=g["ten"]) for g in kho])
    return a, kho, luu


print("--- Đổi tên ---")
a, kho, luu = dung()
ok(a.moi_doi_ten_giong("rieng_001", "  ")["loi"] and luu["n"] == 0, "tên trống bị từ chối, không ghi gì")
ok(a.moi_doi_ten_giong("rieng_001", "x" * 61)["loi"], "tên quá dài bị từ chối")
ok("CÔ TƯ" in a.moi_doi_ten_giong("rieng_001", "CÔ TƯ (nữ)").get("loi", ""), "trùng tên giọng riêng khác")
ok(a.moi_doi_ten_giong("rieng_001", a._voices[0]["ten"]).get("loi"), "trùng tên giọng có sẵn")
ok(a.moi_doi_ten_giong("rieng_009", "Mới").get("loi") and luu["n"] == 0, "giọng không còn thì báo lỗi")
kq = a.moi_doi_ten_giong("rieng_001", "  Giọng   mẹ (Nữ) ")
ok(kq == {"thanhCong": True, "ten": "Giọng mẹ (Nữ)"}, "đổi tên được, gọn khoảng trắng", kq)
ok(kho[0]["ten"] == "Giọng mẹ (Nữ)" and kho[0]["id"] == "rieng_001" and kho[0]["do_khop"] == 71.5,
   "tệp danh sách chỉ đổi tên, các mục khác giữ nguyên", kho[0])
ok([v["id"] for v in a._voices] == ["Minh Đức", "rieng_001", "rieng_002"]
   and "Giọng mẹ" in a._voices[1]["ten"] and a._voices[1]["rieng"], "danh sách đang chạy có tên mới", a._voices[1])
the = {g["id"]: g for g in thu_vien_giong.du_lieu(a._voices, "")["cuaToi"]}["rieng_001"]
ok(the["tenGoc"] == "Giọng mẹ (Nữ)" and the["gioi"] == "Nữ" and the["do_khop"] == 71.5
   and the["coMau"] and the["ngayTao"].startswith("2026-11-30"), "thẻ giọng mang tên đầy đủ và số đo", the)
a._dang_nhan_ban = True
ok(a.moi_doi_ten_giong("rieng_001", "Khác").get("loi"), "đang nhân bản thì chưa cho đổi tên")

print("--- Lưu bản sao tệp mẫu ---")
a, kho, luu = dung()


class CuaSo:
    chon = None

    def create_file_dialog(self, *_, **k):
        self.k = k
        return self.chon


a._window = CuaSo()
ok(a.moi_luu_ban_sao_mau("rieng_001") == {"huy": True}, "huỷ hộp lưu thì không phải lỗi")
CuaSo.chon = (str(TAM / "ban sao.wav"),)
kq = a.moi_luu_ban_sao_mau("rieng_001")
ok(kq.get("thanhCong") and (TAM / "ban sao.wav").read_bytes() == b"RIFF-mau", "chép đúng nội dung", kq)
CuaSo.chon = str(TAM / "mau.wav")
ok(a.moi_luu_ban_sao_mau("rieng_001").get("thanhCong")
   and (TAM / "mau.wav").read_bytes() == b"RIFF-mau", "chọn đúng tệp gốc thì tệp gốc không hỏng")
CuaSo.chon = str(TAM / "khong-co" / "x.wav")
ok(a.moi_luu_ban_sao_mau("rieng_001").get("loi"), "ghi không được thì báo lỗi")
ok(a.moi_luu_ban_sao_mau("rieng_002").get("loi"), "mất tệp mẫu thì báo lỗi")
kho[0]["ten"] = 'A/B:"C" '
CuaSo.chon = None
a.moi_luu_ban_sao_mau("rieng_001")
ok(not set('\\/:*?"<>|') & set(a._window.k["save_filename"]), "tên gợi ý không có ký tự Windows cấm",
   a._window.k["save_filename"])

print("--- Giọng mặc định và xoá ---")
a, kho, luu = dung()
ok(a.moi_dat_giong_mac_dinh("khong-co").get("loi") and not luu["tuyChon"], "mã lạ bị từ chối")
ok(a.moi_dat_giong_mac_dinh("rieng_001") == {"thanhCong": True}
   and a._tuy_chon["giong_mac_dinh"] == "rieng_001" and luu["tuyChon"] == 1, "đặt mặc định và lưu")
ok([g["id"] for g in a.moi_danh_sach_giong()["giong"] if g["macDinh"]] == ["rieng_001"], "danh sách giọng mang cờ mặc định")
a._dang_nhan_ban = True
ok(a.xoa_giong("rieng_001").get("loi") and len(kho) == 2, "đang nhân bản thì không xoá")
a._dang_nhan_ban = False
kq = a.xoa_giong("rieng_001")
ok(kq and not kq.get("loi") and [g["id"] for g in kho] == ["rieng_002"], "xoá đúng giọng", kq)
ok("rieng_001" not in [v["id"] for v in a._voices], "danh sách đang chạy không còn giọng đã xoá")
ok(a._tuy_chon["giong_mac_dinh"] == "", "xoá giọng mặc định thì bỏ luôn chọn mặc định")
ok("giong_mac_dinh" in he_thong.MAC_DINH, "lựa chọn mặc định có trong danh sách khoá được lưu")

print(f"\n{'ĐỎ' if lech else 'XANH'} — {lech} lệch")
sys.exit(1 if lech else 0)
