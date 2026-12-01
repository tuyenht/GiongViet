# -*- coding: utf-8 -*-
"""Dữ liệu cho màn hình 2 — Soát văn bản.

Bê nguyên phần khó từ giaodien/soat.py: nó đã biết tìm chữ viết tắt chưa dạy
máy đọc, ký tự máy đọc trẹo, số tiền không hiểu được. Ở đây chỉ đổi cách ĐẾM:
bản cũ đếm theo dòng trong tệp, giao diện mới đếm theo ĐOẠN.

Hai tab, hai nguồn số liệu khác nhau:
  tab 1  giaodien/soat.py  — những chỗ máy sẽ đọc sai
  tab 2  chính playlist    — văn bản gốc so với chuỗi engine thật sẽ đọc

Tab 2 KHÔNG tự dựng lại chuỗi đọc: nó lấy đúng `goc` và `text` mà
ApiMoi._dung_playlist đã sinh ra. Dựng lại là có ngày hai bên lệch nhau, và
lúc đó màn soát sẽ nói dối - hứa máy đọc một đằng, loa đọc một nẻo.
"""

import difflib
import re

import DocCongDuc as engine
from giaodien import soat

# Bốn nhóm quy tắc trong đặc tả. `congTac` là khoá trong cấu hình - có khoá
# thì người dùng bật tắt được thật, không có thì CHỈ ĐẾM chứ không bày nút.
#
# Cố ý không làm nút cho hai nhóm cuối: engine chuẩn hoá ngày tháng và dấu câu
# lặp không qua công tắc nào cả. Bày ra một cái nút bấm không đổi gì là đúng
# thứ KPI dự án cấm.
QUY_TAC = [
    {"ma": "so", "ten": "Số thành chữ", "congTac": "doc_so_bang_chu"},
    {"ma": "kyhieu", "ten": "Viết tắt, ký hiệu", "congTac": "bo_markdown"},
    {"ma": "ngay", "ten": "Ngày tháng", "congTac": None},
    {"ma": "daucau", "ten": "Bỏ dấu câu lặp", "congTac": None},
]

_SO = re.compile(r"\d")
_NGAY = re.compile(r"\b\d{1,2}\s*[/-]\s*\d{1,2}(\s*[/-]\s*\d{2,4})?\b")
_DAU_LAP = re.compile(r"([.,;:!?…])\1+|\.{2,}|-{2,}")
_VIET_TAT = re.compile(r"(?<![0-9A-Za-zÀ-ỹĐđ])([A-ZĐ]{2,})(?![0-9a-zà-ỹ])")


def _dem_quy_tac(doan: list, tudien: dict) -> list:
    """Mỗi nhóm quy tắc chạm vào bao nhiêu chỗ trong văn bản này."""
    chu = "\n".join(str(d.get("chu", "")) for d in doan or [])
    dem = {
        "so": sum(1 for t in chu.split() if _SO.search(t)),
        "kyhieu": len([t for t in _VIET_TAT.findall(chu) if t in (tudien or {})]),
        "ngay": len(_NGAY.findall(chu)),
        "daucau": len(_DAU_LAP.findall(chu)),
    }
    return dem


# Ba nhóm dưới đây đo trên chính chuỗi máy đọc, không suy từ tài liệu: "05-10-2026"
# bị tách thành nhóm số như số điện thoại, "9g00" để nguyên chữ g. Ngày viết gạch
# chéo, giờ viết chữ h và số điện thoại thì máy đã đọc đúng nên KHÔNG báo.
_NGAY_GACH = re.compile(r"(?<![\w-])(\d{1,2})-(\d{1,2})-(\d{4})(?![\w-])")
_NGAY_CHEO = re.compile(r"(?<![\w/])(\d{1,2})/(\d{1,2})/(\d{4})(?![\w/])")
_GIO_G = re.compile(r"(?<!\w)(\d{1,2})g(\d{2})?(?!\w)")
# Số gam cũng viết chữ g: "Cân 20g đường" không phải giờ.
_TRUOC_GIO = re.compile(r"(?:lúc|từ|đến|vào|trước|sau|khoảng)\s*$", re.IGNORECASE)


def _co_ngay(ngay: int, thang: int) -> bool:
    return 1 <= ngay <= 31 and 1 <= thang <= 12


def _van_de(muc, loai, dong, tieu_de, de_xuat, chi_tiet, tu="", danh_dau=()) -> dict:
    return {"muc": muc, "loai": loai, "dong": dong, "tieuDe": tieu_de,
            "deXuat": de_xuat, "chiTiet": chi_tiet, "tu": tu,
            "danhDau": list(danh_dau)}


