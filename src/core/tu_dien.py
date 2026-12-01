# -*- coding: utf-8 -*-
"""Dữ liệu cho màn hình Từ điển phát âm.

Từ điển là bảng phẳng: chữ trong văn bản -> cách đọc. Bản thiết kế gốc có
thêm cột "Phạm vi" (áp cho danh sách công đức hay cho văn bản), nhưng
tudien.ini không có chỗ chứa thông tin đó và engine áp chung cho cả hai chế
độ - dựng cột ấy là bày ra một ô chọn không đổi được gì.
"""

import csv
import io
import re
import unicodedata
from pathlib import Path

import DocCongDuc as engine


def _la_mac_dinh(tu: str) -> bool:
    return tu in engine.TUDIEN_MAC_DINH


def _bo_dau(chu: str) -> str:
    """Bỏ dấu để tìm kiếm. Người lớn tuổi gõ không dấu là chuyện thường,
    bắt gõ đúng dấu mới ra kết quả thì coi như không có ô tìm."""
    tach = unicodedata.normalize("NFD", (chu or "").lower())
    return "".join(c for c in tach
                   if unicodedata.category(c) != "Mn").replace("đ", "d")


def du_lieu(tudien: dict, tim: str = "") -> dict:
    tu_khoa = _bo_dau((tim or "").strip())

    muc = []
    for tu in sorted(tudien, key=str.lower):
        doc = tudien[tu]
        if tu_khoa and tu_khoa not in _bo_dau(tu) and tu_khoa not in _bo_dau(doc):
            continue
        muc.append({
            "tu": tu,
            "doc": doc,
            "sanCo": _la_mac_dinh(tu),
            # Sửa khác gì so với bản gốc thì nói ra, để người dùng biết mục
            # nào mình đã đụng vào.
            "daSua": _la_mac_dinh(tu) and engine.TUDIEN_MAC_DINH[tu] != doc,
        })

    rieng = sum(1 for t in tudien if not _la_mac_dinh(t))
    da_xoa = sum(1 for t in engine.TUDIEN_MAC_DINH if t not in tudien)

    return {
        "muc": muc,
        "tim": tim or "",
        "tong": len(tudien),
        "rieng": rieng,
        "daXoa": da_xoa,
        # Mục có sẵn mà người dùng đã xoá - để bày nút lấy lại.
        "dsDaXoa": [{"tu": t, "doc": engine.TUDIEN_MAC_DINH[t]}
                    for t in sorted(engine.TUDIEN_MAC_DINH, key=str.lower)
                    if t not in tudien],
        "hienThi": len(muc),
    }


# ------------------------------------------------------------ kiểm một mục

def loi_cach_doc(doc: str) -> str:
    """Vì sao cách đọc này không nhận được; rỗng là nhận được."""
    doc = str(doc or "").strip()
    if not doc:
        return "Chưa gõ cách đọc."
    if len(doc.splitlines()) > 1:
        return "Cách đọc phải nằm trên một dòng."
    return ""


def loi_muc(tu: str, doc: str) -> str:
    """Vì sao mục này không cất được; rỗng là cất được.

    Từ điển cất thành từng dòng "chữ=cách đọc". Chữ mang dấu = hay : bị cắt
    đôi lúc đọc lại, chữ mở đầu bằng # ; [ bị coi là chú thích hay tên nhóm -
    có kiểu làm hỏng cả bảng, lần ghi sau mất sạch mục người dùng tự thêm.
    """
    tu = str(tu or "").strip()
    if not tu:
        return "Chưa gõ từ trong văn bản."
    if tu not in engine.TUDIEN_MAC_DINH:
        if len(tu.splitlines()) > 1:
            return "Từ trong văn bản phải nằm trên một dòng."
        if "=" in tu or ":" in tu:
            return "Từ trong văn bản không được có dấu “=” hoặc dấu “:”."
        if tu[0] in "#;[":
            return f"Từ trong văn bản không được mở đầu bằng dấu “{tu[0]}”."
        m = re.match(r"^/(.+)/([a-z]*)$", tu)
        if m:
            try:
                re.compile(m.group(1))
            except re.error:
                return "Mẫu nằm giữa hai dấu “/” chưa đúng cú pháp."
    return loi_cach_doc(doc)


