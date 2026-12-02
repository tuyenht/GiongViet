# -*- coding: utf-8 -*-
"""Một CHỮ CÁI HOA đứng sau con số: tên lớp, số nhà, tiền, hay đơn vị đo?

Lỗi thật, chủ dự án nghe được trên bản .exe ngày 2/12/2026: dòng
"Tập thể lớp 9A trường Trung học cơ sở Lê Lợi — tám trăm nghìn đồng" bị đọc
thành "lớp chín AM PE". Bộ chuyển ngữ khoa học coi mọi chữ A sau con số là
ampe, và áp cho MỌI văn bản.

Cả họ cùng một gốc, bài này canh hết:
  · A F H N J K  → am pe · pha ra · hen ri · niu tơn · jun · ken vin
  · V W          → vôn · oát
  · k / K        → "nghìn đồng" (quy tắc tiền trong engine)

Đo trên ĐƯỜNG THẬT: engine.chuan_hoa_van_ban, tức đúng chuỗi mà bộ đọc nhận.
Không nạp mô hình, không phát tiếng, không chạm dữ liệu người dùng.

Chạy:  py tests/kiem_chu_cai_sau_so.py
"""
LOAI_BAI = "canh"
# --- dat goc du an tu vi tri tep nay ---
import os as _os, sys as _sys
from pathlib import Path as _Path
_os.environ.setdefault('GIONGVIET_GOC', str(_Path(__file__).resolve().parent.parent))
_sys.path.insert(0, _os.environ['GIONGVIET_GOC'])
# --- het shim ---
import io
import sys

sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding="utf-8",
                              line_buffering=True)

import DocCongDuc as engine                                     # noqa: E402

CFG = {"doc_so_bang_chu": False, "bo_markdown": True}
_lech = []


def doc(chu):
    return engine.chuan_hoa_van_ban(chu, {}, CFG)


def ok(dieu, nhan, them=""):
    print(("  ĐẠT  " if dieu else "  LỆCH ") + nhan
          + (f"  →  {them}" if them != "" else ""))
    if not dieu:
        _lech.append(nhan)


CHU_DON_VI = ("am pe", "pha ra", "hen ri", "niu tơn", "jun", "ken vin", "vôn",
              "oát", "nghìn đồng")


def khong_doi(chu, cum):
    """`cum` (vd "9A") phải còn nguyên, và không chữ đơn vị nào chen vào."""
    kq = doc(chu)
    ok(cum in kq and not any(d in kq.lower() for d in CHU_DON_VI),
       f"{chu!r}: giữ nguyên «{cum}»", kq)


print("--- A. Câu đã nghe sai trên bản .exe ---")
khong_doi("Tập thể lớp 9A trường Trung học cơ sở Lê Lợi", "9A")
kq = doc("Tập thể lớp 9A trường Trung học cơ sở Lê Lợi — tám trăm nghìn đồng")
ok("9A" in kq and "am pe" not in kq and "tám trăm nghìn đồng" in kq,
   "cả dòng có số tiền viết bằng chữ: lớp vẫn là 9A, tiền còn nguyên", kq)

print("\n--- B. Tên lớp, số nhà, số phòng: chữ cái là TÊN ---")
for chu, cum in (
    ("Tập thể 9A ủng hộ 500.000 đồng", "9A"), ("Chi đoàn 12A3", "12A3"),
    ("lớp 9K", "9K"), ("lớp 9H", "9H"), ("lớp 9N", "9N"), ("lớp 9F", "9F"),
    ("lớp 9J", "9J"), ("lớp 9V", "9V"),
    ("Học sinh 12K cùng thầy cô", "12K"), ("khối 11A", "11A"),
    ("nhà số 15A đường Lê Lợi", "15A"), ("số 27K ngõ 5", "27K"),
    ("phòng 3H tầng 2", "3H"), ("tổ 5N", "5N"), ("căn 12K", "12K"),
    ("Khu 5K, phòng 12A", "5K"), ("camera 4K", "4K"),
    ("lớp 9V và lớp 9A", "9A"), ("Tập thể lớp 9A, lớp 9K và lớp 12V", "12V"),
    # Đồ điện nằm cùng dòng nhưng KHÔNG ở gần cụm đang xét thì không làm chứng.
    ("Niên khoá 12A tặng trường một quạt điện", "12A"),
    # Cân nặng, dung tích có ở mọi danh sách — không phải dấu hiệu vật lý.
    ("lớp 9A góp 2 kg gạo, lớp 12K góp 3 kg", "12K"), ("Tập thể 9A góp 20 kg gạo", "9A"),
    # Tuổi vàng.
    ("Bà Tư cúng một chỉ vàng 24K", "24K"), ("nhẫn 18K vàng", "18K"),
):
    khong_doi(chu, cum)