def _soat_ngay_gio(chu: str, so: int) -> list:
    kq = []
    for m in _NGAY_GACH.finditer(chu):
        d, t, n = m.groups()
        # Đổi sang gạch chéo mà ngày ấy không có thật thì lời khuyên vô ích.
        if not _co_ngay(int(d), int(t)):
            continue
        kq.append(_van_de(
            soat.MUC_NANG, "ngay", so, f"“{m.group()}” sẽ bị đọc như một dãy số",
            f"Viết thành “{d}/{t}/{n}”",
            f"Máy không nhận ra ngày viết bằng gạch ngang. Viết thành “{d}/{t}/{n}” "
            "thì máy đọc đủ ngày, tháng, năm.", m.group(), [m.group()]))
    for m in _NGAY_CHEO.finditer(chu):
        d, t, n = m.groups()
        if _co_ngay(int(d), int(t)):
            continue
        kq.append(_van_de(
            soat.MUC_NANG, "ngay", so, f"“{m.group()}” không phải một ngày có thật",
            "Xem lại ngày và tháng",
            "Ngày chỉ từ 1 đến 31, tháng chỉ từ 1 đến 12. Máy vẫn đọc nguyên con số "
            "đang viết.", m.group(), [m.group()]))
    for m in _GIO_G.finditer(chu):
        gio, phut = m.group(1), m.group(2) or ""
        if int(gio) > 24 or int(phut or 0) > 59:
            continue
        if not phut and not _TRUOC_GIO.search(chu[:m.start()]):
            continue
        moi = f"{gio}h{phut}"
        kq.append(_van_de(
            soat.MUC_NHE, "gio", so, f"“{m.group()}” máy không hiểu là giờ",
            f"Viết thành “{moi}”",
            f"Máy chỉ nhận ra giờ viết bằng chữ h. Viết thành “{moi}” thì máy đọc đúng.",
            m.group(), [m.group()]))
    return kq


def _soat_doan_dai(chu: str, so: int, so_ky_tu: int) -> list:
    """Câu dài quá một lượt đọc thì engine cắt GIỮA câu, nghe như hụt hơi.

    Hỏi thẳng engine.tach_chunk chứ không đếm ký tự cả đoạn: đoạn dài mà câu ngắn
    thì engine cắt đúng ranh câu, nghe bình thường.
    """
    mau = engine.tach_chunk(chu, so_ky_tu)
    giua_cau = [c for c in mau[:-1]
                if not str(c["raw"]).rstrip("\"”’') ").endswith((".", "!", "?", "…"))]
    if not giua_cau:
        return []
    return [_van_de(
        soat.MUC_NHE, "doandai", so, f"Đoạn {so} có câu quá dài, máy phải ngắt giữa câu",
        "Tách câu dài thành hai câu",
        f"Máy đọc mỗi lượt tối đa {so_ky_tu} ký tự nên sẽ ngắt ở {len(giua_cau)} chỗ "
        "giữa câu. Thêm dấu chấm để tách câu thì nghe liền mạch hơn.")]


def _hoan_thien(v: dict) -> dict:
    """Thêm cột Đề xuất ngắn và chữ cần gạch chân cho kết quả của soat.py.

    soat.py dùng chung với danh sách tên–số, ở đó mỗi người đúng là một DÒNG; ở
    màn này mỗi mục là một đoạn nên đổi cách gọi ngay tại đây.
    """
    if "deXuat" in v:
        return v
    v = dict(v)
    v["chiTiet"] = re.sub(r"\b(D|d)òng\b",
                          lambda m: "Đoạn" if m.group(1) == "D" else "đoạn",
                          v.get("chiTiet", ""))
    if v["loai"] == "viettat":
        noi = f" (có ở {v['soDong']} đoạn)" if v.get("soDong", 1) > 1 else ""
        v["deXuat"] = f"Dạy máy cách đọc{noi}"
        v["danhDau"] = [v["tu"]]
    elif v["loai"] == "kytu":
        m = re.search(r"chứa (.+?) —", v["chiTiet"])
        v["danhDau"] = m.group(1).split() if m else []
        v["deXuat"] = "Xoá hoặc thay bằng chữ"
    else:
        v["deXuat"] = v["chiTiet"]
        v["danhDau"] = []
    return v


