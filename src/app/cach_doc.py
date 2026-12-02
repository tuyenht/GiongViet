# -*- coding: utf-8 -*-
"""Đổi MỘT Ô của bảng tính thành lời, theo «Cách đọc» người dùng chọn cho cột.

Nguyên tắc chung: không chắc thì trả nguyên văn. Ô "2 chỉ vàng" nằm trong cột
tiền mà đọc thành "hai đồng" thì tệ hơn nhiều so với đọc y nguyên chữ trong ô.

Phép đổi số, tiền, ngày, tên là của engine — ở đây chỉ lo việc nhận ra ô nào
thật sự là số, tiền, ngày rồi mới giao cho nó. Từ điển phát âm CỐ Ý không áp ở
bước này: câu ghép xong còn đi qua chuan_hoa_van_ban, áp hai lần là sai.
"""
import datetime
import re
import unicodedata

import DocCongDuc as engine

from . import so_dien_thoai

# Trên mức này number_to_vietnamese không có tên hàng và ném IndexError.
TRAN_SO = 10 ** 12

_TIEN = re.compile(
    r"\d[\d.,]*\s*(?:tỷ|tỉ|triệu|tr|củ|nghìn|ngàn|k)?\s*(?:đồng|đ|vnđ|vnd|₫)?",
    re.I)
_DUOI_TIEN = re.compile(
    r"\s*(tỷ|tỉ|triệu|tr|củ|nghìn|ngàn|k)?\s*(đồng|đ|vnđ|vnd|₫)?\s*", re.I)
_CO_DON_VI = re.compile(r"tỷ|tỉ|triệu|tr|củ|nghìn|ngàn|k", re.I)
_THAP_PHAN = re.compile(r"(\d+)[.,](\d{1,2})")
_PHAN_CACH = re.compile(r"\d{1,3}([.,])\d{3}(?:\1\d{3})*")
_GIO = r"(?:[ T]+\d{1,2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:\s*[AP]M)?)?"
_NGAY_VN = re.compile(r"(\d{1,2})[/.\-](\d{1,2})[/.\-](\d{4}|\d{2})" + _GIO, re.I)
_NGAY_ISO = re.compile(r"(\d{4})[/\-](\d{1,2})[/\-](\d{1,2})" + _GIO, re.I)
_THANG_NAM = re.compile(r"(\d{1,2})[/\-](\d{4})")
_NGAY_THANG = re.compile(r"(\d{1,2})[/\-](\d{1,2})")


def _bo_phan_le_khong(s: str) -> str:
    """"2.500.000,00" và "500000.0" là số nguyên, chỉ viết kèm phần lẻ bằng 0."""
    m = re.fullmatch(r"(\d{1,3}(?:([.,])\d{3})(?:\2\d{3})*)([.,])0{1,2}", s)
    if m and m.group(2) != m.group(3):
        return m.group(1)
    m = re.fullmatch(r"(\d+)[.,]0{1,2}", s)
    return m.group(1) if m else s


def _so_viet_gon(chu: str) -> str:
    """Chữ số đã bỏ dấu phân cách nghìn, hoặc rỗng nếu không phải số nguyên."""
    so = _bo_phan_le_khong(chu)
    if so.isdigit() or _PHAN_CACH.fullmatch(so):
        so = re.sub(r"\D", "", so)
        return so if int(so) < TRAN_SO else ""
    return ""


def tri_so_tien(chu):
    """Số tiền trong ô, hoặc None nếu ô không hẳn là một khoản tiền."""
    s = str(chu or "").strip()
    if not _TIEN.fullmatch(s):
        return None
    m = re.match(r"[\d.,]+", s)
    so = _bo_phan_le_khong(m.group(0).rstrip(".,"))
    duoi = s[m.end():]
    la_nguyen = so.isdigit() or _PHAN_CACH.fullmatch(so)
    if not la_nguyen and not (_THAP_PHAN.fullmatch(so) and _CO_DON_VI.search(duoi)):
        return None
    # "2.000.000 triệu" là gõ nhầm; parse_money của engine bỏ chữ triệu đi. Đọc
    # lên loa thì không được tự đoán như thế — để nguyên văn cho người soát.
    if _PHAN_CACH.fullmatch(so) and _CO_DON_VI.search(duoi):
        return None
    # Tách đơn vị khỏi ký hiệu tiền trước khi giao cho engine. parse_money đòi
    # ranh giới từ sau đơn vị, nên "500kđ" bị bỏ mất chữ k và đọc thành "năm
    # trăm đồng" — sai một nghìn lần, trên loa, trước mặt người góp.
    tach = _DUOI_TIEN.fullmatch(duoi)
    if tach:
        duoi = (tach.group(1) or "") + (" đ" if tach.group(2) else "")
    try:
        n = engine.parse_money(so + duoi)
    except ValueError:
        return None
    return n if n < TRAN_SO else None