print("\n--- C. Đơn vị đo THẬT thì vẫn phải đọc ra đơn vị ---")
for chu, muon in (
    ("Dòng điện 5A chạy qua mạch.", "5 am pe"), ("Cầu chì 10A", "10 am pe"),
    # Viết cả câu: dòng ngắn toàn chữ hoa như "I = 2A" bị tầng tiêu đề của engine
    # hạ thành chữ thường TRƯỚC khi tới đây — chuyện khác, có từ trước, không canh ở bài này.
    ("Cường độ dòng I = 2A qua bóng đèn.", "2 am pe"), ("sạc 5V 2A", "2 am pe"), ("nguồn 12V 1,5A", "1,5 am pe"),
    ("2,5A", "2,5 am pe"), ("ổ cắm 220V", "220 vôn"), ("bóng đèn 60W", "60 oát"),
    ("lực 10N", "10 niu tơn"), ("nhiệt độ 300K", "300 ken vin"),
    ("tụ điện 2F", "2 pha ra"), ("cuộn cảm 3H", "3 hen ri"),
    ("năng lượng 50J", "50 jun"), ("điện trở 5Ω và dòng 3A", "3 am pe"),
    ("pin 3,7V 2000mA", "2000 mi li am pe"), ("bình 12V 7A", "7 am pe"),
    ("lớp 9A dùng quạt 45W", "45 oát"),
):
    kq = doc(chu)
    ok(muon in kq, f"{chu!r} có «{muon}»", kq)

print("\n--- D. Chữ k / K sau con số là TIỀN, trừ khi nó là tên ---")
for chu, muon in (
    ("Ông An góp 200K.", "200 nghìn đồng"), ("ủng hộ 500k", "500 nghìn đồng"),
    ("chi 300k mua hoa", "300 nghìn đồng"), ("ủng hộ 1,5k", "1,5 nghìn đồng"),
    ("ủng hộ 1.500K", "một triệu năm trăm nghìn đồng"),
    ("góp 2.000k", "hai triệu đồng"),
    ("lớp 9K ủng hộ 500k", "500 nghìn đồng"),
    ("tiền phòng 800K", "800 nghìn đồng"), ("thuê nhà 3000k một tháng", "3000 nghìn đồng"),
    ("góp 100k,200k", "200 nghìn đồng"),
):
    kq = doc(chu)
    ok(muon in kq and "ken vin" not in kq, f"{chu!r} có «{muon}»", kq)
kq = doc("lớp 9K ủng hộ 500k")
ok("9K" in kq and "9 nghìn" not in kq, "…mà «lớp 9K» trong cùng câu vẫn là tên lớp", kq)
kq = doc("Tập thể 9A tặng quạt 45W cho trường")
ok("9A" in kq and "am pe" not in kq and "45 oát" in kq,
   "«Tập thể 9A tặng quạt 45W»: quạt là 45 oát, mà 9A vẫn là tên lớp", kq)
kq = doc("Buổi lễ có 10K người tham dự")
ok("10 nghìn người" in kq and "đồng" not in kq,
   "«10K người» là số đếm: nghìn, không gắn chữ đồng", kq)
