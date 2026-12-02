# -*- coding: utf-8 -*-
"""Cầu nối cho giao diện mới (ui-moi) — nối vào vòng đọc ĐÃ CÓ.

KHÔNG viết lại gì. `BoDoc` trong giaodien/bo_doc.py đã làm hết phần khó:
số phiên chống chồng tiếng, tổng hợp trước đoạn kế tiếp, và — quan trọng nhất
cho giao diện này — đẩy sang `thoiLuong` là số giây THẬT của khối WAV ngay sát
lúc phát, đúng thứ cần để tô chữ chạy theo tiếng.

Lớp này chỉ làm ba việc:
  1. Nhận danh sách ĐOẠN từ giao diện, dựng playlist cho BoDoc
  2. Dịch vị trí playlist ngược về SỐ ĐOẠN (một đoạn dài bị cắt thành nhiều
     mẩu, nên hai con số không trùng nhau)
  3. Chia chữ kèm mốc thời gian, giống hệt du_lieu._chia_tu

Kế thừa Api chứ không sửa giaodien/cau_noi.py: bản đang chạy phải nguyên vẹn.
"""

import csv
import io
import re
import shutil
import statistics
import tempfile
import functools
import threading
import time
import unicodedata
import urllib.parse
import urllib.request
from pathlib import Path

import webview

import DocCongDuc as engine

from giaodien import cai_dat, du_lieu, he_thong, nhat_ky, thu_vien_giong, tu_dien
from giaodien_moi import (am_thanh_loc, ho_so_v2, khoa_du_lieu, luu_tep,
                          so_dien_thoai, soat_moi, xuat_moi)
# Gọi thẳng src.app: tệp này không có trong danh sách --hidden-import, mà
# PyInstaller chỉ tự lần ra được theo tên thật, không theo tên gói cầu bắc.
from src.app import cach_doc
from giaodien.cau_noi import Api
from giaodien.du_lieu import _chia_tu

# Dòng ngắn, viết hoa gần hết, không kết thúc bằng dấu chấm -> coi là tiêu đề.
# Quy tắc thô nhưng đúng với thứ người dùng thật hay dán vào: thông báo, công
# văn, chương sách - tiêu đề của chúng đều viết hoa.
DAI_TOI_DA_TIEU_DE = 80

# Tương thích pywebview 5+ (khử cảnh báo deprecation OPEN_DIALOG / FOLDER_DIALOG)
DIALOG_OPEN = getattr(webview.FileDialog, "OPEN", getattr(webview, "OPEN_DIALOG", 10)) if hasattr(webview, "FileDialog") else getattr(webview, "OPEN_DIALOG", 10)
DIALOG_FOLDER = getattr(webview.FileDialog, "FOLDER", getattr(webview, "FOLDER_DIALOG", 20)) if hasattr(webview, "FileDialog") else getattr(webview, "FOLDER_DIALOG", 20)
DIALOG_SAVE = getattr(webview.FileDialog, "SAVE", getattr(webview, "SAVE_DIALOG", 30)) if hasattr(webview, "FileDialog") else getattr(webview, "SAVE_DIALOG", 30)

# Khoảng loa còn IM sau khi bộ đọc bảo "phát đi", trước lúc tiếng thật ra.
#
# Toàn bộ khoảng này là chi phí dựng một tiến trình ffplay mới cho từng mẩu:
# nạp exe, mở thiết bị âm thanh, đệm. Đo trên máy chủ dự án (giaodien_moi/
# do_tre_phat.py, 14 giọng): 12 giọng nằm gọn trong 621-855 ms, không phụ
# thuộc giọng cũng không phụ thuộc độ dài đoạn. Con số 240 ms trước đây chỉ là
# lúc TIẾN TRÌNH ffplay xuất hiện, chưa tính phần nó mở thiết bị và đệm - nên
# chữ vượt lên trước tiếng khoảng nửa giây ở mọi đoạn.
#
# Đây chỉ là giá trị cho mẩu ĐẦU TIÊN. Từ mẩu thứ hai trở đi dùng số đo thật
# của chính máy đang chạy, xem _cap_nhat_tre().
TRE_PHAT_MAC_DINH_MS = 250

# Trần và sàn cho số tự đo
TRE_THAP_NHAT_MS = 50
TRE_CAO_NHAT_MS = 800

# ĐÚNG ba thẻ mà VieNeu v3 Turbo hiểu, bằng tiếng Việt. Nguồn: gói vieneu_utils,
# phonemize_text.py - nó đổi thẳng ba chuỗi này thành token cảm xúc của mô hình:
#
#     [cười]       -> <|emotion_1|>
#     [thở dài]    -> <|emotion_2|>
#     [hắng giọng] -> <|emotion_3|>
#
# Thêm thẻ thứ tư vào đây mà mô hình không biết là nó bị đọc thành CHỮ giữa bài.
# Danh sách này phải khớp THE_CAM_XUC bên ui-moi/giao-dien.js.
THE_CAM_XUC = ("[cười]", "[thở dài]", "[hắng giọng]")

# Tệp THẢ vào cửa sổ: chỉ nhận đúng những loại moi_doc_tep đọc ra chữ được.
# .rtf và .xls không nằm ở đây vì moi_doc_tep sẽ đọc chúng thành mã lệnh loằng
# ngoằng rồi máy đọc to đống ấy lên.
DUOI_THA_DUOC = (".txt", ".md", ".csv", ".tsv", ".docx", ".xlsx", ".xlsm", ".xltx")


def _kho_tep_tha():
    """Kho (tên, đường dẫn) của những tệp WebView2 vừa gửi sang.

    Trình duyệt không cho JavaScript biết đường dẫn thật của tệp được thả. Cửa
    duy nhất là gửi chính đối tượng tệp qua postMessageWithAdditionalObjects;
    pywebview hứng lấy và cất vào đây, NHƯNG chỉ khi num_listeners > 0.
    Bản pywebview nào không có kho này thì trả None và kéo thả tự tắt.
    """
    try:
        from webview.dom import _dnd_state
        return _dnd_state if isinstance(_dnd_state.get("paths"), list) else None
    except Exception:
        return None

# Lấy trung vị của mấy lần gần nhất chứ không lấy trung bình: một lần kẹt CPU
# kéo trung bình lệch hẳn, còn trung vị thì không nhúc nhích.
SO_LAN_NHO_TRE = 5

# Nạp trước mẩu tiêu điểm siêu tốc (150ms) để khi bấm đọc là có tiếng ngay lập tức.
CHO_NAP_TRUOC_GIAY = 0.15

# Mỗi lượt nạp trước bao nhiêu mẩu. Mẩu đang đứng cộng một mẩu kế: bấm Phát là
# có tiếng ngay, và trong lúc mẩu đầu đang kêu thì mẩu hai đã sẵn, không hụt hơi
# giữa hai câu. Đặt tên thay vì viết thẳng số 2 vào vòng lặp để bài kiểm đọc
# được nó — trước đây bài kiểm neo cứng số 1, đổi mã là nó báo lệch vô cớ.
SO_MAU_NAP_TRUOC = 2


def _la_tieu_de(dong: str) -> bool:
    d = dong.strip()
    if not d or len(d) > DAI_TOI_DA_TIEU_DE or d.endswith((".", "!", "?", ":")):
        return False
    chu = [c for c in d if c.isalpha()]
    if not chu:
        return False
    return sum(1 for c in chu if c.isupper()) / len(chu) >= 0.7


def van_ban_thanh_doan(text: str) -> list:
    """Văn bản thô -> mảng đoạn {kieu, chu} đúng hình dạng đặc tả.

    Mỗi dòng là một đoạn; tự động loại bỏ các dòng/đoạn trắng để không tạo khoảng rỗng vô nghĩa.
    """
    doan = []
    for dong in re.split(r"\r\n|\r|\n", text or ""):
        d = dong.strip()
        if not d:
            continue
        doan.append({"kieu": "head" if _la_tieu_de(d) else "body",
                     "chu": d})
    if not doan:
        doan.append({"kieu": "body", "chu": ""})
    return doan


def khoa_so_nguyen():
    """Nhung khoa ma moi_dat_cai_dat nhan nhu SO NGUYEN -> (nho nhat, lon nhat).

    De o MUC MODULE chu khong chon trong than phuong thuc, de bai kiem goi
    duoc THAT. Ban truoc chon trong than ham nen bai kiem phai tu tinh lai
    bang logic rieng - tuc no kiem chinh no, khong bao gio do duoc du ma that
    hong. Da thu dat nguoc loi vao va bai van xanh, nen moi tach ra.

    Loc theo KIEU cua can: bon khoa thoi gian trong THANH_TRUOT co can la so
    thuc. Nhan ca chung roi int() la CAT CUT - nghi_cau = 0,9 giay ghi xuong
    thanh 0.

    Hai khóa nghi_nguoi và nghi_nhom hiện KHÔNG CÓ đường nào đặt từ bản
    mới - đã đo 6/10/2026: engine dùng chúng 11 chỗ, nhưng chỉ đặt được qua
    Api.dat_thong_so của lớp CŨ, mà cả src/web/ chỉ gọi datThongSo đúng
    một lần với khóa "tocDo". Tức chúng đang ở đúng tình cảnh của
    so_nguoi_nhom trước khi được nối. Muốn nối thì thêm một kiểu mục số
    THỰC bên cạnh "songuyen" trong cai_dat.py, đừng ép chúng qua đường này.
    """
    ket = {}
    for _che_do, bang in du_lieu.THANH_TRUOT.items():
        for k, _nhan, nho, lon, _dv, _gy in bang:
            if isinstance(nho, int) and isinstance(lon, int):
                ket.setdefault(k, (nho, lon))
    return ket


def khoa_so_thuc():
    """Nhung khoa ma moi_dat_cai_dat nhan nhu SO THUC -> (nho nhat, lon nhat).

    Bon khoang nghi: nghi_nguoi, nghi_nhom (danh sach cong duc) va nghi_cau,
    nghi_doan_vb (van ban). Engine doc chung khi dung playlist - dem duoc 11
    cho - nhung truoc 6/10/2026 khong man nao dat duoc: chi dat duoc qua
    Api.dat_thong_so cua lop CU, ma ca src/web/ chi goi datThongSo mot lan
    voi khoa "tocDo".

    Tach ra muc module cung ly do nhu khoa_so_nguyen(): de bai kiem goi HAM
    THAT chu khong tu tinh lai bang logic rieng roi tu kiem chinh no.
    """
    ket = {}
    for _che_do, bang in du_lieu.THANH_TRUOT.items():
        for k, _nhan, nho, lon, _dv, _gy in bang:
            if not (isinstance(nho, int) and isinstance(lon, int)):
                ket.setdefault(k, (float(nho), float(lon)))
    return ket


# Mỗi lời gọi từ giao diện chạy trên một luồng riêng. Bấm − / + liên tiếp thì
# lượt sau chụp chỗ đang đọc đúng lúc lượt trước vừa đặt nó về 0, và người dùng
# mất chỗ. Cho các lượt dựng lại xếp hàng.
_KHOA_DUNG_LAI = threading.RLock()


def _tung_luot_mot(ham):
    @functools.wraps(ham)
    def boc(*a, **k):
        with _KHOA_DUNG_LAI:
            return ham(*a, **k)
    return boc