# ------------------------------------------------------------ nhập từ tệp CSV

TEP_NHAP_TOI_DA = 2 * 1024 * 1024
DONG_NHAP_TOI_DA = 5000
_TIEU_DE = {"chu", "tu", "viet", "chu viet", "tu viet", "tu trong van ban",
            "chu trong van ban", "word", "written", "text"}


def _giai_ma(tho: bytes) -> str:
    if tho[:2] in (b"\xff\xfe", b"\xfe\xff"):
        return tho.decode("utf-16", errors="replace")
    try:
        return tho.decode("utf-8-sig")
    except UnicodeDecodeError:
        raise ValueError("Chữ trong tệp này không phải kiểu UTF-8 nên sẽ sai dấu. "
                         "Trong Excel, hãy lưu lại bằng kiểu “CSV UTF-8”.") from None


def doc_tep_hai_cot(duong_dan) -> list:
    """Đọc tệp CSV hai cột (chữ viết, cách đọc) thành [(số dòng, tu, doc, lỗi)]."""
    p = Path(duong_dan)
    if p.stat().st_size > TEP_NHAP_TOI_DA:
        raise ValueError("Tệp lớn quá 2 MB, không giống bảng từ điển hai cột.")
    chu = _giai_ma(p.read_bytes())
    if "\0" in chu:
        raise ValueError("Tệp này không phải tệp CSV.")

    # Dấu ngăn cột: thử cả ba, lấy kiểu ra nhiều dòng đúng hai cột nhất.
    tot, so_tot = [], -1
    for ngan in ("\t", ";", ","):
        bo_doc = csv.reader(io.StringIO(chu, newline=""), delimiter=ngan)
        try:
            hang = [(bo_doc.line_num, [o.strip() for o in r]) for r in bo_doc]
        except csv.Error:
            continue
        hang = [(n, r) for n, r in hang if any(r)]
        so = sum(1 for _n, r in hang if len(r) >= 2 and r[0] and r[1] and not any(r[2:]))
        if so > so_tot:
            tot, so_tot = hang, so
    if so_tot <= 0:
        raise ValueError("Không thấy dòng nào có đủ hai cột: chữ trong văn bản và cách đọc.")
    if _bo_dau(tot[0][1][0]).strip() in _TIEU_DE:
        tot = tot[1:]
    if len(tot) > DONG_NHAP_TOI_DA:
        raise ValueError(f"Tệp có hơn {DONG_NHAP_TOI_DA} dòng, quá nhiều cho từ điển.")

    ket = []
    for n, o in tot:
        o = o + ["", ""]
        loi = ("Dòng này có nhiều hơn hai cột." if any(o[2:])
               else loi_muc(o[0], o[1]))
        ket.append((n, o[0], o[1], loi))
    return ket


def xem_nhap(tudien: dict, hang: list) -> dict:
    """So từng dòng với từ điển đang có: moi · trung · giong · loi."""
    muc, da_gap = [], {}
    for so_dong, tu, doc, loi in hang:
        m = {"dong": so_dong, "tu": tu, "doc": doc, "docCu": "", "lyDo": loi,
             "trangThai": "loi"}
        if loi:
            pass
        elif tu in da_gap:
            if da_gap[tu] == doc:
                continue
            m["lyDo"] = "Từ này đã có ở dòng trên với cách đọc khác."
        else:
            da_gap[tu] = doc
            cu = tudien.get(tu)
            m["docCu"] = cu or ""
            m["trangThai"] = ("moi" if cu is None
                              else "giong" if cu == doc else "trung")
        muc.append(m)
    dem = {t: sum(1 for m in muc if m["trangThai"] == t)
           for t in ("moi", "trung", "giong", "loi")}
    return {"muc": muc, "dem": dem}