kq = doc("Số tiền ủng hộ của tập thể lớp 9K là 500k")
ok("9K" in kq and "500 nghìn đồng" in kq,
   "«ủng hộ của tập thể lớp 9K là 500k»: lớp là tên, 500k là tiền", kq)
kq = doc("ủng hộ 1.500K")
ok("1.500 nghìn" not in kq and "500 nghìn" not in kq,
   "«1.500K» không bị đọc thành một nghìn năm trăm NGHÌN đồng", kq)

print()
print("--- F. QUY TẮC CỦA CHỦ DỰ ÁN: đã có chữ «lớp» thì KHÔNG đọc đơn vị đo ---")
# Chốt 2/12/2026: "Khi có từ khoá lớp thì sẽ đọc bình thường, không được đọc đơn vị đo."
for chu in ("lớp 9A", "Lớp 9A", "LỚP 9A", "lớp 9F", "lớp 9H", "lớp 9J", "lớp 9K",
            "lớp 9N", "lớp 9V", "lớp 9W", "lớp học 9A", "lớp 220V", "thuộc lớp 2,5A",
            "các lớp 9A, 9B, 9K và 9V", "lớp 12A1, 12A2 và 12K",
            "Dòng điện ở lớp 9A", "cầu chì lớp 9A", "tiền quỹ lớp 9K",
            "lớp 9A–9K", "khối lớp 9: 9A, 9K", "lớp 10A1,10A2,10K", "lớp 9A/9B/9K"):
    kq = doc(chu).lower()
    ok(not any(d in kq for d in CHU_DON_VI), f"{chu!r}: không có chữ đơn vị nào", kq)
for chu, muon in (("Lớp 9A, 500K", "500 nghìn đồng"), ("lớp 9A, 300k", "300 nghìn đồng"),
                  ("Lớp 9A, 10k", "10 nghìn đồng"), ("lớp 9A; 12k", "12 nghìn đồng"),
                  ("Tập thể lớp 9A: 1.200K", "một triệu hai trăm nghìn đồng")):
    kq = doc(chu)
    ok(muon in kq and "9A" in kq, f"{chu!r}: sau tên lớp là SỐ TIỀN, không phải tên lớp nữa", kq)
kq = doc("lớp 9A góp 200K, lớp 9K góp 1.500K")
ok("9K" in kq and "200 nghìn đồng" in kq and "một triệu năm trăm nghìn đồng" in kq,
   "tên lớp giữ nguyên, còn số tiền trong cùng dòng vẫn là tiền", kq)

print()
print("--- E. Nghe tới LOA: cho thư viện phát âm đọc chuỗi engine vừa đưa ---")
try:
    from sea_g2p import Normalizer
    loa = Normalizer("vi")
except Exception as e:                                          # noqa: BLE001
    loa = None
    print(f"       (bỏ qua mục này: không nạp được thư viện phát âm — {e})")
if loa:
    for chu, muon, cam in (
        ("Tập thể lớp 9A trường Trung học cơ sở Lê Lợi — tám trăm nghìn đồng",
         "lớp chín a trường", "am pe"),
        ("ủng hộ 1.500K", "một triệu năm trăm nghìn đồng", "không không"),
        ("Ông An góp 200K.", "hai trăm nghìn đồng", "ken vin"),
        ("nhà số 15A", "mười lăm a", "am pe"),
        ("Cầu chì 10A, ổ cắm 220V", "mười am pe", "vê"),
        ("lớp 9W", "chín vê kép", "oát"),
        ("các lớp 9A, 9B, 9K và 9V", "chín a, chín bê, chín ca và chín vê", "vôn"),
        ("tiền quỹ lớp 9K là 500k", "lớp chín ca là năm trăm nghìn đồng", "ken vin"),
    ):
        nghe = loa.normalize(doc(chu))
        ok(muon in nghe and cam not in nghe, f"{chu!r} nghe ra «{muon}»", nghe)

print()
if _lech:
    print(f"ĐỎ — {len(_lech)} chỗ lệch")
    sys.exit(1)
print("XANH — khớp hết")