def ngay_cua(chu):
    """datetime.date của ô, hoặc None nếu ô không ghi đủ một ngày có thật."""
    s = str(chu or "").strip()
    m = _NGAY_ISO.fullmatch(s)
    if m:
        nam, thang, ngay = (int(x) for x in m.groups())
    else:
        m = _NGAY_VN.fullmatch(s)
        if not m:
            return None
        ngay, thang, nam = (int(x) for x in m.groups())
        if nam < 100:
            nam += 2000
    try:
        return datetime.date(nam, thang, ngay)
    except ValueError:
        return None


def _doc_tien(s):
    n = tri_so_tien(s)
    return s if n is None else engine.number_to_vietnamese(n) + " đồng"


def _doc_ngay(s):
    d = ngay_cua(s)
    if d:
        return engine._doi_ngay_thang(f"{d.day}/{d.month}/{d.year}")
    m = _THANG_NAM.fullmatch(s)
    if m and 1 <= int(m.group(1)) <= 12:
        return f"tháng {int(m.group(1))} năm {m.group(2)}"
    if _NGAY_THANG.fullmatch(s):
        return engine._doi_ngay_thang(s.replace("-", "/"))
    return s


def _doc_so(s):
    so = _so_viet_gon(s)
    return engine.number_to_vietnamese(int(so)) if so else s


def _tung_chu_so(s):
    if so_dien_thoai.la_so_dien_thoai(s) and not re.search(r"[^\d+.\-\s]", s):
        doc = so_dien_thoai.doc_so(s)
        if doc:
            # Nằm GIỮA câu ghép: dấu chấm ngắt nhịp của số điện thoại mà để
            # nguyên là câu bị cắt đôi ngay trong con số.
            return doc.replace(". ", ", ").lower()
    ra = re.sub(r"(?<=\d)[.\-\s]+(?=\d)", "", s)
    ra = re.sub(r"[0-9]", lambda m: " " + so_dien_thoai.CHU_SO[m.group(0)] + " ", ra)
    return re.sub(r"\s+", " ", ra).strip()


def _doc_thap_phan(s):
    m = re.fullmatch(r"([0-9]+)[.,]([0-9]+)", s)
    if not m or int(m.group(1)) >= TRAN_SO:
        return _doc_so(s)
    le = m.group(2).rstrip("0")
    nguyen = engine.number_to_vietnamese(int(m.group(1)))
    if not le:
        return nguyen
    return f"{nguyen} phẩy {' '.join(so_dien_thoai.CHU_SO[c] for c in le)}"


def _doc_ten(s):
    if s.isupper() and engine._la_ten_nguoi_toan_hoa(s):
        s = " ".join(w.capitalize() for w in s.split())
    return engine.normalize_name(s, {})


CACH = {
    "Tên riêng": _doc_ten,
    "Số tiền": _doc_tien,
    "Ngày tháng": _doc_ngay,
    "Số đếm": _doc_so,
    "Số điện thoại": _tung_chu_so,
    "Thập phân": _doc_thap_phan,
}


def doc_o(gia_tri, cach) -> str:
    """Lời đọc của một ô. Cách lạ hoặc ô không hợp kiểu thì trả nguyên văn."""
    goc = "" if gia_tri is None else str(gia_tri)
    s = re.sub(r"\s+", " ", unicodedata.normalize("NFC", goc)).strip()
    ham = CACH.get(str(cach or ""))
    if not s or ham is None:
        return s
    return ham(s) or s


# -------------------------------------------------------------- đoán vai trò cột

# (các từ khoá, biến, cách đọc). Xếp từ hẹp đến rộng: "Số điện thoại" phải được
# nhận ra trước khi chữ "số" hay chữ "tên" kịp giành mất.
_BANG_DOAN = [
    (("điện thoại", "sđt", "số liên hệ", "hotline", "phone", "mobile"),
     "", "Số điện thoại"),
    (("điểm", "điểm trung bình", "điểm tb", "score", "gpa"), "", "Thập phân"),
    (("tên", "họ", "họ và tên", "họ tên", "người", "phật tử", "học sinh", "khách",
      "chủ hộ", "name", "student", "customer", "member"), "{ten}", "Tên riêng"),
    (("tiền", "công đức", "ủng hộ", "học phí", "viện phí", "mức",
      "thanh toán", "amount", "fee", "cost", "price", "money", "total"),
     "{sotien}", "Số tiền"),
    (("địa chỉ", "quê", "nơi ở", "pháp danh", "lớp", "phòng", "đơn vị", "địa điểm",
      "số nhà", "state", "address", "city", "class", "location", "level", "home"),
     "{diachi}", "Tên riêng"),
    (("ngày", "thời gian", "năm", "tháng", "hạn", "date", "time", "year", "month"),
     "{ngay}", "Ngày tháng"),
    (("stt", "số", "mã", "id", "no", "index", "code"), "{so}", "Số đếm"),
    (("ghi chú", "thành tích", "nội dung", "major", "activity", "note", "gender",
      "extracurricular"), "{ghichu}", "Đọc thường"),
]
_TEN_BIEN = {"{ten}": "Tên người", "{sotien}": "Số tiền", "{diachi}": "Địa chỉ",
             "{ngay}": "Ngày tháng", "{so}": "Số thứ tự", "{ghichu}": "Ghi chú"}