class ApiMoi(Api):
    def __init__(self, vung_lam_viec=(0, 0, 1280, 800)):
        # CỐ Ý KHÔNG khoá đường ghi ở đây nữa (2026-08-13).
        #
        # Khoá dựng ra hồi bản cũ còn chạy hằng ngày, để bản mới đang dở dang
        # không ghi đè dữ liệu của nó. Chủ dự án đã bỏ hẳn bản cũ, mà giữ khoá
        # thì Từ điển phát âm, Thư viện giọng và Cài đặt đều thành nút bấm
        # không ăn thua - người dùng thêm một từ, dùng được trong phiên, đóng
        # chương trình là mất sạch. Đó mới là thứ tệ hơn.
        #
        # Bộ kiểm và bài đo vẫn tự bật khoa_du_lieu.khoa() trước khi dựng
        # ApiMoi, nên chạy thử vẫn không để lại vết nào.
        super().__init__(vung_lam_viec)
        # Số đoạn tương ứng với từng mẩu trong playlist. Một đoạn dài bị
        # tach_chunk cắt làm nhiều mẩu nên map này KHÔNG phải ánh xạ 1-1.
        self._doan_cua_mau = []
        self._doan = []
        self._nghe_rieng = False
        # "vanban" hay "congduc". Danh sách công đức dựng playlist theo đường
        # khác hẳn (mẫu câu, lời dẫn, nhóm nghỉ), nên phải nhớ tab đang mở
        # thuộc loại nào.
        self._loai_tai_lieu = "vanban"
        # Trọng số đọc theo số đoạn. Chuẩn hoá từng chữ là phần chậm nhất trên
        # đường đẩy tin, mà một đoạn thì bị hỏi lại mỗi mẩu một lần.
        self._trong_so_cache = {}
        # Tự đo độ trễ ra loa: (thời điểm, số mẩu, thời lượng WAV, nghỉ)
        self._moc_phat = None
        self._tre_da_do = []
        self._tre_ms = TRE_PHAT_MAC_DINH_MS
        # Hẹn giờ nạp trước mẩu tiêu điểm. Đổi tab lần nữa thì lượt hẹn cũ bị huỷ.
        self._hen_nap_truoc = None
        self._vi_tri_nap_truoc = None
        # Ba thanh chỉnh của hồ sơ, và chuỗi -af dựng từ chúng.
        self._chinh_am = {}
        self._loc_am = ""
        # Tệp nào đã có bản lưu của mình: {tên đang mở: đường dẫn đã ghi}.
        self._da_luu = {}
        # Bộ xuất riêng của bản mới. Bốn đường báo ngược dùng lại của lớp cha
        # (window.gd.tienDoXuat / xuatXong / xuatLoi / xuatHuy) - giao thức ấy
        # đã chạy được ở bản cũ, không viết lại.
        self._bo_xuat_moi = xuat_moi.BoXuatMoi(
            self._tien_do_xuat, self._xuat_xong, self._xuat_loi, self._xuat_huy)
        # Tự động nạp trước mô hình VieNeu-TTS ở luồng nền ngay từ mili-giây đầu tiên
        self._bo_mo_hinh.bat_dau()

    # ------------------------------------------------------------ nạp nội dung

    @_tung_luot_mot
    def _dung_lai_playlist_moi(self):
        """Dựng lại playlist theo loại tài liệu đang mở, giữ nguyên nội dung.

        TÊN PHẢI CÓ ĐUÔI _moi. Lớp cha Api đã có _dung_lai_playlist(giu_vi_tri=False)
        và MƯỜI MỘT chỗ trong cau_noi.py gọi nó. Đặt trùng tên là đè mất: năm
        phương thức kế thừa (doi_phong_cach, dat_cai_dat, them_tu, sua_tu, xoa_tu)
        chết ngay với TypeError vì chúng truyền giu_vi_tri=True. Đã vấp thật -
        tests/kiem_bam_loan.py bắt được.

        Bản của cha dùng self._che_do và ĐỌC LẠI cfg["data_file"] từ đĩa - mô hình
        một tài liệu của bản cũ. Bản mới mở nhiều tab, nội dung nằm sẵn trong
        _records/_doan, nên phải có đường riêng chứ không dùng chung được.

        Chỗ nghỉ dài được chèn NGAY LÚC dựng playlist chứ không phải lúc phát,
        nên đổi một thiết lập nhịp đọc mà không dựng lại thì người dùng phải
        đóng rồi mở lại tệp mới thấy tác dụng - mà họ sẽ không đoán ra điều đó.

        KHÔNG dùng moi_dat_doan cho danh sách công đức: hàm ấy đặt
        _loai_tai_lieu = "vanban" và xóa _records, tức biến danh sách thành văn
        bản thường ngay sau khi người dùng đổi một con số.

        Trả "tam_dung" khi đang đọc dở và lần bấm Nghe tới sẽ đọc tiếp đúng
        chỗ, "dung" khi phải dừng hẳn lượt nghe riêng một đoạn, "" khi không có
        gì đang đọc.
        """
        # Chụp lại TRƯỚC khi dừng: dừng xong thì không còn biết đang ở đâu.
        dang_doc = bool(self._bo_doc.dang_doc)
        nghe_rieng = bool(self._nghe_rieng)
        vi_tri_cu = self._bo_doc.index
        cho_cu = self._cho_dang_doc()

        if self._loai_tai_lieu == "congduc" and self._records:
            # GIU CHO DANG DOC. dung() mac dinh dat index = 0, nen ban truoc
            # nguoi dung dang o mau 121 tren 208 ma nhich mot thiet lap la bi
            # dua ve mau 1 - da do that. Voi nguoi lon tuoi dang do theo danh
            # sach 200 ten o chua thi do la mat cho, phai tim lai tu dau.
            #
            # KHONG tu phat lai: man Cai dat chiem toan cua so, tieng noi len
            # trong khi ho khong thay bo doc la lam giat minh. Giu cho la du
            # chua cai hai that; tu phat lai la quyet dinh thiet ke khac.
            vi_tri = self._bo_doc.index
            self._bo_doc.dung(giu_vi_tri=True)
            self._trong_so_cache.clear()
            self._moc_phat = None
            self._playlist = engine.build_playlist_congduc(
                self._records, self._noidung, self._cfg, self._tudien)
            self._doan_cua_mau = list(range(1, len(self._playlist) + 1))
            self._doan = [{"kieu": self._kieu_doan(s), "chu": self._chu_doan(s)}
                          for s in self._playlist]
            self._bo_doc.dat_playlist(self._playlist, self._cfg)
            # Kep lai sau khi dat playlist: so mau co the doi (vi du so_ky_tu
            # doi cach cat doan), va dat_playlist tu dat lai index.
            self._bo_doc.index = min(vi_tri, max(0, len(self._playlist) - 1))
            self._nghe_rieng = False
            self._nap_truoc_mau_dau()
        elif self._doan:
            self._bo_doc.dung(giu_vi_tri=True)
            self.moi_dat_doan(self._doan)
            self._bo_doc.index = self._mau_chua(cho_cu)
            # Nạp trước lại: moi_dat_doan vừa hẹn nạp mẩu đầu bài.
            self._nap_truoc_mau_dau()
        else:
            return ""

        if nghe_rieng:
            # Playlist một đoạn đã được thay bằng playlist cả bài, không có
            # chỗ nào để "đọc tiếp".
            self._bo_doc.index = 0
            return "dung" if dang_doc else ""
        if not self._playlist or not (dang_doc or vi_tri_cu > 0):
            return ""
        # bo_doc.dung() vừa đẩy "san_sang", mà giao diện hiểu đó là hết bài nên
        # lần bấm Nghe kế tiếp đọc lại từ đoạn 1. Gói CUỐI phải là tam_dung.
        self._day({"state": "tam_dung", "pos": self._bo_doc.index + 1})
        return "tam_dung" if dang_doc else ""

    def _cho_dang_doc(self):
        """(số đoạn, vị trí ký tự trong đoạn) của mẩu đang đọc, hoặc None."""
        # Nghỉ sau mẩu CUỐI thì index đã bằng độ dài playlist: vẫn là chỗ cuối bài.
        i = min(self._bo_doc.index, len(self._doan_cua_mau) - 1)
        if self._nghe_rieng or i < 0:
            return None
        return self._doan_cua_mau[i], int(self._playlist[i].get("tu") or 0)

    def _mau_chua(self, cho):
        """Mẩu trong playlist HIỆN TẠI chứa chỗ đã chụp. Đổi độ dài mỗi lần đọc
        thì cách cắt mẩu đổi theo, nên không lấy lại số thứ tự mẩu cũ được."""
        ket = 0
        if cho is None:
            return ket
        so_doan, ky_tu = cho
        for j, n in enumerate(self._doan_cua_mau):
            tu = int(self._playlist[j].get("tu") or 0)
            if n < so_doan or (n == so_doan and tu <= ky_tu):
                ket = j
        return ket

    def moi_dat_doan(self, doan):
        """Giao diện gửi sang mảng đoạn: [{kieu, chu}, ...], đếm từ 1.

        Đoạn rỗng bị bỏ khỏi playlist nhưng vẫn giữ số thứ tự của nó — người
        dùng bấm số đoạn nào thì phải đọc đúng đoạn đó.
        """
        # Dừng hẳn TRƯỚC khi thay playlist. Đổi playlist dưới chân vòng đọc thì
        # nó vẫn đang phát mẩu của tài liệu cũ, mà giao diện đã đếm theo tài
        # liệu mới - loa một đằng màn hình một nẻo. Đã xảy ra thật.
        self._bo_doc.dung()
        self._doan = list(doan or [])
        self._loai_tai_lieu = "vanban"
        self._records, self._canh_bao = [], []
        self._trong_so_cache.clear()
        self._moc_phat = None
        self._playlist, self._doan_cua_mau = self._dung_playlist(range(1, len(self._doan) + 1))
        self._bo_doc.dat_playlist(self._playlist, self._cfg)
        self._nghe_rieng = False
        self._nap_truoc_mau_dau()
        return {"soMau": len(self._playlist), "soDoan": len(self._doan)}

    def moi_dat_doan_giu_vi_tri(self, doan, vi_tri_hien_tai=None):
        """Cập nhật tài liệu mới (từ bảng tính / mẫu ghép) và tiếp tục phát mượt mà tại vị trí hiện tại."""
        dang_doc = self._bo_doc.dang_doc
        cur_idx = self._bo_doc.index if dang_doc else ((int(vi_tri_hien_tai) - 1) if vi_tri_hien_tai else 0)

        self._doan = list(doan or [])
        self._loai_tai_lieu = "vanban"
        self._playlist, self._doan_cua_mau = self._dung_playlist(range(1, len(self._doan) + 1))

        if dang_doc:
            self._bo_doc.playlist = self._playlist
            if cur_idx >= len(self._playlist):
                self._bo_doc.index = max(0, len(self._playlist) - 1)
            else:
                self._bo_doc.index = max(0, cur_idx)
            for hop in (1, 2, 3):
                if self._bo_doc.index + hop < len(self._playlist):
                    ke = self._playlist[self._bo_doc.index + hop]
                    if self._bo_doc.speaker is not None:
                        from src.core.bo_doc import _dam_bao_da_dich
                        _dam_bao_da_dich(ke, self._bo_doc.speaker.cfg if self._bo_doc.speaker else self._cfg)
                        self._bo_doc.speaker.prefetch(self._bo_doc.index + hop, ke["text"], ke.get("khuech_dai", 1.0))
        else:
            self._bo_doc.dat_playlist(self._playlist, self._cfg)
            if vi_tri_hien_tai and int(vi_tri_hien_tai) > 1:
                self._bo_doc.index = min(int(vi_tri_hien_tai) - 1, len(self._playlist) - 1)
            self._nap_truoc_mau_dau(vi_tri_hien_tai)

        return {"soMau": len(self._playlist), "soDoan": len(self._doan), "dangDoc": dang_doc, "pos": self._bo_doc.index + 1}

    def _nap_truoc_mau_dau(self, vi_tri=None):
        """Hẹn nạp trước mẩu tiêu điểm (đoạn đang chọn hoặc đoạn đầu) sau 150ms."""
        self._huy_hen_nap_truoc()
        if not self._playlist:
            return
        self._vi_tri_nap_truoc = vi_tri
        self._hen_nap_truoc = threading.Timer(CHO_NAP_TRUOC_GIAY, self._chay_nap_truoc)
        self._hen_nap_truoc.daemon = True
        self._hen_nap_truoc.start()

    def _huy_hen_nap_truoc(self):
        """Bỏ lượt nạp trước còn đang hẹn mà chưa tới giờ."""
        hen = self._hen_nap_truoc
        if hen is not None:
            hen.cancel()
            self._hen_nap_truoc = None

    def _chay_nap_truoc(self):
        speaker = self._bo_doc.speaker
        if speaker is None or not self._playlist or not self._bo_mo_hinh.san_sang:
            return
        p_idx = self._bo_doc.index if self._bo_doc and 0 <= self._bo_doc.index < len(self._playlist) else 0
        if getattr(self, "_vi_tri_nap_truoc", None) is not None:
            try:
                can_pos = int(self._vi_tri_nap_truoc) - 1
                if 0 <= can_pos < len(self._playlist):
                    p_idx = can_pos
            except (ValueError, TypeError):
                pass

        if p_idx < len(self._playlist):
            from src.core.bo_doc import _dam_bao_da_dich
            cfg_spk = speaker.cfg if speaker else self._cfg
            for i in range(p_idx, min(p_idx + SO_MAU_NAP_TRUOC, len(self._playlist))):
                seg = self._playlist[i]
                _dam_bao_da_dich(seg, cfg_spk)
                try:
                    speaker.prefetch(i, seg["text"], seg.get("khuech_dai", 1.0))
                except Exception as e:                      # noqa: BLE001
                    nhat_ky.ghi_loi(f"nạp trước mẩu {i}", e)

    def moi_chuan_bi_doan(self, so_doan):
        """Nạp trước đoạn người dùng vừa trỏ hoặc chọn để bấm phát là có tiếng tức thì."""
        if not self._bo_mo_hinh.san_sang or not self._doan:
            return None
        speaker = self._bo_doc.speaker
        if speaker is None:
            return None
        n = int(so_doan)
        playlist, _ = self._dung_playlist([n])
        if playlist:
            seg = playlist[0]
            from src.core.bo_doc import _dam_bao_da_dich
            _dam_bao_da_dich(seg, speaker.cfg if speaker else self._cfg)
            speaker.prefetch(f"doan_{n}", seg["text"], seg.get("khuech_dai", 1.0))
        return None

    def _tinh_khoang_nghi(self, c: dict, cfg: dict) -> float:
        """Tính khoảng nghỉ sinh học tự nhiên theo dấu câu và ngữ cảnh."""
        nghi_cau = float(cfg.get("nghi_cau", 0.25) or 0.25)
        nghi_doan = float(cfg.get("nghi_doan_vb", 0.70) or 0.70)
        if c.get("cuoi_doan"):
            return nghi_doan
        raw = str(c.get("raw", "")).strip()
        if not raw:
            return nghi_cau
        last_char = raw[-1]
        if last_char in "—–-":
            return round(max(0.35, nghi_cau * 1.4), 3)
        if last_char in ":":
            return round(max(0.32, nghi_cau * 1.3), 3)
        if last_char in ";":
            return round(max(0.28, nghi_cau * 1.15), 3)
        if last_char in ",":
            return round(max(0.20, nghi_cau * 0.9), 3)
        if last_char in ".!?…":
            return nghi_cau
        
        # Bị cắt ngang giữa câu (không có dấu câu ở cuối mẩu)
        # Triệt tiêu hoàn toàn khoảng nghỉ để 2 mẩu nối liền mạch như chưa từng bị cắt
        return 0.0

    def _dung_playlist(self, so_doan_can):
        """Dựng playlist từ các số đoạn cho trước. Trả (playlist, map số đoạn).

        Mỗi mẩu mang theo PHẠM VI KÝ TỰ của nó trong đoạn gốc (`tu`, `den`).
        Giao diện cần con số này để tô chữ: một đoạn dài bị cắt làm ba mẩu, mỗi
        mẩu có thời lượng WAV riêng, mà tỉ lệ ký tự của mẩu thì gần như không
        bao giờ trùng tỉ lệ thời lượng của nó. Không có phạm vi thì giao diện
        chỉ còn cách chia đều cả đoạn theo ký tự - và đó chính là chỗ chữ chạy
        lệch khỏi tiếng.
        """
        playlist, ban_do = [], []
        da_co_mau_dau = False
        for n in so_doan_can:
            d = self._doan[n - 1] if 0 < n <= len(self._doan) else None
            if not d or not str(d.get("chu", "")).strip():
                continue
            goc = str(d["chu"])
            # Chỉ nhận đúng ba thẻ VieNeu v3 Turbo hiểu. Thẻ lạ mà lọt xuống là
            # mô hình đọc nó thành chữ giữa bài.
            the = str(d.get("the") or "").strip()
            if the not in THE_CAM_XUC:
                the = ""
            da_chen_the = False
            # Cắt trên chính chuỗi HIỂN THỊ, không phải chuỗi đã chuẩn hoá:
            # start/end của tach_chunk phải đếm được trên đúng chữ mà người
            # dùng nhìn thấy, không thì tô lệch đúng bằng phần chuẩn hoá đã
            # thêm bớt.
            so_ky_tu = self._cfg.get("so_ky_tu", 280)
            for c in engine.tach_chunk(goc, so_ky_tu):
                da_co_mau_dau = True
                # Số điện thoại đọc TRƯỚC khi engine chuẩn hoá: engine đọc số
                # theo kiểu số lượng nên "1900 6868" ra "một nghìn chín trăm
                # sáu nghìn…". Thay sẵn bằng chữ thì engine không hiểu sai nữa.
                doc = engine.chuan_hoa_van_ban(
                    so_dien_thoai.chuan_hoa(c["raw"]), self._tudien, self._cfg)
                if not doc.strip():
                    continue
                # Thẻ cảm xúc chèn SAU chuẩn hoá, không phải trước: chuan_hoa_van_ban
                # bóc ngoặc vuông (dòng "[()\[\]{}...]" -> " "), đưa thẻ vào trước là
                # nó thành chữ thường và mô hình đọc "hắng giọng" ra tiếng.
                #
                # Chỉ chèn vào mẩu ĐẦU của đoạn, và chèn vào `text` chứ KHÔNG đụng
                # `goc`/`tu`/`den` - ba thứ ấy đếm trên chuỗi HIỂN THỊ để tô chữ, thêm
                # bảy ký tự thẻ vào là tô lệch đúng bằng ngần ấy.
                if the and not da_chen_the:
                    doc = f"{the} {doc}"
                    da_chen_the = True

                playlist.append({
                    "loai": "cau", "text": doc, "goc": c["raw"], "rec": None,
                    "tu": c["start"], "den": c["end"],
                    "nghi": self._tinh_khoang_nghi(c, self._cfg),
                })
                ban_do.append(n)

        # Tự động dịch song song siêu tốc toàn bộ playlist nếu ngôn ngữ đích != 'vi'
        ngon_ngu_dich = str(self._cfg.get("ngonNgu") or "vi")
        ngon_ngu_nguon = str(self._cfg.get("ngonNguNguon") or "auto")
        tu_dong_dich = bool(self._cfg.get("tuDongDich", True))

        if ngon_ngu_dich and ngon_ngu_dich != "vi" and tu_dong_dich and playlist:
            try:
                from src.core import dich_thuat

                def _dich_mot_seg(seg):
                    try:
                        if not seg.get("text_goc"):
                            seg["text_goc"] = seg["text"]
                        res = dich_thuat.dich_van_ban(seg["text_goc"], src=ngon_ngu_nguon, tgt=ngon_ngu_dich)
                        if res:
                            seg["text"] = res
                    except Exception:
                        pass

                # Dịch tức thì 2 mẩu đầu tiên để có sẵn dữ liệu phát ngay
                for s_i in range(min(2, len(playlist))):
                    _dich_mot_seg(playlist[s_i])

                # Các mẩu còn lại được dịch song song siêu tốc trong nền bằng ThreadPool (5 luồng)
                if len(playlist) > 2:
                    def _dich_ngam_song_song():
                        try:
                            import concurrent.futures
                            with concurrent.futures.ThreadPoolExecutor(max_workers=5) as pool:
                                list(pool.map(_dich_mot_seg, playlist[2:]))
                        except Exception:
                            for s_i in range(2, len(playlist)):
                                _dich_mot_seg(playlist[s_i])
                    threading.Thread(target=_dich_ngam_song_song, daemon=True).start()
            except Exception:
                pass

        for i, seg in enumerate(playlist, 1):
            seg["stt"], seg["tong"] = i, len(playlist)
        return playlist, ban_do

    # ------------------------------------------------------------ điều khiển đọc

    def _dung_lai_ca_bai(self):
        """Dựng lại playlist ĐẦY ĐỦ của bài đang mở, đúng loại tài liệu.

        KHÔNG gọi thẳng moi_dat_doan cho danh sách tên–số: hàm ấy đặt
        _loai_tai_lieu = "vanban" và xoá _records, nên danh sách âm thầm thành
        văn bản thường — mất lời dẫn, mất mẫu câu, số tiền đọc như chữ thường.
        """
        if self._loai_tai_lieu == "congduc" and self._records:
            self._dung_lai_playlist_moi()
        else:
            self.moi_dat_doan(self._doan)

    def moi_nghe_toan_bo(self):
        if not self._bo_mo_hinh.san_sang:
            return {"loi": "Mô hình chưa sẵn sàng"}
        if self._nghe_rieng:
            # Đang ở playlist một đoạn, phải dựng lại playlist đầy đủ.
            self._dung_lai_ca_bai()
        # Bỏ lượt nạp trước còn đang HẸN để nó khỏi tranh CPU với vòng đọc.
        # Cái đã gửi vào pool thì cứ để chạy nốt - vòng đọc sắp lấy đúng nó ra
        # dùng, huỷ đi là bắt dựng lại từ đầu.
        self._huy_hen_nap_truoc()
        self._nhuong_duong_phat()
        self._bo_doc.index = 0
        self._bo_doc.phat()
        return None

    def moi_nghe_doan(self, so_doan):
        """Nghe riêng một đoạn: playlist chỉ có đoạn đó nên hết là tự dừng.

        Cách này KHÔNG đụng vào bo_doc.py. Bo_doc vốn đọc hết playlist rồi
        dừng - cho nó playlist một đoạn là ra đúng hành vi "nghe hết đoạn thì
        dừng" mà đặc tả yêu cầu.
        """
        if not self._bo_mo_hinh.san_sang:
            return {"loi": "Mô hình chưa sẵn sàng"}
        n = int(so_doan)
        playlist, ban_do = self._dung_playlist([n])
        if not playlist:
            return {"loi": "Đoạn này không có chữ để đọc"}
        # Bỏ lượt nạp trước còn đang HẸN để nó khỏi tranh CPU với vòng đọc.
        # Cái đã gửi vào pool thì cứ để chạy nốt - vòng đọc sắp lấy đúng nó ra
        # dùng, huỷ đi là bắt dựng lại từ đầu.
        self._huy_hen_nap_truoc()
        self._nhuong_duong_phat()
        self._bo_doc.dat_playlist(playlist, self._cfg)
        self._playlist, self._doan_cua_mau = playlist, ban_do
        self._nghe_rieng = True
        self._bo_doc.phat()
        return None

    def moi_tam_dung(self):
        self._bo_doc.tam_dung()
        return None

    def moi_doc_tiep(self):
        if not self._bo_mo_hinh.san_sang:
            return None
        # Bỏ lượt nạp trước còn đang HẸN để nó khỏi tranh CPU với vòng đọc.
        # Cái đã gửi vào pool thì cứ để chạy nốt - vòng đọc sắp lấy đúng nó ra
        # dùng, huỷ đi là bắt dựng lại từ đầu.
        self._huy_hen_nap_truoc()
        self._nhuong_duong_phat()
        self._bo_doc.phat()
        return None

    def moi_dung(self):
        self._bo_doc.dung()
        return None

    def doi_giong(self, ma):
        """Đổi giọng xong thì nạp trước lại: cap_nhat_cfg vừa xoá sạch cache,
        không nạp lại là lần bấm Nghe kế tiếp phải chờ tổng hợp từ đầu."""
        kq = super().doi_giong(ma)
        self._nap_truoc_mau_dau()
        return kq

    def _day_mo_hinh(self, patch: dict):
        """Mô hình vừa sẵn sàng thì nạp trước ngay.

        Lúc mở chương trình, giao diện gửi văn bản sang trước khi mô hình kịp
        bật, nên _nap_truoc_mau_dau lần đó không làm gì được. Đây là nhịp thứ
        hai để bắt lại.
        """
        super()._day_mo_hinh(patch)
        if (patch or {}).get("model", {}).get("trangThai") == "san_sang":
            self._nap_truoc_mau_dau()

    def cua_so(self, hanh_dong):
        """Nút phóng to phải ĐO cửa sổ, đừng đoán.

        Bản cũ giữ một cờ `_phong_to` khởi tạo bằng True, nên lần bấm ĐẦU TIÊN
        lại là thu nhỏ - người dùng bấm nút hình vuông mong to ra thì thấy nó
        nhỏ đi. Tệ hơn: kéo cửa sổ bằng chuột xong thì cờ sai hẳn và nút đảo
        chiều lung tung.

        Đo bằng GetWindowRect của Windows: đang lấp gần kín vùng làm việc thì
        thu về cỡ vừa, còn lại thì phóng cho kín. Kéo tay kiểu gì nút cũng làm
        đúng cái người dùng đang nhìn thấy.

        Vẫn KHÔNG dùng maximize(): với cửa sổ không khung nó phủ luôn lên thanh
        tác vụ, che mất đồng hồ và nút Start.
        """
        if self._window is None or hanh_dong != "phong_to":
            return super().cua_so(hanh_dong)

        x, y, rong, cao = self._vung
        hien = self._do_cua_so()
        # Ngưỡng 24 px: cửa sổ vừa phóng có thể lệch vài pixel vì viền/DPI.
        dang_kin = hien is not None and hien[0] >= rong - 24 and hien[1] >= cao - 24

        if dang_kin:
            rong2, cao2 = min(1280, rong - 80), min(800, cao - 80)
            self._window.resize(rong2, cao2)
            self._window.move(x + (rong - rong2) // 2, y + (cao - cao2) // 2)
        else:
            self._window.resize(rong, cao)
            self._window.move(x, y)
        self._phong_to = not dang_kin
        return None

    # Tiêu đề cửa sổ, đúng chuỗi truyền cho webview.create_window trong
    # GiongViet.py. Để một chỗ duy nhất: hai hàm dưới đây đều dò cửa sổ theo
    # tên, đổi tên ở một nơi mà quên nơi kia là nút phóng to và kéo mép cùng
    # chết lặng, không báo lỗi gì.
    TEN_CUA_SO = "Giọng Việt"

    @classmethod
    def _tim_hwnd(cls):
        import ctypes
        return ctypes.windll.user32.FindWindowW(None, cls.TEN_CUA_SO)

    @classmethod
    def _do_cua_so(cls):
        """(rộng, cao) cửa sổ tính bằng PIXEL LOGIC, hoặc None nếu không hỏi được.

        PHẢI quy đổi DPI. GetWindowRect trả pixel VẬT LÝ, còn window.resize()
        nhận pixel LOGIC - đúng cái bẫy đã ghi trong CLAUDE.md. Máy chủ dự án
        chạy 125%, nên cửa sổ 1020x640 logic hiện ra 1275x800 vật lý; so thẳng
        hai con số ấy với nhau là lúc nào cũng thấy "đang kín" và nút phóng to
        đứng im. Đo được: bấm lần hai không nhúc nhích.
        """
        try:
            import ctypes
            from ctypes import wintypes
            hwnd = cls._tim_hwnd()
            if not hwnd:
                return None
            r = wintypes.RECT()
            ctypes.windll.user32.GetWindowRect(hwnd, ctypes.byref(r))
            ty_le = 1.0
            try:
                dpi = ctypes.windll.user32.GetDpiForWindow(hwnd)
                if dpi:
                    ty_le = dpi / 96.0
            except (OSError, AttributeError):
                pass          # Windows cũ không có hàm này; coi như 100%
            return (round((r.right - r.left) / ty_le),
                    round((r.bottom - r.top) / ty_le))
        except (OSError, AttributeError, ImportError):
            return None

    def _don_dep(self):
        # Hẹn giờ là luồng riêng: không huỷ thì đóng cửa sổ xong nó vẫn nổ và
        # gọi vào một Speaker đã tắt.
        self._huy_hen_nap_truoc()
        super()._don_dep()

    def moi_nghe_cau(self, cau):
        """Nghe thử một nội dung cụ thể bằng giọng đang dùng.

        Màn Từ điển phát âm cần nghe đúng cách đọc vừa gõ trước khi lưu. Vẫn
        đi qua BoNgheThu sẵn có nên không đẻ thêm nguồn phát tiếng nào.
        """
        if not str(cau or "").strip():
            return {"loi": "Chưa có chữ để nghe thử."}
        if not self._bo_mo_hinh.san_sang:
            return {"loi": "Giọng đọc đang được chuẩn bị, bạn chờ vài giây rồi bấm lại."}
        ma = self._cfg.get("vieneu_voice_id", "")
        # tam_dung() có thể chờ tới 2 giây. Trong lúc ấy người dùng đã bấm từ
        # khác hoặc bấm Dừng thì lượt này không được cất tiếng nữa.
        self._luot_nghe_cau += 1
        luot = self._luot_nghe_cau
        self._bo_doc.tam_dung()
        if luot == self._luot_nghe_cau:
            self._bo_nghe_thu.phat(self._cfg, ma, str(cau), self._loc_am)
        return {"ma": ma}

    _luot_nghe_cau = 0

    def _nghe_thu(self, ma):
        """Nghe thử mẫu giọng với đầy đủ bộ lọc âm thanh đang thiết lập."""
        if not self._bo_mo_hinh.san_sang:
            msg = "Mô hình giọng đọc đang khởi động, vui lòng chờ vài giây rồi thử lại."
            self._goi_js("window.gd.baoLoi", "Chưa sẵn sàng", msg)
            return {"loi": msg}
        self._bo_doc.tam_dung()
        self._bo_nghe_thu.phat(self._cfg, ma, loc=self._loc_am)
        return None

    def moi_dat_chinh_am(self, chinh):
        """Ba thanh Tốc độ · Cao độ · Âm lượng của hồ sơ đang dùng.

        Giao diện giữ ba con số ấy trong hoso-v2.json và gọi sang đây mỗi khi
        chúng đổi, cùng một lần lúc mở chương trình. Trước đây KHÔNG có đường
        này: kéo thanh thì con số được ghi xuống hồ sơ tử tế, mà tiếng phát ra
        không đổi một li - đúng nghĩa nút giả.

        Đổi ngay giữa lúc đang đọc cũng không sao: mẩu đang phát nghe hết bằng
        bộ lọc cũ, mẩu kế đã theo bộ mới. Dừng phát để áp cho đúng từ đầu thì
        người dùng mất chỗ đang nghe, đắt hơn nhiều so với một mẩu lệch.
        """
        self._chinh_am = dict(chinh or {})
        self._loc_am = am_thanh_loc.chuoi_loc(self._chinh_am)
        self._bo_doc.loc_am = self._loc_am
        return {"loc": self._loc_am, "moTa": am_thanh_loc.mo_ta(self._chinh_am)}

    def moi_dat_ngon_ngu(self, nguon="auto", dich="vi", vi_tri=None):
        """Cập nhật cấu hình ngôn ngữ nguồn và ngôn ngữ đích để tự động dịch và đọc."""
        s_nguon = str(nguon or "auto")
        s_dich = str(dich or "vi")
        if self._cfg.get("ngonNguNguon") == s_nguon and self._cfg.get("ngonNgu") == s_dich:
            return {"nguon": s_nguon, "dich": s_dich}

        self._cfg["ngonNguNguon"] = s_nguon
        self._cfg["ngonNgu"] = s_dich
        self._cfg["tuDongDich"] = True

        self._bo_doc.cap_nhat_cfg(self._cfg)
        # Dừng phát nếu đang chạy, nhưng BẢO TOÀN L1 RAM & L2 SSD cache (không xóa kho)
        self._bo_doc.dung(giu_vi_tri=False)
        self._trong_so_cache.clear()

        # Dựng lại toàn bộ playlist với bản dịch mới và tự động nạp trước tiêu điểm
        if self._loai_tai_lieu == "congduc" and self._records:
            # Cùng lý do với moi_dat_phong_cach: đổi ngôn ngữ không được biến
            # danh sách tên–số thành văn bản thường. Bản dịch do bộ đọc làm lúc
            # phát từng mẩu, không phụ thuộc loại tài liệu.
            self._dung_lai_playlist_moi()
            # Giữ chỗ giao diện đang chỉ: nó gửi vi_tri và KHÔNG gửi lại bài, nên
            # để index = 0 là màn hình chỉ đoạn 121 mà máy đọc từ người thứ nhất.
            # Danh sách tên–số: mẩu thứ n chính là đoạn thứ n.
            if vi_tri and self._playlist:
                self._bo_doc.index = min(max(int(vi_tri) - 1, 0),
                                         len(self._playlist) - 1)
        elif self._doan:
            if vi_tri:
                self.moi_dat_doan_giu_vi_tri(self._doan, vi_tri)
            else:
                self.moi_dat_doan(self._doan)
        return {"nguon": self._cfg["ngonNguNguon"], "dich": self._cfg["ngonNgu"]}

    def moi_thong_tin_cache(self):
        """Lấy thông tin dung lượng và số tệp cache âm thanh."""
        import DocCongDuc as engine
        return engine.Speaker.thong_tin_cache_dia()

    def moi_xoa_cache_dia(self):
        """Xóa sạch toàn bộ cache âm thanh (RAM và đĩa)."""
        if self._bo_doc.speaker is not None:
            self._bo_doc.speaker.xoa_kho(xoa_dia=True)
            self._trong_so_cache.clear()
        import DocCongDuc as engine
        return {"thanhCong": True, "thongBao": "Đã dọn sạch bộ nhớ đệm âm thanh!", "thongTin": engine.Speaker.thong_tin_cache_dia()}

    def moi_dat_phong_cach(self, ten_phong_cach):
        """Đặt phong cách đọc của VieNeu (Tự nhiên, Tin tức, Kể chuyện)."""
        if self._cfg.get("phong_cach") == ten_phong_cach:
            return {"phongCach": ten_phong_cach}
        import DocCongDuc as engine
        pc = engine.PHONG_CACH.get(ten_phong_cach)
        if pc:
            self._cfg["phong_cach"] = ten_phong_cach
            self._bo_doc.cap_nhat_cfg(self._cfg)
            if self._loai_tai_lieu == "congduc" and self._records:
                # Danh sách tên–số: dựng lại ĐÚNG LOẠI. moi_dat_doan_giu_vi_tri
                # đặt _loai_tai_lieu = "vanban", tức đổi phong cách là danh sách
                # thành văn bản thường.
                # Đang đọc thì đọc TIẾP từ chỗ đã giữ, như văn bản thường vẫn
                # làm: phong cách đổi ngay trên màn chính, người dùng thấy bộ
                # đọc, không có lý do để loa im.
                if self._dung_lai_playlist_moi() == "tam_dung":
                    self._bo_doc.phat()
            elif self._doan:
                self.moi_dat_doan_giu_vi_tri(self._doan)
        return {"phongCach": ten_phong_cach}

    def moi_dung_nghe_thu(self):
        """Tắt tiếng nghe thử giữa chừng.

        Api cũ không có cửa nào làm việc này: bản cũ chỉ dừng nghe thử khi
        người dùng bấm nghe thử giọng khác. Giao diện mới có nút bấm-lần-nữa-
        để-dừng nên cần đúng một lời gọi. KHÔNG phải nguồn phát mới - vẫn là
        BoNgheThu đã có, chỉ gọi hàm dung() sẵn có của nó.
        """
        self._luot_nghe_cau += 1
        self._bo_nghe_thu.dung()
        return None

    # ------------------------------------------------------------ khởi động

    def moi_khoi_dong_toan_dien(self):
        """Khởi động toàn diện siêu tốc 1-roundtrip: nạp nhanh giọng, hồ sơ, và trạng thái."""
        self._nap_giong_nhanh()
        if not self._bo_mo_hinh.san_sang and not self._bo_mo_hinh.loi:
            self._bo_mo_hinh.bat_dau()
        ds_giong = self.moi_danh_sach_giong()
        ho_so_data = ho_so_v2.doc()
        return {
            "giong": ds_giong.get("giong", []),
            "hoSo": ho_so_data,
            "vung": self._vung,
            "sanSang": self._bo_mo_hinh.san_sang
        }

    def moi_khoi_dong(self):
        self._nap_giong_nhanh()
        if not self._bo_mo_hinh.san_sang and not self._bo_mo_hinh.loi:
            self._bo_mo_hinh.bat_dau()
        return self.moi_danh_sach_giong()

    # ------------------------------------------------------------ nạp văn bản

    def moi_bat_keo_tha(self):
        """Bật đường hứng tệp thả. Gọi nhiều lần cũng được."""
        kho = _kho_tep_tha()
        if kho is None:
            return {"ok": False}
        kho["num_listeners"] = max(1, int(kho.get("num_listeners") or 0))
        return {"ok": True}

    def moi_mo_tep_tha(self, ten):
        """Mở tệp vừa được thả vào cửa sổ.

        Giao diện chỉ biết TÊN tệp. Đường dẫn lấy từ kho WebView2 vừa gửi sang,
        không nhận đường dẫn từ giao diện: nhờ vậy chỉ mở được đúng tệp người
        dùng vừa tự tay thả.
        """
        ten = str(ten or "")
        kho = _kho_tep_tha()
        duong = ""
        for muc in list(kho["paths"]) if kho else []:
            # Không dừng ở cái đầu: mục SAU mới là của lượt thả vừa rồi, mục
            # trước là đồ sót của một lượt thả dở. Gỡ hết để khỏi phình.
            if muc[0] == ten or urllib.parse.unquote(muc[0]) == ten:
                duong = muc[1]
                kho["paths"].remove(muc)
        if not duong:
            return {"loi": "Chưa lấy được tệp vừa thả. Hãy bấm Mở tệp rồi chọn "
                           "tệp đó."}
        p = Path(duong)
        if p.is_dir():
            return {"loi": "Bạn vừa thả một thư mục. Hãy thả từng tệp văn bản."}
        if p.suffix.lower() not in DUOI_THA_DUOC:
            return {"loi": f"Chưa đọc được loại tệp “{p.suffix or 'không có đuôi'}”. "
                           "Phần mềm mở được tệp .txt, .md, .docx, .xlsx và .csv."}
        try:
            return self.moi_doc_tep(str(p))
        except Exception as e:
            nhat_ky.ghi_loi(f"mở tệp thả {p.suffix}", e)
            return {"loi": "Tệp này bị hỏng hoặc đang có mật khẩu nên chưa mở "
                           "được."}

    def moi_dan_van_ban(self):
        """Ctrl+V — lấy văn bản từ clipboard, trả về mảng đoạn."""
        text = he_thong.doc_clipboard()
        if not (text or "").strip():
            return {"loi": "Clipboard đang trống. Hãy bôi đen văn bản ở nơi khác, "
                           "bấm Ctrl+C, rồi quay lại bấm Dán văn bản."}
        return {"ten": "Văn bản đã dán", "duongDan": "",
                "doan": van_ban_thanh_doan(text)}

    def moi_doc_bang_tam(self):
        """Chữ đang nằm trong bộ nhớ tạm, cho mục Dán ở menu Chỉnh sửa."""
        return he_thong.doc_clipboard() or ""

    def moi_mo_tep(self):
        """Mở hộp thoại chọn tệp, đọc .txt / .md / .csv / .docx / .xlsx."""
        chon = self._window.create_file_dialog(
            DIALOG_OPEN,
            file_types=("Tệp văn bản & Bảng tính (*.txt;*.md;*.docx;*.xlsx;*.xls;*.csv;*.tsv)", "Tất cả tệp (*.*)"))
        if not chon:
            return None
        return self.moi_doc_tep(chon[0])

    def moi_mo_google_docs(self, url):
        """Tải và đọc văn bản từ đường link Google Docs công khai."""
        url_str = str(url or "").strip()
        m = re.search(r'/document/d/([a-zA-Z0-9_-]+)', url_str)
        doc_id = m.group(1) if m else url_str
        if not doc_id:
            return {"loi": "Vui lòng nhập đường link Google Docs hợp lệ."}
        
        export_url = f"https://docs.google.com/document/d/{doc_id}/export?format=txt"
        try:
            req = urllib.request.Request(export_url, headers={"User-Agent": "Mozilla/5.0"})
            with urllib.request.urlopen(req, timeout=12) as resp:
                raw_bytes = resp.read()
                text = raw_bytes.decode("utf-8", errors="ignore")
        except Exception as e:
            return {"loi": f"Không tải được tài liệu Google Docs: {e}\n(Hãy đảm bảo tài liệu được chia sẻ ở chế độ 'Bất kỳ ai có link')."}
        
        if not text.strip():
            return {"loi": "Tài liệu Google Docs này đang trống."}
        
        return {"ten": f"Google Docs ({doc_id[:8]})", "duongDan": url_str,
                "doan": van_ban_thanh_doan(text)}

    def moi_tai_bang_tinh(self, nguon="", kieu=0, ten_sheet="", dong_tieu_de="Dòng 1"):
        """Tải và phân tích bảng tính thật từ Google Sheets (kieu=0/1) hoặc Tệp máy (kieu=2)."""
        nguon_str = str(nguon or "").strip()
        rows = []
        tep_path = ""
        sheet_list = []
        current_sheet = ""
        is_single_sheet = False
        
        def _decode_js_str(s: str) -> str:
            s1 = re.sub(r'\\x([0-9a-fA-F]{2})', lambda m: bytes([int(m.group(1), 16)]).decode('latin1'), s)
            try:
                return s1.encode('latin1').decode('utf-8')
            except Exception:
                return s1

        if kieu == 0 or kieu == 1:
            m_id = re.search(r'/spreadsheets/d/([a-zA-Z0-9_-]+)', nguon_str)
            if not m_id:
                return {"loi": "Đường link Google Sheet không hợp lệ. Ví dụ: https://docs.google.com/spreadsheets/d/..."}
            sheet_id = m_id.group(1)
            
            # 1. Lấy danh sách tab/sheet thật từ Google Sheet HTML view
            gid_map = {}
            try:
                view_url = f"https://docs.google.com/spreadsheets/d/{sheet_id}/htmlview"
                req_view = urllib.request.Request(view_url, headers={"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"})
                with urllib.request.urlopen(req_view, timeout=8) as resp:
                    html_view = resp.read().decode("utf-8", errors="ignore")
                
                # Mẫu 1: items.push({name: "...", pageUrl: "...gid=..."})
                p1 = re.findall(r'items\.push\(\{\s*name:\s*"([^"]+)",\s*pageUrl:\s*"([^"]+)"', html_view)
                for raw_name, page_url in p1:
                    clean_name = _decode_js_str(raw_name)
                    gid_m = re.search(r'gid(?:\\x3d|=)(\d+)', page_url)
                    gid = gid_m.group(1) if gid_m else "0"
                    if clean_name not in sheet_list:
                        sheet_list.append(clean_name)
                        gid_map[clean_name] = gid

                # Mẫu 2: JSON-like objects trong script
                if not sheet_list:
                    p2 = re.findall(r'\{[^{}]*?"name":\s*"([^"]+)"[^{}]*?"sheetId":\s*(\d+)', html_view)
                    for raw_name, gid in p2:
                        clean_name = _decode_js_str(raw_name)
                        if clean_name not in sheet_list:
                            sheet_list.append(clean_name)
                            gid_map[clean_name] = str(gid)

                # Mẫu 3: HTML thẻ tab truyền thống
                if not sheet_list:
                    p3 = re.findall(r'sheet-button-(\d+)[^>]*><a[^>]*>([^<]+)</a>', html_view)
                    for gid, name in p3:
                        name_clean = name.strip()
                        if name_clean not in sheet_list:
                            sheet_list.append(name_clean)
                            gid_map[name_clean] = str(gid)
            except Exception:
                pass
            
            # Không lấy được danh sách bảng thì chỉ còn cách gọi bảng theo TÊN;
            # gọi theo số là lấy nhầm bảng đầu mà vẫn tưởng đúng bảng đã chọn.
            goi_theo_ten = not sheet_list and bool(ten_sheet)
            if not sheet_list:
                sheet_list = [ten_sheet or "Sheet1"]
                gid_map[sheet_list[0]] = "0"
            
            # Khớp sheet cần tải (hỗ trợ không phân biệt hoa thường và không dấu)
            def _tim_sheet_va_gid(target_sheet: str) -> tuple:
                if not target_sheet and sheet_list:
                    return sheet_list[0], gid_map.get(sheet_list[0], "0")
                if target_sheet in gid_map:
                    return target_sheet, gid_map[target_sheet]
                import unicodedata
                def _slug(s):
                    return "".join(c for c in unicodedata.normalize("NFD", s.lower()) if unicodedata.category(c) != "Mn").replace("&", "va").replace(" ", "")
                t_slug = _slug(target_sheet)
                for s_name, s_gid in gid_map.items():
                    if _slug(s_name) == t_slug:
                        return s_name, s_gid
                for s_name, s_gid in gid_map.items():
                    if t_slug in _slug(s_name) or _slug(s_name) in t_slug:
                        return s_name, s_gid
                # Không có bảng tên ấy: đọc bảng đầu và báo ĐÚNG tên bảng đó. Trả lại
                # tên người dùng chọn là màn hình ghi một đằng, máy đọc một nẻo.
                return sheet_list[0], gid_map.get(sheet_list[0], "0")

            current_sheet, gid_val = _tim_sheet_va_gid(ten_sheet)
            gid_param = f"&gid={gid_val}"

            rows = []
            export_url = f"https://docs.google.com/spreadsheets/d/{sheet_id}/export?format=csv{gid_param}"
            try:
                if goi_theo_ten:
                    raise LookupError
                req = urllib.request.Request(export_url, headers={"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"})
                with urllib.request.urlopen(req, timeout=12) as resp:
                    raw_csv = resp.read().decode("utf-8", errors="ignore")
                reader = csv.reader(io.StringIO(cach_doc.bo_trang_web(raw_csv)))
                rows = [r for r in reader if any(str(cell).strip() for cell in r)]
            except Exception:
                rows = []

            if not rows and current_sheet:
                try:
                    gviz_url = f"https://docs.google.com/spreadsheets/d/{sheet_id}/gviz/tq?tqx=out:csv&sheet={urllib.parse.quote(current_sheet)}"
                    req = urllib.request.Request(gviz_url, headers={"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"})
                    with urllib.request.urlopen(req, timeout=8) as resp:
                        raw_csv = resp.read().decode("utf-8", errors="ignore")
                    reader = csv.reader(io.StringIO(cach_doc.bo_trang_web(raw_csv)))
                    rows = [r for r in reader if any(str(cell).strip() for cell in r)]
                except Exception:
                    pass

            if not rows:
                return {"loi": f"Không tải được dữ liệu bảng '{current_sheet}' từ Google Sheet.\n(Hãy đảm bảo trang tính đã được bật quyền xem công khai)."}
        else:
            tep_path = nguon_str
            if not tep_path:
                chon = self._window.create_file_dialog(
                    DIALOG_OPEN,
                    file_types=("Tệp bảng tính (*.xlsx;*.csv;*.tsv;*.txt)", "Tất cả tệp (*.*)"))
                if not chon:
                    return None
                tep_path = chon[0]
            elif not Path(tep_path).is_absolute():
                # Tệp mẫu đi kèm ghi bằng đường dẫn tương đối, tính từ thư mục
                # chương trình. KHÔNG viết cứng: bản .exe cài ở đâu cũng được.
                tep_path = str(engine.BASE_DIR / tep_path)
            if not Path(tep_path).is_file():
                # Tuyệt đối không lấy tệp mẫu thế vào: người dùng dời hay đổi tên
                # tệp của mình thì phải nói, không được đọc to tên người mẫu.
                return {"loi": f"Không tìm thấy tệp:\n{tep_path}\n"
                               "Tệp có thể đã bị dời chỗ hoặc đổi tên. Hãy bấm “Chọn tệp…”."}

            p = Path(tep_path)
            ext = p.suffix.lower()
            if ext in ('.xlsx', '.xlsm', '.xltx'):
                try:
                    import openpyxl
                    wb = openpyxl.load_workbook(tep_path, data_only=True, read_only=True)
                    sheet_list = list(wb.sheetnames)
                    
                    def _tim_sheet_excel(target_sheet: str):
                        if not target_sheet:
                            return sheet_list[0] if sheet_list else ""
                        if target_sheet in wb.sheetnames:
                            return target_sheet
                        import unicodedata
                        def _slug(s):
                            return "".join(c for c in unicodedata.normalize("NFD", s.lower()) if unicodedata.category(c) != "Mn").replace("&", "va").replace(" ", "")
                        t_slug = _slug(target_sheet)
                        for s_name in wb.sheetnames:
                            if _slug(s_name) == t_slug:
                                return s_name
                        for s_name in wb.sheetnames:
                            if t_slug in _slug(s_name) or _slug(s_name) in t_slug:
                                return s_name
                        return sheet_list[0] if sheet_list else ""

                    current_sheet = _tim_sheet_excel(ten_sheet)
                    ws = wb[current_sheet] if current_sheet in wb.sheetnames else wb.active
                    current_sheet = ws.title
                    rows = []
                    for r in ws.iter_rows(values_only=True):
                        row_vals = [cach_doc.o_excel(v) for v in r]
                        if any(row_vals):
                            rows.append(row_vals)
                    wb.close()
                except Exception as e:
                    return {"loi": f"Không đọc được tệp Excel .xlsx: {e}"}
            else:
                is_single_sheet = True
                sheet_list = [f"Tệp đơn ({p.name})"]
                current_sheet = sheet_list[0]
                try:
                    raw_text = cach_doc.giai_ma(p.read_bytes())
                    delim = '\t' if '\t' in raw_text and raw_text.count('\t') > raw_text.count(',') else (';' if raw_text.count(';') > raw_text.count(',') else ',')
                    reader = csv.reader(io.StringIO(raw_text), delimiter=delim)
                    rows = [r for r in reader if any(str(cell).strip() for cell in r)]
                except Exception as e:
                    return {"loi": f"Không mở được tệp bảng tính: {e}"}

        if not rows:
            return {"loi": "Bảng tính đang trống hoặc không có dòng dữ liệu nào."}

        # Xử lý theo Dòng tiêu đề được chọn
        if dong_tieu_de == "Dòng 2" and len(rows) > 1:
            headers = [str(c).strip() for c in rows[1]]
            data_rows = rows[2:]
        elif dong_tieu_de == "Dòng 3" and len(rows) > 2:
            headers = [str(c).strip() for c in rows[2]]
            data_rows = rows[3:]
        elif dong_tieu_de == "Không có dòng tiêu đề":
            max_c = max(len(r) for r in rows) if rows else 0
            headers = [""] * max_c      # doan_cot tự đặt "Cột A", "Cột B"…
            data_rows = rows
        else:
            headers = [str(c).strip() for c in rows[0]]
            data_rows = rows[1:]

        cols = cach_doc.doan_cot(headers)

        parsed_rows = []
        for r in data_rows:
            row_dict = {}
            for i, val in enumerate(r):
                if i < len(cols):
                    row_dict[cols[i]["letter"]] = str(val).strip()
            parsed_rows.append(row_dict)

        return {
            "thanhCong": True,
            "cols": cols,
            "rows": parsed_rows,
            "tongSo": len(data_rows),
            "nguon": tep_path if kieu == 2 else nguon_str,
            "sheets": sheet_list,
            "currentSheet": current_sheet,
            "isSingleSheet": is_single_sheet,
            "headRow": dong_tieu_de
        }

    def moi_doc_o_ghep(self, ds):
        """[[cách đọc, giá trị ô], …] -> [{noi, so, ngay}, …], đúng thứ tự gửi.

        Gửi cả loạt trong một lần gọi: mỗi ô một lượt qua cầu thì bảng 2.000
        dòng mất hàng phút.
        """
        ra = []
        for cach, gia_tri in (ds or []):
            ngay = cach_doc.ngay_cua(gia_tri)
            ra.append({
                "noi": cach_doc.doc_o(gia_tri, cach),
                "so": cach_doc.tri_so_tien(gia_tri),
                "ngay": ngay.isoformat() if ngay else "",
            })
        return ra

    # ------------------------------------------------------------ danh sách công đức

    def moi_mo_danh_sach(self):
        """Mở tệp danh sách tên và số tiền — chức năng gốc của chương trình.

        Khác hẳn mở văn bản thường: mỗi dòng là một người, engine dựng câu từ
        mẫu trong lời dẫn ("{ten}, {tien}."), chèn lời mở đầu / lời giữa / lời
        kết, và cứ mấy người thì nghỉ dài một nhịp. Toàn bộ phần khó đó đã nằm
        trong engine.build_playlist_congduc, ở đây chỉ nối vào.
        """
        chon = self._window.create_file_dialog(
            DIALOG_OPEN,
            file_types=("Tệp danh sách & Bảng tính (*.xlsx;*.csv;*.tsv;*.txt)", "Tất cả tệp (*.*)"))
        if not chon:
            return None
        return self.moi_doc_danh_sach(chon[0])

    def moi_doc_danh_sach(self, duong_dan):
        """Đọc một tệp danh sách. Tách riêng để kéo thả tệp cũng dùng lại được."""
        p = Path(duong_dan)
        try:
            records, canh_bao = engine.parse_data_file(p)
        except FileNotFoundError:
            return {"loi": f"Không tìm thấy tệp:\n{p}"}
        except OSError as e:
            return {"loi": f"Không mở được tệp: {e}"}
        if not records:
            return {"loi": "Tệp này không có dòng nào đọc được. Mỗi dòng cần "
                           "một tên, có thể kèm số tiền."}

        self._records, self._canh_bao = records, canh_bao
        self._loai_tai_lieu = "congduc"
        self._nap_noi_dung()          # lời dẫn đi theo hồ sơ đang mở
        self._trong_so_cache.clear()
        self._moc_phat = None

        self._playlist = engine.build_playlist_congduc(
            records, self._noidung, self._cfg, self._tudien)
        self._doan_cua_mau = list(range(1, len(self._playlist) + 1))
        self._doan = [{"kieu": self._kieu_doan(s), "chu": self._chu_doan(s)}
                      for s in self._playlist]
        self._bo_doc.dat_playlist(self._playlist, self._cfg)
        self._nghe_rieng = False
        self._nap_truoc_mau_dau()

        so_nguoi = sum(1 for r in records if r.get("kind") == "nguoi")
        return {"ten": p.name, "duongDan": str(p), "loai": "congduc",
                "doan": self._doan, "soNguoi": so_nguoi,
                "canhBao": list(canh_bao or [])}

    @staticmethod
    def _kieu_doan(seg) -> str:
        """Lời dẫn và tiêu đề hiện đậm như tiêu đề; tên người là dòng thường."""
        return "head" if seg.get("loai") in ("tieude", "mo_dau", "giua", "ket") \
            else "body"

    @staticmethod
    def _chu_doan(seg) -> str:
        """Chữ hiện lên màn hình cho một mẩu của danh sách.

        Với dòng người thì hiện TÊN VÀ SỐ TIỀN như trong tệp, không hiện câu
        engine đã dựng - người dùng đang dò theo danh sách của họ, thấy
        "Nguyễn Văn A, năm trăm nghìn đồng." thay vì "Nguyễn Văn A — 500.000"
        là mất dấu ngay.
        """
        rec = seg.get("rec")
        if rec and seg.get("loai") == "nguoi":
            tien = engine.format_money_for_display(rec.get("amount", ""))
            ten = str(rec.get("name", "")).strip()
            return f"{ten} — {tien}" if tien else ten
        if rec:
            return str(rec.get("name", "")).strip()
        return str(seg.get("text", "")).strip()

    def moi_doc_tep(self, duong_dan):
        """Đọc một tệp thành mảng đoạn. Tách riêng khỏi moi_mo_tep để kéo thả
        tệp vào cửa sổ cũng dùng lại được."""
        p = Path(duong_dan)
        try:
            if p.suffix.lower() == ".docx":
                import docx
                text = "\n".join(x.text for x in docx.Document(p).paragraphs)
            elif p.suffix.lower() in (".xlsx", ".xlsm", ".xltx"):
                import openpyxl
                wb = openpyxl.load_workbook(p, data_only=True, read_only=True)
                lines = []
                for ws in wb.worksheets:
                    for row in ws.iter_rows(values_only=True):
                        row_text = " ".join(str(cell).strip() for cell in row if cell is not None and str(cell).strip())
                        if row_text:
                            lines.append(row_text)
                wb.close()
                text = "\n".join(lines)
            else:
                text = p.read_text(encoding="utf-8-sig", errors="replace")
        except ImportError:
            return {"loi": "Chưa đọc được tệp định dạng này trên máy."}
        except OSError as e:
            return {"loi": f"Không mở được tệp: {e}"}
        return {"ten": p.name, "duongDan": str(p), "doan": van_ban_thanh_doan(text)}

    # ------------------------------------------------------------ dữ liệu cho giao diện

    def moi_danh_sach_giong(self):
        """Giọng THẬT trên máy, đổi sang hình dạng giao diện mới cần.

        Bản mock có sẵn tên đẹp (Ngọc Linh, Bình An…) nhưng đó là giọng tưởng
        tượng. Máy này cài giọng nào thì đọc bằng giọng đó.
        """
        ds = []
        for v in self._voices:
            ten = v["ten"]
            mo_ta = v.get("mo_ta", "")

            # du_lieu._tach_nhan_giong đã gói giới tính vào ngoặc sau tên
            # ("Phạm Tuyên (Nam)") và để vùng miền + phong cách ở mô tả
            # ("Miền Bắc · Phong cách tin tức"). Tách lại thành trường riêng để
            # giao diện xếp nhóm và sắp thứ tự được.
            m = re.search(r"\(([^)]+)\)\s*$", ten)
            gioi = m.group(1).strip() if m else ""
            ten_goc = re.sub(r"\s*\([^)]+\)\s*$", "", ten).strip()

            phan = [p.strip() for p in mo_ta.split("·") if p.strip()]
            vung = phan[0] if phan else ""
            tinh = " · ".join(phan[1:]) if len(phan) > 1 else ""

            ds.append({
                "ma": v["id"],
                "id": v["id"],
                "ten": ten,
                "ten_goc": ten_goc or ten,
                "gioi": gioi,
                "vung": vung,
                "tinh": tinh,
                "rieng": bool(v.get("rieng")),
                "ngon_ngu": v.get("ngon_ngu", "vi"),
                "da_ngon_ngu": bool(v.get("da_ngon_ngu", False)),
                "macDinh": v["id"] == self._tuy_chon.get("giong_mac_dinh"),
                "mo_ta": mo_ta,
                "ngan": mo_ta or (" · ".join(x for x in (gioi, vung, tinh) if x))
                        or ("Giọng của tôi" if v.get("rieng") else ""),
            })
        return {"giong": ds, "dangDung": self._cfg.get("vieneu_voice_id", "")}

    def moi_goi_y_xuat(self, ten_tep=""):
        """Gợi ý cho hộp thoại xuất, dựa trên playlist đang có."""
        goi = self.goi_y_xuat_file()
        if ten_tep:
            goi["ten"] = Path(ten_tep).stem or goi["ten"]
        goi["mo_ta"] = (f"{ten_tep or 'Văn bản'} · {len(self._doan)} đoạn · "
                        f"{self._cfg.get('vieneu_voice_id', '')}")
        # Ghi đè phần ước tính của lớp cha: ba kiểu tách của nó là của danh
        # sách công đức (một tệp / mỗi 20 mục / mỗi dòng), không phải ba kiểu
        # trong đặc tả màn hình 3.
        goi.update(self.moi_uoc_tinh_xuat("wav24"))
        # Danh sách tên–số có ba khoảng nghỉ riêng (trong dòng, giữa người, giữa
        # nhóm); một thanh "giữa các đoạn" đè lên là mất nhịp, nên không bày ra.
        goi["nghiDoan"] = (float(self._cfg.get("nghi_doan_vb", 0.70) or 0.70)
                           if self._loai_tai_lieu == "vanban" else None)
        return goi

    def moi_uoc_tinh_xuat(self, dinh_dang="wav16", tuy_chon=None):
        """Con số ước tính cho định dạng và lựa chọn đang có trên hộp xuất."""
        playlist, ban_do = self._mau_de_uoc_tinh()
        playlist = xuat_moi.ap_tuy_chon(playlist, ban_do, tuy_chon, THE_CAM_XUC)
        co_the = self._loai_tai_lieu == "vanban" and any(
            str((d or {}).get("the") or "").strip() in THE_CAM_XUC
            for d in self._doan)
        return {"tach": xuat_moi.uoc_tinh(
                    playlist, len(set(ban_do)) or 1, str(dinh_dang),
                    xuat_moi.giay_im_lang_dau(tuy_chon)),
                "coThe": co_the}

    def _mau_de_uoc_tinh(self):
        """Các mẩu của CẢ tài liệu, để ước tính.

        Vừa bấm nghe riêng một đoạn thì _playlist chỉ còn đúng đoạn ấy; lấy nó
        mà tính là báo cả bài dài chưa tới một câu. Không gọi moi_dat_doan để
        dựng lại: hàm ấy dừng đọc, mà mở hộp xuất thì không có lý do gì tắt loa.
        """
        if not self._nghe_rieng or self._loai_tai_lieu != "vanban":
            return self._playlist, self._doan_cua_mau
        playlist, ban_do = [], []
        for n, d in enumerate(self._doan, 1):
            goc = str((d or {}).get("chu", ""))
            if not goc.strip():
                continue
            for c in engine.tach_chunk(goc, self._cfg.get("so_ky_tu", 280)):
                playlist.append({"text": c["raw"],
                                 "nghi": self._tinh_khoang_nghi(c, self._cfg)})
                ban_do.append(n)
        return playlist, ban_do

    def moi_bat_dau_xuat(self, ten, thu_muc, tach, dinh_dang, tuy_chon=None):
        """Xuất thật. Trả về lỗi dạng chữ, hoặc None nếu đã bắt đầu chạy.

        Dừng vòng đọc trước khi chạy: Speaker chỉ có MỘT worker, để hai bên
        cùng xếp hàng thì cả hai cùng chậm gấp đôi, mà người dùng đang nhìn
        thanh tiến trình xuất nên tưởng máy treo.
        """
        if not self._playlist:
            return "Chưa có nội dung nào để xuất."
        if self._bo_xuat_moi.dang_chay:
            return "Đang xuất một tệp khác, xin đợi hoặc bấm Huỷ."
        if dinh_dang not in xuat_moi.DINH_DANG:
            return "Không hiểu định dạng được chọn."
        # Có chỉnh âm thì WAV 16 bit cũng phải qua ffmpeg, nên đừng chỉ nhìn
        # định dạng mà kết luận là không cần.
        can_ffmpeg = bool(xuat_moi.DINH_DANG[dinh_dang]["ma"]) or bool(self._loc_am)
        if can_ffmpeg and not xuat_moi.duong_ffmpeg(self._cfg).exists():
            # Thà nói thẳng còn hơn để người dùng nhìn thanh tiến trình chạy
            # hết rồi mới báo hỏng.
            return ("Máy thiếu ffmpeg nên chưa xuất được. Hãy chọn WAV 16 bit "
                    "và đưa ba thanh chỉnh về mặc định.") if self._loc_am else \
                   "Máy thiếu ffmpeg nên chỉ xuất được WAV 16 bit."

        self._nhuong_duong_phat()
        self._bo_doc.dung(giu_vi_tri=True)
        self._tuy_chon["thu_muc_xuat"] = thu_muc
        he_thong.luu_tuy_chon(self._tuy_chon)
        self._bo_xuat_moi.bat_dau(
            self._playlist, self._doan_cua_mau, self._cfg,
            str(ten), str(thu_muc), str(tach), str(dinh_dang), self._loc_am,
            # Chỉ gửi khi người dùng thật sự đổi gì trong hộp xuất.
            **({"tuy_chon": tuy_chon, "the_bo": THE_CAM_XUC} if tuy_chon else {}))
        return None

    def moi_huy_xuat(self):
        self._bo_xuat_moi.huy()
        return None

    def moi_luu_van_ban(self, ten_tep, noi_dung):
        """Ctrl+S — ghi văn bản ra đĩa, KHÔNG đè bản gốc của người dùng.

        Lần lưu đầu của mỗi tệp đẻ ra một bản đánh số kiểu Explorer
        ("thongbao (1).txt"); các lần sau ghi đè chính bản ấy, không thì soạn
        một buổi là thư mục đầy "(1) (2) (3)". luu_tep.py lo phần đó, đây chỉ
        cần nhớ tệp nào đã là bản của mình.

        Chỗ lưu: LUÔN là Tài liệu\\GiongViet, không phải cạnh tệp gốc. Lý do là
        bên Python không biết tệp gốc nằm đâu: WebView2 không cho biết đường
        dẫn thật của tệp kéo thả vào (đo ở phép thử mốc 0), và văn bản dán từ
        clipboard thì vốn chẳng có đường dẫn nào. Giao diện có giữ S.duongDanTep
        cho vài trường hợp mở tệp, nhưng nó không được gửi sang đây - muốn lưu
        cạnh tệp gốc thì phải gửi kèm, và đó là việc của lượt sau.
        """
        ten = str(ten_tep or "vanban.txt").strip() or "vanban.txt"
        if not Path(ten).suffix:
            ten += ".txt"
        # Đã lưu tệp này rồi thì ghi đè ĐÚNG bản mình đẻ ra lần trước, chứ
        # không phải tên gốc: truyền tên gốc vào là mỗi lần Ctrl+S lại né sang
        # một số mới, đúng cái luu_tep.py cố tránh.
        cu = self._da_luu.get(ten)
        dich = Path(cu) if cu else (luu_tep.thu_muc_mac_dinh() / Path(ten).name)
        try:
            that = luu_tep.luu(dich, str(noi_dung or ""), da_la_ban_cua_ta=bool(cu))
        except OSError as e:
            nhat_ky.ghi_loi(f"lưu văn bản {ten}", e)
            return None
        self._da_luu[ten] = str(that)
        return {"ten": that.name, "duongDan": str(that)}

    def moi_chia_tu(self, so_doan):
        """Chữ kèm mốc [b, e] của một đoạn, để tô chạy theo tiếng.

        Dùng chung _chia_tu với bản cũ nên hai giao diện tô giống hệt nhau.
        """
        n = int(so_doan)
        if not (0 < n <= len(self._doan)):
            return []
        return _chia_tu(str(self._doan[n - 1].get("chu", "")))

    def moi_trang_thai_dau(self):
        """Thông tin giao diện cần ngay lúc mở: giọng và tình trạng mô hình."""
        return {
            "giong": self._voices,
            "giongDangDung": self._cfg.get("vieneu_voice_id", ""),
            "moHinhSanSang": bool(self._bo_mo_hinh.san_sang),
            "moHinhLoi": self._bo_mo_hinh.loi or "",
        }

    # ------------------------------------------------------------ cài đặt

    # Mã vùng biên của Windows. Gửi đúng mã là hệ điều hành tự lo phần kéo:
    # bám con trỏ, vẽ khung xem trước, tôn trọng min_size, snap ra mép màn
    # hình. Tự tính bằng JS thì mất hết những thứ đó và kéo lúc nào cũng giật.
    VIEN = {"trai": 10, "phai": 11, "tren": 12, "trentrai": 13, "trenphai": 14,
            "duoi": 15, "duoitrai": 16, "duoiphai": 17}

    def moi_keo_vien(self, ma):
        """Bắt đầu kéo đổi cỡ cửa sổ từ một mép hoặc góc.

        Cửa sổ dựng frameless nên không có viền sẵn để kéo. Giao diện tự vẽ
        tám dải mỏng ở mép; chạm vào dải nào thì gọi sang đây, rồi chuyển tiếp
        cho Windows đúng như khi người dùng kéo viền của một cửa sổ bình thường.

        PHẢI GẮN LUỒNG TRƯỚC — chỗ này đã hỏng suốt và không ai thấy.

        Đo được (2026-08-13): pywebview chạy mỗi lời gọi js_api trên một luồng
        riêng — luồng 35884, trong khi luồng UI của cửa sổ là 26696. Mà
        ReleaseCapture() theo tài liệu Win32 chỉ giải phóng chuột CỦA LUỒNG
        GỌI NÓ. Gọi từ luồng js_api thì nó không đụng được vào con chuột mà
        WebView2 đang giữ ở luồng UI, nên WM_NCLBUTTONDOWN có gửi sang cũng vô
        ích: vòng kéo của Windows không nhận được chuyển động chuột nào.

        AttachThreadInput ghép hai luồng dùng chung trạng thái bàn phím/chuột,
        lúc ấy ReleaseCapture mới với tới. Chủ dự án đã kéo thử hai cách cạnh
        nhau: cách cũ không nhúc nhích, cách này kéo được cả bốn mép và bốn góc.

        SendMessageW chứ không PostMessageW: phải vào vòng kéo NGAY trong lúc
        hai luồng còn đang gắn nhau. Nó chặn đến khi người dùng buông chuột —
        không sao, vì mỗi lời gọi js_api có luồng riêng.
        """
        vung = self.VIEN.get(str(ma or ""))
        if vung is None or self._window is None:
            return None
        try:
            import ctypes
            u = ctypes.windll.user32
            hwnd = self._tim_hwnd()
            if not hwnd:
                return None
            tid_ui = u.GetWindowThreadProcessId(hwnd, None)
            tid_js = ctypes.windll.kernel32.GetCurrentThreadId()
            u.AttachThreadInput(tid_js, tid_ui, True)
            try:
                u.ReleaseCapture()
                u.SendMessageW(hwnd, 0x00A1, vung, 0)   # WM_NCLBUTTONDOWN
            finally:
                # Gỡ trong finally: bỏ sót một lần là luồng js_api ấy chết đi
                # mà trạng thái input hai luồng vẫn còn dính vào nhau.
                u.AttachThreadInput(tid_js, tid_ui, False)
        except (OSError, AttributeError, ImportError):
            return None
        return None

    def moi_cua_so_kin(self):
        """Cửa sổ đang lấp kín vùng làm việc chưa — để nút đổi icon cho đúng."""
        hien = self._do_cua_so()
        if hien is None:
            return False
        _x, _y, rong, cao = self._vung
        return hien[0] >= rong - 24 and hien[1] >= cao - 24

    def moi_cai_dat(self):
        """Màn hình 6.

        Truyền ĐÚNG loại tài liệu đang mở để cai_dat.du_lieu lọc nhóm "Cách
        đọc" cho khớp: mỗi thiết lập trong đó thuộc về MỘT loại hồ sơ, bày mục
        của loại khác ra là bẫy - người dùng đổi nó rồi không thấy gì xảy ra.

        Bản trước gõ cứng "vanban" kèm lý do "bản mới chưa có chế độ công
        đức". Lý do đó ĐÃ SAI: moi_mo_tep đặt self._loai_tai_lieu = "congduc"
        rồi gọi thẳng engine.build_playlist_congduc. Hậu quả đo được: mở một
        danh sách công đức thì hai thiết lập của chính nó - "Nhấn mạnh dòng có
        số lớn" và "Số người mỗi nhóm" - bị ẩn mất, trong khi engine vẫn đang
        dùng chúng để quyết định chỗ nghỉ dài.
        """
        return cai_dat.du_lieu(self._cfg, self._tuy_chon,
                               self._loai_tai_lieu or "vanban", "")

    def moi_dat_cai_dat(self, khoa, gia_tri):
        """Đổi một thiết lập rồi trả bảng đã cập nhật.

        Chỉ nhận các khoá thuộc CÁCH ĐỌC. Màu nền và cỡ chữ do giao diện tự
        giữ trong hoso-v2.json - gửi sang đây nữa là hai nơi cùng nhớ một thứ,
        và có ngày chúng lệch nhau.
        """
        cho_phep = {"doc_so_bang_chu", "bo_markdown", "nhan_manh_tien"}
        # Khóa SỐ: phạm vi lấy từ du_lieu.THANH_TRUOT chứ không gõ lại ở đây.
        # Kẹp hai đầu trước khi ghi: giá trị tới từ trình duyệt, tin thẳng là có ngày
        # so_nguoi_nhom = 0 rồi `stt % 0` ném ZeroDivisionError giữa lúc đang đọc.
        so_nguyen = khoa_so_nguyen()

        if khoa in so_nguyen:
            nho, lon = so_nguyen[khoa]
            try:
                moi = max(nho, min(lon, int(float(gia_tri))))
            except (TypeError, ValueError):
                return None
            if moi == self._cfg.get(khoa):
                return self.moi_cai_dat()
            self._cfg[khoa] = moi
            engine.save_config(self._cfg)
            self._bo_doc.cap_nhat_cfg(self._cfg)
            # Dựng lại playlist: số này quyết định chỗ chèn nghỉ dài, mà chỗ nghỉ
            # được chèn ngay lúc DỰNG playlist chứ không phải lúc phát. Không dựng
            # lại thì đổi xong phải đóng mở lại tệp mới thấy tác dụng.
            return self._bang_cai_dat_sau_khi_doi(self._dung_lai_playlist_moi())

        so_thuc = khoa_so_thuc()
        if khoa in so_thuc:
            nho, lon = so_thuc[khoa]
            try:
                moi = round(max(nho, min(lon, float(gia_tri))), 3)
            except (TypeError, ValueError):
                return None
            # So sanh co SAI SO: 0.1+0.2 trong dau may khong bang 0.3, nen so
            # thang bang == la co luc tuong gia tri doi trong khi khong, roi
            # dung lai playlist vo co giua luc nguoi ta dang nghe.
            if abs(moi - float(self._cfg.get(khoa) or 0.0)) < 1e-9:
                return self.moi_cai_dat()
            self._cfg[khoa] = moi
            engine.save_config(self._cfg)
            self._bo_doc.cap_nhat_cfg(self._cfg)
            return self._bang_cai_dat_sau_khi_doi(self._dung_lai_playlist_moi())

        if khoa not in cho_phep:
            return None
        moi = bool(gia_tri)
        if moi == bool(self._cfg.get(khoa)):
            return self.moi_cai_dat()
        self._cfg[khoa] = moi
        engine.save_config(self._cfg)
        self._bo_doc.cap_nhat_cfg(self._cfg)
        # KHÔNG gọi moi_dat_doan ở đây. Hàm đó đặt _loai_tai_lieu = "vanban" và
        # xóa _records, nên đang mở một danh sách công đức mà gạt một công tắc
        # trong màn Cài đặt là tài liệu ÂM THẦM biến thành văn bản thường:
        # mất nhóm, mất lời dẫn, và chính hai mục của công đức biến khỏi màn
        # hình họ đang đứng. _dung_lai_playlist_moi() rẽ nhánh đúng loại.
        return self._bang_cai_dat_sau_khi_doi(self._dung_lai_playlist_moi())

    def _bang_cai_dat_sau_khi_doi(self, viec_doc):
        """Trả bảng mới kèm việc đã xảy ra với lượt đọc để
        giao diện nói cho người dùng biết vì sao loa im."""
        return dict(self.moi_cai_dat(), docDaDung=viec_doc)

    def moi_xem_dat_lai(self):
        """Những mục "Cách đọc" đang khác mặc định, để hỏi trước khi đặt lại."""
        return cai_dat.khac_mac_dinh(self._cfg, self._loai_tai_lieu or "vanban")

    def moi_dat_lai_cai_dat(self):
        """Đưa các mục "Cách đọc" đang bày trên màn về mặc định của chương trình.

        KHÔNG đụng giọng đọc, thư mục xuất hay khoá dịch thuật.
        """
        khac = self.moi_xem_dat_lai()
        if not khac:
            return self.moi_cai_dat()
        for m in khac:
            self._cfg[m["khoa"]] = m["giaTri"]
        engine.save_config(self._cfg)
        self._bo_doc.cap_nhat_cfg(self._cfg)
        return self._bang_cai_dat_sau_khi_doi(self._dung_lai_playlist_moi())

    def moi_chon_thu_muc_xuat(self):
        """Mở hộp thoại chọn thư mục xuất mặc định."""
        chon = self._window.create_file_dialog(DIALOG_FOLDER)
        if not chon:
            return None
        self._tuy_chon["thu_muc_xuat"] = str(chon[0])
        he_thong.luu_tuy_chon(self._tuy_chon)
        return self.moi_cai_dat()

    # ------------------------------------------------------------ từ điển phát âm

    def moi_tu_dien(self, tim=""):
        """Màn hình 5. Api cũ đã có sẵn tu_dien.du_lieu, dùng lại nguyên."""
        return tu_dien.du_lieu(self._tudien, str(tim or ""))

    def _luu_tu_dien(self, tim=""):
        """Ghi từ điển rồi dựng lại playlist theo ĐÚNG loại tài liệu đang mở.

        Bản của lớp cha đọc lại tệp danh sách từ đĩa theo mô hình một tài liệu,
        tức dạy máy một chữ là playlist đang nghe bị thay bằng tài liệu khác.
        """
        engine.luu_tudien(engine.TUDIEN_FILE, self._tudien)
        viec_doc = self._dung_lai_playlist_moi()
        return dict(self.moi_tu_dien(tim), docDaDung=viec_doc)

    def them_tu(self, tu, doc, tim=""):
        loi = tu_dien.loi_muc(tu, doc)
        if loi:
            return {"loi": loi}
        return super().them_tu(tu, doc, tim)

    def moi_khoi_phuc_tu_dien(self, tu, tim=""):
        """Lấy lại một mục có sẵn đã lỡ xoá."""
        tu = str(tu or "").strip()
        if tu not in engine.TUDIEN_MAC_DINH or tu in self._tudien:
            return None
        self._tudien[tu] = engine.TUDIEN_MAC_DINH[tu]
        return self._luu_tu_dien(str(tim or ""))

    def moi_chon_nhap_tu_dien(self):
        """Chọn tệp CSV hai cột rồi trả bảng XEM TRƯỚC. Chưa ghi gì cả."""
        self._cho_nhap_tu_dien = []
        chon = self._window.create_file_dialog(
            DIALOG_OPEN,
            file_types=("Tệp CSV hai cột (*.csv;*.tsv;*.txt)", "Tất cả tệp (*.*)"))
        if not chon:
            return None
        try:
            hang = tu_dien.doc_tep_hai_cot(chon[0])
        except ValueError as e:
            return {"loi": str(e)}
        except OSError as e:
            nhat_ky.ghi_loi("nhập từ điển từ CSV", e)
            return {"loi": "Không mở được tệp này. Tệp có đang mở ở chương trình khác không?"}
        self._cho_nhap_tu_dien = hang
        return dict(tu_dien.xem_nhap(self._tudien, hang), ten=Path(chon[0]).name)

    def moi_nhap_tu_dien(self, ghi_de=False, tim=""):
        """Ghi các dòng vừa xem trước. Mục trùng CHỈ bị đổi khi ghi_de."""
        # So lại với từ điển lúc NÀY, không tin bảng đã xem từ trước.
        xem = tu_dien.xem_nhap(self._tudien, getattr(self, "_cho_nhap_tu_dien", []))
        them = [m for m in xem["muc"] if m["trangThai"] == "moi"]
        doi = [m for m in xem["muc"] if m["trangThai"] == "trung"] if ghi_de else []
        self._cho_nhap_tu_dien = []
        if not them and not doi:
            return dict(self.moi_tu_dien(tim), them=0, doi=0)
        for m in them + doi:
            self._tudien[m["tu"]] = m["doc"]
        return dict(self._luu_tu_dien(str(tim or "")), them=len(them), doi=len(doi))

    def moi_sua_tu_dien(self, viec, tu, doc="", tu_cu="", tim=""):
        """Thêm / sửa / xoá một mục, rồi trả về bảng đã cập nhật.

        Gộp ba việc vào một cửa vì cả ba đều kết thúc giống hệt nhau: ghi
        tudien.ini, dựng lại playlist (cách đọc vừa đổi phải nghe thấy ngay),
        rồi trả bảng mới. Tách ba đường là ba chỗ phải nhớ làm đủ ba bước.
        """
        viec = str(viec or "")
        tu = str(tu or "").strip()
        doc = str(doc or "").strip()
        tu_cu = str(tu_cu or "").strip()
        tim = str(tim or "")
        doc_cu = self._tudien.get(tu, "")

        if viec in ("them", "sua"):
            # Sửa cách đọc của một mục đang có thì không soi lại vế trái.
            loi = (tu_dien.loi_cach_doc(doc) if viec == "sua" and tu in self._tudien
                   else tu_dien.loi_muc(tu, doc))
            if loi:
                return {"loi": loi}
        if viec == "sua" and tu_cu and tu != tu_cu and tu in self._tudien:
            return {"loi": f"Từ “{tu}” đã có trong từ điển, đọc là “{doc_cu}”. "
                           "Hãy sửa ở dòng đó."}

        if viec == "xoa":
            if tu not in self._tudien:
                return None
            kq = self.xoa_tu(tu, tim)
        elif viec == "sua":
            if not tu or not doc:
                return None
            kq = self.sua_tu(tu_cu or tu, tu, doc, tim)
        elif viec == "them":
            if not tu or not doc:
                return None
            if tu in self._tudien:
                # Thêm chữ đã có thì coi như sửa - đỡ bắt người dùng tự nhớ
                # mình đã dạy máy chữ này chưa.
                kq = self.sua_tu(tu, tu, doc, tim)
            else:
                kq = self.them_tu(tu, doc, tim)
        else:
            return None

        # Dựng lại playlist nằm trong _luu_tu_dien: cách đọc đổi thì chuỗi
        # engine đọc cũng đổi. KHÔNG gọi moi_dat_doan ở đây - nó biến danh sách
        # công đức đang mở thành văn bản thường.
        if kq is not None and viec == "them" and doc_cu and doc_cu != doc:
            kq["docCu"] = doc_cu
        return kq

    # ------------------------------------------------------------ thư viện giọng

    def moi_thu_vien_giong(self, dang_dung=""):
        """Số liệu cho màn hình 4.

        `dang_dung` do giao diện gửi sang chứ không lấy từ cfg: ở bản mới mỗi
        HỒ SƠ giữ giọng riêng của nó, còn cfg chỉ là giọng của lần phát gần
        nhất. Lấy nhầm cfg là thẻ "Đang dùng" sáng ở giọng khác với giọng cột
        phải đang ghi.
        """
        if not self._voices:
            self._nap_giong_nhanh()
        kq = thu_vien_giong.du_lieu(self._voices, str(dang_dung or ""))
        for g in kq["cuaToi"] + kq["coSan"]:
            g["macDinh"] = g["id"] == self._tuy_chon.get("giong_mac_dinh")
        return kq

    # ------------------------------------------------------------ soát văn bản

    def moi_soat(self):
        """Số liệu cho màn hình 2. Soát lại mỗi lần mở - văn bản có thể vừa
        được sửa bằng Tìm-thay-thế."""
        # Đang nghe riêng một đoạn thì _playlist chỉ còn đoạn ấy: so cả bài với
        # nó là mọi đoạn khác hiện ra "máy đọc thành" chuỗi rỗng.
        playlist, ban_do = self._playlist, self._doan_cua_mau
        if self._nghe_rieng and self._loai_tai_lieu == "vanban":
            playlist, ban_do = self._dung_playlist(range(1, len(self._doan) + 1))
        return soat_moi.du_lieu(self._doan, playlist, ban_do,
                                self._tudien, self._cfg)

    def moi_chu_y(self, doan):
        """Chỗ cần chú ý của văn bản ĐƯỢC ĐƯA VÀO, cho thẻ ở cột phải.

        Không đọc cũng không đổi bài máy đọc đang giữ, nên gọi lúc nào cũng
        được, kể cả giữa lúc đang phát.
        """
        return soat_moi.chu_y(doan, self._tudien, self._cfg.get("so_ky_tu", 280))

    def moi_dat_quy_tac(self, khoa, bat):
        """Bật/tắt một quy tắc chuẩn hoá.

        Chỉ nhận đúng các khoá mà soat_moi khai là đổi được - giao diện gửi
        khoá lạ thì bỏ qua chứ không ghi bừa vào cấu hình.
        """
        cho_phep = {q["congTac"] for q in soat_moi.QUY_TAC if q["congTac"]}
        if khoa not in cho_phep:
            return None
        self._cfg[khoa] = bool(bat)
        # Đổi cách chuẩn hoá là chuỗi engine đọc cũng khác - dựng lại playlist
        # rồi trả số liệu mới, không thì tab 2 vẫn hiện bản cũ.
        self._dung_lai_ca_bai()
        return self.moi_soat()

    # ------------------------------------------------------------ hồ sơ bản mới

    def moi_doc_ho_so(self):
        """Hồ sơ đã lưu lần trước, hoặc None nếu máy này chưa từng lưu.

        None KHÔNG phải lỗi: lần chạy đầu tiên thì giao diện dựng bốn hồ sơ
        mẫu như trước.
        """
        kq = ho_so_v2.doc()
        if kq and isinstance(kq, dict) and "hoSo" in kq:
            idx = kq.get("dangDung", 0)
            if isinstance(kq["hoSo"], list) and 0 <= idx < len(kq["hoSo"]):
                chinh = (kq["hoSo"][idx] or {}).get("chinh") or {}
                self.moi_dat_chinh_am(chinh)
        return kq

    def moi_luu_ho_so(self, du_lieu):
        """Ghi hồ sơ, tab, ba thanh điều chỉnh và thẻ cảm xúc xuống đĩa.

        Đi thẳng vào hoso-v2.json. Không dùng lại đường của Api cũ: đường đó
        ghi đè hoso.json và cauhinh.ini của bản anh đang dùng hằng ngày, và
        toàn bộ đường đó đã bị khoá lại - xem giaodien_moi/khoa_du_lieu.py.
        """
        return ho_so_v2.luu(du_lieu)

    def moi_luu_cau_hinh_khoa(self, khoa, gia_tri):
        """Lưu một khoá cấu hình vào CONFIG_FILE (ví dụ API key)."""
        import configparser
        import DocCongDuc as engine
        try:
            cfg = configparser.ConfigParser(interpolation=None)
            noi_dung = engine.doc_tep_cau_hinh(engine.CONFIG_FILE)
            if noi_dung:
                try:
                    cfg.read_string(noi_dung)
                except configparser.Error:
                    pass
            if not cfg.has_section("DichThuat"):
                cfg.add_section("DichThuat")
            cfg.set("DichThuat", str(khoa), str(gia_tri or ""))
            
            import io
            buf = io.StringIO()
            cfg.write(buf)
            engine.ghi_tep_cau_hinh(engine.CONFIG_FILE, buf.getvalue())
            return {"thanhCong": True}
        except Exception as e:
            return {"loi": str(e)}

    def moi_kiem_tra_api_dich(self, loai, api_key):
        """Kiểm tra kết nối và tính hợp lệ của API Key dịch thuật thật 100%."""
        from src.core import dich_thuat
        return dich_thuat.kiem_tra_api_key(loai, api_key)

    def moi_mo_lien_ket(self, url):
        """Mở liên kết web trên trình duyệt mặc định của hệ thống."""
        import webbrowser
        try:
            webbrowser.open(str(url or "").strip())
            return {"thanhCong": True}
        except Exception as e:
            return {"loi": str(e)}

    # ------------------------------------------------------------ dịch vị trí

    def _day(self, patch: dict):
        """Chặn giữa đường đẩy trạng thái, dịch vị trí playlist -> SỐ ĐOẠN.

        BoDoc đếm theo mẩu trong playlist. Giao diện đếm theo đoạn. Một đoạn
        dài bị cắt làm ba mẩu thì BoDoc báo pos 5, 6, 7 mà giao diện vẫn phải
        sáng đúng một đoạn. Dịch ở đây, một chỗ duy nhất.

        Gửi kèm `tu`/`den`: phần chữ mà MẨU NÀY đọc, tính theo tỉ lệ trong
        đoạn. Giao diện tô đúng khúc đó với đúng thời lượng WAV của nó, thay vì
        chia đều cả đoạn.
        """
        if isinstance(patch, dict) and "pos" in patch:
            patch = dict(patch)
            i = int(patch["pos"]) - 1
            if 0 <= i < len(self._doan_cua_mau):
                n = self._doan_cua_mau[i]
                patch["doan"] = n
                patch.update(self._pham_vi_mau(i, n))
            patch["ngheRieng"] = self._nghe_rieng
            self._cap_nhat_tre(patch)
            if patch.get("thoiLuong"):
                patch["treMs"] = self._tre_ms
        super()._day(patch)

    def _cap_nhat_tre(self, patch: dict):
        """Tự đo khoảng loa còn im, bằng chính nhịp đi của vòng đọc.

        bo_doc đẩy gói kèm thoiLuong NGAY TRƯỚC khi gọi speaker.play, mà play
        thì chặn đến lúc phát xong, rồi mới nghỉ và đẩy gói của mẩu kế. Nên:

            phát thật = t(mẩu kế) - t(mẩu này) - nghỉ
            trễ       = phát thật - thoiLuong

        ffplay chạy với -autoexit nên nó thoát ngay khi hết audio; vì thế toàn
        bộ phần dôi ra nằm ở ĐẦU, lúc loa còn im. Đó đúng là khoảng chữ phải
        đứng đợi.

        Đo bằng chính máy đang chạy nên tự hợp với máy yếu, máy mạnh, và với
        cả lúc máy đang bận việc khác.
        """
        pos = int(patch.get("pos", 0))
        if patch.get("thoiLuong"):
            self._moc_phat = (time.time(), pos, float(patch["thoiLuong"]),
                              self._nghi_cua_mau(pos))
            return
        moc = self._moc_phat
        if not moc or pos != moc[1] + 1:
            return
        self._moc_phat = None
        tre = ((time.time() - moc[0]) - moc[3] - moc[2]) * 1000
        if not TRE_THAP_NHAT_MS <= tre <= TRE_CAO_NHAT_MS:
            return
        self._tre_da_do.append(tre)
        del self._tre_da_do[:-SO_LAN_NHO_TRE]
        self._tre_ms = int(statistics.median(self._tre_da_do))

    def _nghi_cua_mau(self, pos: int) -> float:
        seg = self._playlist[pos - 1] if 0 < pos <= len(self._playlist) else {}
        try:
            return float(seg.get("nghi", 0) or 0)
        except (TypeError, ValueError):
            return 0.0

    def _pham_vi_mau(self, i: int, so_doan: int) -> dict:
        """Tỉ lệ [tu, den] của mẩu thứ i trong đoạn số `so_doan`, khoảng 0..1.

        Trả rỗng khi không tính được - giao diện hiểu là "tô cả đoạn", đúng
        như hành vi cũ, chứ không tô sai chỗ.
        """
        seg = self._playlist[i] if 0 <= i < len(self._playlist) else None
        d = self._doan[so_doan - 1] if 0 < so_doan <= len(self._doan) else None
        if not seg or not d or "tu" not in seg:
            return {}
        chu = str(d.get("chu", ""))
        if not chu:
            return {}

        trong_so = self._trong_so_doc(so_doan, chu)
        if trong_so:
            # PHẢI đo bằng cùng thước với `trongSo`. Giao diện đặt mốc từng chữ
            # theo trọng số âm tiết, nên phạm vi mẩu cũng phải tính theo âm
            # tiết. Trộn hai thước - phạm vi theo ký tự, mốc chữ theo âm tiết -
            # là chữ nhảy sai chỗ đúng bằng khoảng chênh giữa hai thước; đo
            # được 1,07 giây ngay ở chữ đầu mẩu.
            mau = self._mau_cua_doan(so_doan)
            truoc = 0
            for s in mau:
                if s is seg:
                    break
                truoc += len(str(s.get("goc", "")).split())
            rong = len(str(seg.get("goc", "")).split())
            tong = sum(trong_so)
            if tong > 0 and truoc + rong <= len(trong_so):
                tu = sum(trong_so[:truoc]) / tong
                den = sum(trong_so[:truoc + rong]) / tong
                return {"tu": round(max(0.0, min(1.0, tu)), 6),
                        "den": round(max(tu, min(1.0, den)), 6),
                        "trongSo": trong_so}

        # Không có trọng số thì cả hai bên cùng dùng thước ký tự.
        dai = len(chu)
        tu = max(0.0, min(1.0, seg["tu"] / dai))
        den = max(tu, min(1.0, seg["den"] / dai))
        return {"tu": round(tu, 6), "den": round(den, 6)}

    def _trong_so_doc(self, so_doan: int, chu: str) -> list:
        """Mỗi chữ hiển thị đọc ra bao nhiêu ÂM TIẾT - trọng số để tô.

        Chia đều theo ký tự hiển thị là sai gốc: "31/8/2026" chỉ 9 ký tự mà
        đọc thành "ngày ba mươi mốt tháng tám năm hai nghìn không trăm hai mươi
        sáu". Chữ ấy phải được tô lâu hơn hẳn chữ bên cạnh.

        Đếm ÂM TIẾT chứ không đếm ký tự: tiếng Việt đọc từng âm tiết một, nên
        số âm tiết bám sát thời gian đọc hơn nhiều.
        """
        cu = self._trong_so_cache.get(so_doan)
        if cu is not None:
            return cu
        ra = []
        for seg in self._mau_cua_doan(so_doan):
            ra.extend(self._am_tiet_tung_chu(str(seg.get("goc", ""))))
        # Số phần tử phải khớp số chữ của đoạn, không thì giao diện bỏ qua và
        # quay về chia đều. Thà chia đều còn hơn gán nhầm trọng số chữ này cho
        # chữ kia - lệch kiểu đó nhìn còn khó chịu hơn.
        if len(ra) != len(chu.split()):
            ra = []
        self._trong_so_cache[so_doan] = ra
        return ra

    def _mau_cua_doan(self, so_doan: int) -> list:
        return [s for j, s in enumerate(self._playlist)
                if j < len(self._doan_cua_mau) and self._doan_cua_mau[j] == so_doan]

    def _am_tiet_tung_chu(self, mau: str) -> list:
        """Âm tiết của từng chữ trong một mẩu, đo bằng cách chuẩn hoá TIỀN TỐ.

        Không chuẩn hoá từng chữ rời: ngữ cảnh đổi hẳn cách đọc. Đo thật trên
        "tổng đài 1900 6868." - cả câu engine đọc "Một chín không không, Sáu
        tám sáu tám" (8 âm tiết, đúng kiểu số điện thoại), tách rời từng chữ
        thì ra "một nghìn chín trăm" + "sáu nghìn tám trăm sáu mươi tám" (11
        âm tiết, sai hẳn). Chuẩn hoá dồn từ đầu mẩu rồi lấy phần chênh giữa hai
        bước liên tiếp thì ngữ cảnh còn nguyên.

        Mẩu tối đa vài chục chữ nên số lần chuẩn hoá vẫn nhỏ, và kết quả được
        nhớ lại theo đoạn.
        """
        tu = mau.split()
        if not self._can_dem_ky(mau):
            # Đường nhanh: tiếng Việt mỗi chữ đúng một âm tiết. Mẩu không có số
            # và không đụng từ điển thì chuẩn hoá chẳng đổi gì, khỏi phải hỏi
            # engine. Đo được: đoạn 624 chữ tốn 973 ms nếu hỏi engine từng bước,
            # mà đó là thời gian nằm chắn ngay trên đường đẩy gói tin.
            return [1] * len(tu)

        ra, truoc = [], 0
        for k in range(1, len(tu) + 1):
            doc = engine.chuan_hoa_van_ban(
                so_dien_thoai.chuan_hoa(" ".join(tu[:k])), self._tudien, self._cfg)
            n = len(doc.split())
            # Thêm một chữ có khi làm engine đọc lại phần trước theo kiểu khác
            # (bốn số rời thành số điện thoại) và tổng âm tiết TỤT xuống. Ép
            # không giảm, không thì mốc tô chạy giật lùi.
            ra.append(max(1, n - truoc))
            truoc = max(truoc, n)
        return ra

    def _can_dem_ky(self, mau: str) -> bool:
        """Mẩu này có gì đọc ra dài hơn chính nó không?

        Chỉ hai thứ làm chữ nở ra: CHỮ SỐ ("2/9" thành "ngày hai tháng chín")
        và mục trong từ điển người dùng ("TP.HCM" thành "Thành phố Hồ Chí
        Minh"). Không có cả hai thì mỗi chữ đúng một âm tiết.
        """
        if any(c.isdigit() for c in mau):
            return True
        if not self._tudien:
            return False
        thap = mau.lower()
        return any(k.lower() in thap for k in self._tudien)

    # ------------------------------------------------------------ dịch thuật & đa ngôn ngữ

    def moi_nhan_dien_ngon_ngu(self, text=""):
        """Tự động nhận diện ngôn ngữ của tài liệu."""
        try:
            from src.core import dich_thuat
            if not text and self._doan:
                text = " ".join([str(d.get("chu", "")) for d in self._doan[:3]])
            ma = dich_thuat.nhan_dien_ngon_ngu_nhanh(text or "")
            return {"ma": ma}
        except Exception:
            return {"ma": "vi"}

    def moi_dich_van_ban(self, text="", src="auto", tgt="en", the_loai=""):
        """Dịch văn bản qua Neural Engine."""
        try:
            from src.core import dich_thuat
            det, trans = dich_thuat.dich_cau_neural(text or "", src=src or "auto", tgt=tgt or "en")
            return {"nguon": det, "dich": trans}
        except Exception as e:
            return {"nguon": src, "dich": text or "", "loi": str(e)}

    def moi_dich_toan_bo_van_ban(self, src="auto", tgt="en", the_loai=""):
        """Dịch toàn bộ danh sách đoạn đang mở sang ngôn ngữ đích."""
        try:
            from src.core import dich_thuat
            if not self._doan:
                return {"soDoan": 0, "doanDich": []}
            ra = []
            for d in self._doan:
                chu = str(d.get("chu", "") or "")
                if not chu.strip():
                    ra.append({"kieu": d.get("kieu", "p"), "chu": "", "goc": ""})
                    continue
                det, trans = dich_thuat.dich_cau_neural(chu, src=src or "auto", tgt=tgt or "en")
                ra.append({
                    "kieu": d.get("kieu", "p"),
                    "chu": trans,
                    "goc": chu,
                    "the": d.get("the", ""),
                })
            return {"soDoan": len(ra), "doanDich": ra, "tgt": tgt}
        except Exception as e:
            return {"soDoan": 0, "doanDich": [], "loi": str(e)}

    def moi_cap_nhat_da_ngu_giong(self, g_id, da_ngon_ngu, ngon_ngu="vi", ds_ngon_ngu=None):
        """Bật/tắt cờ đa ngôn ngữ hoặc gán danh sách ngôn ngữ cho giọng riêng."""
        try:
            ds = engine.doc_ds_giong_rieng()
            for g in ds:
                if g.get("id") == g_id:
                    g["da_ngon_ngu"] = bool(da_ngon_ngu)
                    g["ngon_ngu"] = str(ngon_ngu or "vi")
                    if ds_ngon_ngu is not None:
                        g["ds_ngon_ngu"] = list(ds_ngon_ngu)
                    break
            engine.luu_ds_giong_rieng(ds)
            return {"thanhCong": True, "id": g_id, "daNgonNgu": bool(da_ngon_ngu), "ngonNgu": str(ngon_ngu or "vi")}
        except Exception as e:
            return {"thanhCong": False, "loi": str(e)}

    def moi_doi_ten_giong(self, g_id, ten):
        """Đổi tên HIỂN THỊ của một giọng riêng. Mã giọng giữ nguyên nên hồ sơ
        nào đang dùng giọng này không phải sửa gì."""
        ten = " ".join(unicodedata.normalize("NFC", str(ten or "")).split())
        if not ten:
            return {"loi": "Tên giọng đang để trống. Hãy gõ một tên."}
        if len(ten) > 60:
            return {"loi": "Tên dài quá. Hãy rút gọn còn tối đa 60 chữ cái."}
        if self._dang_nhan_ban:
            # Engine giữ bản danh sách đọc từ lúc bắt đầu nhân bản rồi ghi đè cả
            # tệp khi xong: đổi tên giữa chừng là bị ghi lùi về tên cũ.
            return {"loi": "Máy đang nhân bản một giọng khác. Chờ xong rồi hãy đổi tên."}
        try:
            ds = engine.doc_ds_giong_rieng()
            muc = next((g for g in ds if g["id"] == g_id), None)
            if muc is None:
                return {"loi": "Không tìm thấy giọng này trong máy nữa."}
            khac = [g["ten"] for g in ds if g["id"] != g_id]
            khac += [v["ten"] for v in self._voices if not v.get("rieng")]
            if ten.casefold() in (str(t).casefold() for t in khac):
                return {"loi": f"Đã có giọng tên “{ten}”. Hãy chọn tên khác."}
            muc["ten"] = ten
            engine.luu_ds_giong_rieng(ds)
        except Exception as e:
            nhat_ky.ghi_loi("đổi tên giọng riêng", e)
            return {"loi": "Chưa lưu được tên mới. Hãy thử lại."}
        # Dựng lại đúng một mục, KHÔNG gọi _nap_giong: hàm ấy chờ mô hình.
        for i, v in enumerate(self._voices):
            if v["id"] == g_id:
                self._voices[i] = {**v, **du_lieu.danh_sach_giong(
                    [{"id": g_id, "ten": ten, "ngon_ngu": v.get("ngon_ngu", "vi"),
                      "da_ngon_ngu": v.get("da_ngon_ngu", False)}])[0]}
        return {"thanhCong": True, "ten": ten}

    def moi_luu_ban_sao_mau(self, g_id):
        """Chép tệp mẫu của một giọng riêng ra chỗ người dùng chọn."""
        muc = next((g for g in engine.doc_ds_giong_rieng() if g["id"] == g_id), None)
        nguon = Path(muc["file"]) if muc else None
        if nguon is None or not nguon.is_file():
            return {"loi": "Không tìm thấy tệp mẫu của giọng này trên máy."}
        ten = re.sub(r'[\\/:*?"<>|]+', " ", muc["ten"]).strip(" .") or "giong"
        chon = self._window.create_file_dialog(
            DIALOG_SAVE, save_filename=f"{ten}.wav",
            file_types=("Tệp âm thanh (*.wav)",))
        if not chon:
            return {"huy": True}
        dich = Path(chon if isinstance(chon, str) else chon[0])
        try:
            if dich.resolve() != nguon.resolve():
                shutil.copyfile(nguon, dich)
        except OSError as e:
            nhat_ky.ghi_loi("lưu bản sao tệp mẫu", e)
            return {"loi": "Chưa ghi được tệp vào chỗ vừa chọn. Hãy chọn thư mục khác."}
        return {"thanhCong": True, "ten": dich.name, "thuMuc": str(dich.parent)}

    def moi_dat_giong_mac_dinh(self, g_id):
        """Giọng cho các hồ sơ TẠO MỚI. Mã rỗng là bỏ chọn."""
        g_id = str(g_id or "")
        if g_id and not any(v["id"] == g_id for v in self._voices):
            return {"loi": "Không tìm thấy giọng này trong máy nữa."}
        self._tuy_chon["giong_mac_dinh"] = g_id
        he_thong.luu_tuy_chon(self._tuy_chon)
        return {"thanhCong": True}

    def xoa_giong(self, ma):
        if self._dang_nhan_ban:
            return {"loi": "Máy đang nhân bản một giọng khác. Chờ xong rồi hãy xoá."}
        kq = super().xoa_giong(ma)
        # _nap_giong phải chờ mô hình; mô hình chưa sẵn thì nó giữ danh sách cũ,
        # và giọng vừa xoá còn nằm lại như thể chưa xoá.
        self._voices = [v for v in self._voices if v["id"] != ma]
        # Mã rieng_00N được cấp lại cho giọng nhân bản sau, nên không được để
        # mã cũ nằm lại: giọng mới sẽ thành mặc định mà không ai chọn.
        if self._tuy_chon.get("giong_mac_dinh") == ma:
            self._tuy_chon["giong_mac_dinh"] = ""
            he_thong.luu_tuy_chon(self._tuy_chon)
        return kq

    def moi_phan_tich_file_am_thanh(self, duong_dan):
        """Phân tích chất lượng âm thanh, SNR, VAD, Golden Window và waveform peaks cho Studio."""
        from src.core.chuan_hoa_am_thanh import phan_tich_chat_luong_am_thanh
        try:
            p = Path(duong_dan)
            if not p.exists():
                return {"thanhCong": False, "loi": f"Không tìm thấy tệp: {duong_dan}"}
            return phan_tich_chat_luong_am_thanh(p)
        except Exception as e:
            return {"thanhCong": False, "loi": str(e)}

    def moi_nghe_thu_doan_cat(self, duong_dan, start_sec, end_sec):
        """Cắt thử một đoạn âm thanh và phát nghe thử tức thì."""
        from src.core.chuan_hoa_am_thanh import cat_va_chuan_hoa_wav
        try:
            p = Path(duong_dan)
            if not p.exists():
                return {"thanhCong": False, "loi": "Không tìm thấy tệp"}
            # Tệp tạm phải nằm ở chỗ CHẮC CHẮN ghi được. Thư mục chương trình
            # không phải chỗ đó: bản .exe cài trong Program Files là chỉ-đọc.
            temp_wav = Path(tempfile.gettempdir()) / "giongviet_nghe_thu_doan_cat.wav"
            cat_va_chuan_hoa_wav(p, temp_wav, float(start_sec or 0), float(end_sec or 8))
            self._bo_nghe_thu.dung()
            cfg_nghe = dict(self._cfg)
            speaker = engine.Speaker(cfg_nghe)
            self._bo_nghe_thu._speaker = speaker

            # Đường dừng thật là _bo_nghe_thu.dung() -> speaker.stop(), và nó
            # với tới được speaker nhờ dòng gán ngay trên. play() vẫn cần một
            # Event để giữ đúng chữ ký, nhưng không ai set nó cả - đừng cất giữ
            # rồi tưởng là có thêm một đường dừng nữa.
            #
            # shutdown() trong finally: trước đây mỗi lần bấm nút này bỏ lại hai
            # luồng nạp trước cùng một kho âm, không bao giờ được thu hồi.
            du_lieu = temp_wav.read_bytes()

            def _phat():
                try:
                    speaker.play(du_lieu, threading.Event())
                finally:
                    speaker.shutdown()

            threading.Thread(target=_phat, daemon=True).start()
            return {"thanhCong": True}
        except Exception as e:
            return {"thanhCong": False, "loi": str(e)}

    def nhan_ban_giong(self, ten, duong_dan, start_sec=None, end_sec=None, da_ngon_ngu=False, ngon_ngu="vi"):
        """Khởi chạy quy trình nhân bản giọng riêng Studio ngầm với đoạn cắt tối ưu."""
        if self._dang_nhan_ban:
            return None
        self._dang_nhan_ban = True
        threading.Thread(
            target=self._nhan_ban_nen_studio,
            args=(ten, duong_dan, start_sec, end_sec, da_ngon_ngu, ngon_ngu),
            daemon=True
        ).start()
        return None

    def _nhan_ban_nen_studio(self, ten, duong_dan, start_sec, end_sec, da_ngon_ngu, ngon_ngu):
        try:
            engine.tao_giong_rieng(
                ten, duong_dan,
                bao_tien_do=lambda m: self._goi_js("window.gd.tienDoGiong", str(m)),
                start_sec=float(start_sec) if start_sec is not None else None,
                end_sec=float(end_sec) if end_sec is not None else None,
                da_ngon_ngu=bool(da_ngon_ngu),
                ngon_ngu=str(ngon_ngu or "vi")
            )
        except Exception as e:
            self._goi_js("window.gd.giongLoi", str(e))
            return
        finally:
            self._dang_nhan_ban = False
        self._nap_giong()
        self._day({"thuVien": self._du_lieu_thu_vien()})
        self._goi_js("window.gd.giongXong", ten)