def chu_y(doan: list, tudien: dict, so_ky_tu: int = 280) -> dict:
    """Tab 1 — những chỗ máy sẽ đọc sai, đếm theo ĐOẠN.

    soat.soat_van_ban đánh số theo dòng, mà mỗi đoạn ở đây đúng là một dòng
    nên hai con số trùng nhau - miễn là ghép lại bằng đúng ký tự xuống dòng.
    """
    doan = list(doan or [])
    if not any(str(d.get("chu", "")).strip() for d in doan):
        return {"vanDe": [], "nang": 0, "nhe": 0, "moTa": "", "trong": True}

    van_ban = "\n".join(str(d.get("chu", "")) for d in doan)
    van_de = [_hoan_thien(v) for v in
              soat.gop_trung(soat.soat_van_ban(van_ban, tudien or {}))]
    for so, d in enumerate(doan, 1):
        chu = str(d.get("chu", ""))
        van_de += _soat_ngay_gio(chu, so) + _soat_doan_dai(chu, so, so_ky_tu)
    van_de.sort(key=lambda v: (v["muc"] != soat.MUC_NANG, v["dong"]))
    for v in van_de:
        v["doan"] = v.get("dong", 0)
    co_chu = sum(1 for d in doan if str(d.get("chu", "")).strip())
    return {
        "vanDe": van_de,
        "nang": sum(1 for v in van_de if v["muc"] == soat.MUC_NANG),
        "nhe": sum(1 for v in van_de if v["muc"] == soat.MUC_NHE),
        "moTa": f"{co_chu} đoạn có chữ",
        "trong": False,
    }


def _phan_doi(goc: str, doc: str) -> list:
    """Cắt chuỗi máy đọc thành từng khúc [chữ, có-đổi-không], so theo TỪ.

    Ghép các khúc lại luôn ra đúng chuỗi máy đọc, kể cả khoảng trắng.
    """
    a, b = goc.split(), re.findall(r"\S+\s*", doc)
    so = difflib.SequenceMatcher(None, a, [x.strip() for x in b],
                                 autojunk=len(b) > 500)
    khuc = []
    for loai, _, _, tu, den in so.get_opcodes():
        if tu == den:
            continue
        chu, doi = "".join(b[tu:den]), loai != "equal"
        if khuc and khuc[-1][1] == doi:
            khuc[-1][0] += chu
        else:
            khuc.append([chu, doi])
    return khuc


def chuan_hoa(doan: list, playlist: list, doan_cua_mau: list) -> dict:
    """Tab 2 — văn bản gốc so với chuỗi engine THẬT sẽ đọc.

    Một đoạn dài bị cắt thành nhiều mẩu, nên phải gom các mẩu của cùng một
    đoạn lại rồi mới so. Lấy thẳng `text` mà playlist đang giữ chứ không
    chuẩn hoá lại lần nữa.
    """
    gom = {}
    for i, seg in enumerate(playlist or []):
        n = doan_cua_mau[i] if i < len(doan_cua_mau or []) else 0
        if n:
            gom.setdefault(n, []).append(str(seg.get("text", "")).strip())

    dong, so_doi = [], 0
    for n, d in enumerate(doan or [], 1):
        goc = str(d.get("chu", "")).strip()
        if not goc:
            continue
        doc = " ".join(x for x in gom.get(n, []) if x)
        khac = " ".join(goc.split()) != " ".join(doc.split())
        so_doi += 1 if khac else 0
        dong.append({"doan": n, "goc": goc, "doc": doc, "doi": khac,
                     "phan": _phan_doi(goc, doc) if khac else []})

    return {"dong": dong, "soDoi": so_doi,
            "tomTat": f"{so_doi} chỗ sẽ được đọc khác văn bản gốc · "
                      f"{len(dong)} đoạn"}


def du_lieu(doan: list, playlist: list, doan_cua_mau: list, tudien: dict,
            cfg: dict) -> dict:
    dem = _dem_quy_tac(doan, tudien)
    quy_tac = []
    for q in QUY_TAC:
        cong_tac = q["congTac"]
        quy_tac.append({
            "ma": q["ma"],
            "ten": q["ten"],
            "so": dem.get(q["ma"], 0),
            # Bật/tắt được thì giao diện mới cho bấm. Không có công tắc thật
            # thì `doiDuoc` = False và nó chỉ là con số, không phải cái nút.
            "bat": bool((cfg or {}).get(cong_tac, True)) if cong_tac else True,
            "doiDuoc": bool(cong_tac),
            "khoa": cong_tac or "",
        })
    return {
        "chuY": chu_y(doan, tudien, (cfg or {}).get("so_ky_tu", 280)),
        "chuanHoa": chuan_hoa(doan, playlist, doan_cua_mau),
        "quyTac": quy_tac,
    }