def _co_tu(tieu_de: str, tu: str) -> bool:
    """Tìm nguyên từ. Tìm chuỗi con thì "Học lực" chứa "họ" nên thành cột tên."""
    if tu.isascii() and len(tu) >= 4:
        return tu in tieu_de
    return re.search(rf"(?<!\w){re.escape(tu)}(?!\w)", tieu_de) is not None


def ten_bien(tieu_de: str) -> str:
    """"Số quyết định" -> "{soquyetdinh}"."""
    s = unicodedata.normalize("NFD", str(tieu_de or "").lower()).replace("đ", "d")
    s = re.sub(r"[^a-z0-9]", "", s)
    return "{" + (s or "cot") + "}"


def chu_cot(i: int) -> str:
    """0 -> A, 25 -> Z, 26 -> AA, 51 -> AZ, 52 -> BA."""
    return (chr(64 + i // 26) if i >= 26 else "") + chr(65 + i % 26)


def doan_cot(tieu_de: list) -> list:
    """Đoán «Dùng làm» và «Cách đọc» cho từng cột. Mỗi biến chỉ cấp cho MỘT cột."""
    ra, da_dung = [], set()
    for i, h in enumerate(tieu_de[:702]):
        letter = chu_cot(i)
        dau = unicodedata.normalize("NFC", str(h or "").strip()) or f"Cột {letter}"
        use, var, read = "Bỏ qua", "", "Đọc thường"
        for tu_khoa, bien, cach in _BANG_DOAN:
            if any(_co_tu(dau.lower(), t) for t in tu_khoa):
                var, read = bien, cach
                if not var or var in da_dung:
                    goc, k = ten_bien(dau), 2
                    var = goc
                    while var in da_dung:
                        var, k = f"{goc[:-1]}{k}}}", k + 1
                use = f"{_TEN_BIEN[var]} {var}" if var in _TEN_BIEN \
                    else f"Dùng trong câu {var}"
                break
        if var:
            da_dung.add(var)
        ra.append({"letter": letter, "head": dau, "use": use,
                   "varName": var, "read": read})
    return ra


# ---------------------------------------------------------- đọc tệp bảng tính

def o_excel(v) -> str:
    """Giá trị ô Excel -> đúng chữ người ta thấy trong bảng.

    openpyxl trả ngày thành datetime và số tiền thành float: str() thẳng ra
    "2026-08-15 00:00:00" với "500000.0", hiện lên màn hình không ai nhận ra.
    """
    if v is None:
        return ""
    if isinstance(v, datetime.datetime):
        co_gio = v.hour or v.minute or v.second
        return v.strftime("%d/%m/%Y %H:%M" if co_gio else "%d/%m/%Y")
    if isinstance(v, datetime.date):
        return v.strftime("%d/%m/%Y")
    if isinstance(v, datetime.time):
        return v.strftime("%H:%M")
    if isinstance(v, float) and abs(v) < 1e15:
        # Ô công thức mang sai số dấu phẩy động: 0.1*3*1e6 ra 300000.00000000006.
        # Excel hiện 300.000; đưa nguyên chuỗi kia cho máy đọc là đọc ra một
        # dãy chữ số vô nghĩa. Giữ 15 chữ số CÓ NGHĨA (sai số nằm ở chữ số thứ
        # 16-17), không làm tròn theo số lẻ: số lớn thì sai số cũng lớn theo.
        gon = format(v, ".15g")
        if "e" in gon or "E" in gon:
            gon = format(float(gon), ".12f")
        if "." in gon:
            gon = gon.rstrip("0").rstrip(".")
        return gon if gon not in ("-0", "") else "0"
    return str(v).strip()


def giai_ma(du_lieu: bytes) -> str:
    """Chữ của tệp CSV, không để rơi ký tự nào.

    Giải mã kiểu bỏ qua lỗi thì tệp Excel xuất ra bảng mã Windows mất sạch dấu
    tiếng Việt mà vẫn "mở được" — người nghe mới là người phát hiện.
    """
    if du_lieu.startswith((b"\xff\xfe", b"\xfe\xff")):
        return du_lieu.decode("utf-16", errors="replace")
    for ma in ("utf-8-sig", "cp1258", "cp1252"):
        try:
            return du_lieu.decode(ma)
        except UnicodeDecodeError:
            continue
    return du_lieu.decode("latin-1")


def bo_trang_web(chu: str) -> str:
    """Bảng riêng tư thì Google trả TRANG ĐĂNG NHẬP thay cho dữ liệu, kèm mã
    thành công. Không lọc ra là máy đọc to từng dòng mã của trang ấy."""
    dau = chu.lstrip("\ufeff \r\n\t")[:15].lower()
    return "" if dau.startswith(("<!doctype", "<html", "<head")) else chu
