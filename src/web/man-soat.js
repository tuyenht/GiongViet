/* Giọng Việt — Màn hình 2: Soát văn bản.

   Là một BẢNG mở thêm ở dưới vùng đọc, không phải một màn riêng: văn bản ở trên
   còn nguyên, bấm một dòng trong bảng thì đoạn ấy ở trên sáng lên.

   Hai tab:
     1. Chỗ cần chú ý          — những chỗ máy sẽ đọc sai
     2. Văn bản sau chuẩn hoá  — gốc so với chuỗi engine THẬT sẽ đọc

   Số liệu do Python tính (giaodien_moi/soat_moi.py), ở đây chỉ dựng hình. */

'use strict';

/* Ba chip lọc ở tab 1. `muc` khớp với giaodien/soat.py: 'nang' là lỗi nên sửa
   trước khi xuất, 'nhe' là cảnh báo. */
const LOC_SOAT = [
  { ma: 'tatca', ten: 'Tất cả', cham: '' },
  { ma: 'nang', ten: 'Lỗi', cham: 'err' },
  { ma: 'nhe', ten: 'Cảnh báo', cham: 'warn' },
];

const TEN_LOAI_SOAT = {
  viettat: 'Viết tắt chưa dạy',
  kytu: 'Ký tự lạ',
  tien: 'Số tiền không hiểu',
  trung: 'Tên trùng',
  ngay: 'Ngày tháng',
  gio: 'Giờ',
  doandai: 'Đoạn dài',
};

/* Hành động ứng với từng loại. Chỉ để đúng những nút LÀM ĐƯỢC THẬT:
   · viettat  → Thêm vào từ điển (màn 5 chưa xong nên tạm mở hộp nhập nhanh)
   · còn lại  → chỉ có "Tới đoạn", vì máy không tự quyết thay người dùng được
   Đặc tả gốc có thêm Sửa / Tách / Đổi; cố tình chưa bày ra — bày nút bấm
   không làm gì là đúng thứ KPI dự án cấm. */
const HANH_DONG_SOAT = {
  viettat: 'Dạy phát âm',
  kytu: 'Làm sạch'
};

/* Định danh một chỗ cần chú ý, để nhớ người dùng đã bỏ qua chỗ nào.

   Phải gồm cả `tu`: gop_trung() gộp mọi dòng cùng một chữ viết tắt thành MỘT
   mục, nên chỉ lấy loại với số đoạn là hai chữ khác nhau trong cùng đoạn lại
   đè lên nhau, bỏ qua chữ này thì chữ kia biến mất theo. */
const khoaVanDe = (v) => `${v.loai}|${v.tu || ''}|${v.doan || 0}`;

/** Những chỗ CÒN LẠI sau khi bỏ qua, và số đếm dùng chung cho bảng lẫn thẻ bên phải. */
function tomTatSoat(S, D) {
  const ds = ((D || {}).chuY || {}).vanDe || [];
  const boQua = S.soatBoQua || {};
  const conLai = ds.filter((v) => !boQua[khoaVanDe(v)]);
  const loai = [];
  conLai.forEach((v) => {
    let l = loai.find((x) => x.ma === v.loai);
    if (!l) loai.push(l = { ma: v.loai, ten: TEN_LOAI_SOAT[v.loai] || v.loai, dem: 0, nang: false });
    l.dem += 1;
    l.nang = l.nang || v.muc === 'nang';
  });
  const nang = conLai.filter((v) => v.muc === 'nang').length;
  return { conLai, loai, nang, nhe: conLai.length - nang };
}

/* Gạch sóng dưới những chữ cần chú ý trong một câu.

   Dò trên chữ GỐC rồi mới thoát ký tự từng khúc. Dò trên chuỗi đã thoát thì chữ
   "amp" khớp vào giữa "&amp;" và câu của người dùng vỡ ra. Ranh từ tự kiểm vì
   \b của JavaScript không biết chữ có dấu: "XKLĐ" với nó kết thúc ở chữ L. */
const LA_CHU_SOAT = /[0-9A-Za-zÀ-ỹĐđ]/;

function danhDauChu(chu, muc) {
  const s = String(chu || '');
  const ds = (muc || []).filter((m) => m.chu);
  let ra = '';
  let dau = 0;
  for (let i = 0; i < s.length;) {
    const m = ds.filter((x) => s.startsWith(x.chu, i)
        && !(LA_CHU_SOAT.test(x.chu[0]) && i > 0 && LA_CHU_SOAT.test(s[i - 1]))
        && !(LA_CHU_SOAT.test(x.chu[x.chu.length - 1])
             && LA_CHU_SOAT.test(s[i + x.chu.length] || '')))
      .sort((a, b) => b.chu.length - a.chu.length)[0];
    if (!m) { i += 1; continue; }
    ra += esc(s.slice(dau, i))
      + `<span class="soat-wavy-${m.nang ? 'err' : 'warn'}">${esc(m.chu)}</span>`;
    i += m.chu.length;
    dau = i;
  }
  return ra + esc(s.slice(dau));
}

/** Đoạn n có gì cần chú ý: chữ nào phải gạch, và nhãn loại ở cuối dòng.

    Chữ viết tắt thì gạch ở MỌI đoạn có nó: bảng gộp mỗi chữ thành một mục và chỉ
    ghi đoạn đầu tiên, mà đoạn nào có chữ ấy thì máy cũng đọc sai. */
function dauSoatCuaDoan(conLai, n, chu) {
  const cua = conLai.filter((v) => v.doan === n
    // Hỏi có-mặt trước: 1.500 đoạn × 300 chữ mà dò từng ký tự là treo 18 giây mỗi lần vẽ.
    || (v.loai === 'viettat' && String(chu).includes(v.tu)
        && danhDauChu(chu, [{ chu: v.tu }]).includes('soat-wavy')));
  const muc = cua.flatMap((v) => (v.danhDau || (v.tu ? [v.tu] : []))
    .map((c) => ({ chu: c, nang: v.muc === 'nang' })));
  const ten = [...new Set(cua.map((v) => TEN_LOAI_SOAT[v.loai] || v.loai))].join(' · ');
  const nang = cua.some((v) => v.muc === 'nang');
  return {
    muc,
    nhan: ten ? `<span class="doan__loai doan__loai--${nang ? 'err' : 'warn'}"
      contenteditable="false">${esc(ten)}</span>` : '',
  };
}

const NUT_DONG_SOAT = `<button class="nut soat__dong" data-lenh="Đóng soát"
  title="Đóng bảng kết quả soát">Xong</button>`;

/* `hong` là lần soát gần nhất của chính văn bản này không xong. Không có kết quả
   mà không hỏng thì là đang soát. */
function veManSoat(S, D, hong = false, coChu = true) {
  if (!D) {
    const cau = !coChu ? 'Chưa có văn bản nào để soát. Hãy mở một tệp hoặc dán văn bản trước.'
      : hong ? 'Chưa soát được văn bản này. Văn bản của bạn vẫn còn nguyên.'
             : 'Văn bản vừa thay đổi, đang chờ soát lại…';
    return `<div class="soat">
      <div class="soat__thanh"><span class="soat__ten">Kết quả soát</span>
        <span class="soat__phu"></span>${NUT_DONG_SOAT}</div>
      <div class="soat__trong"><span>${cau}</span>${coChu
        ? '<button class="nut nut--vien soat__nut" data-lenh="Soát lại">Soát lại</button>' : ''}</div>
    </div>`;
  }
  const tab = S.soatTab === 'chuanhoa' ? 'chuanhoa' : 'chuy';
  const cy = D.chuY || {};
  const ch = D.chuanHoa || {};
  const tt = tomTatSoat(S, D);
  const phu = tab === 'chuy'
    ? (cy.trong ? 'Chưa có văn bản để soát'
                : `${tt.conLai.length} chỗ cần chú ý · ${tt.nang} lỗi nên sửa trước khi xuất`)
    : esc(ch.tomTat || '');

  return `<div class="soat">
    <div class="soat__thanh">
      <button class="soat__tab${tab === 'chuy' ? ' mo' : ''}" data-soattab="chuy">
        Chỗ cần chú ý</button>
      <button class="soat__tab${tab === 'chuanhoa' ? ' mo' : ''}" data-soattab="chuanhoa">
        Văn bản sau chuẩn hoá</button>
      <span class="soat__phu">${phu}</span>
      ${NUT_DONG_SOAT}
    </div>
    ${tab === 'chuy' ? veSoatChuY(S, cy) : veSoatChuanHoa(S, D)}
  </div>`;
}

// ---------------------------------------------------------------- tab 1

function veSoatChuY(S, cy) {
  if (cy.trong) {
    return `<div class="soat__trong">Chưa có văn bản nào để soát.<br>
      Hãy bấm <strong>Dán văn bản</strong> hoặc <strong>Mở tệp</strong> trước.</div>`;
  }
  const ds = cy.vanDe || [];
  if (!ds.length) {
    return `<div class="soat__trong soat__trong--vui">
      Không tìm thấy chỗ nào đáng lo. Văn bản này máy đọc được bình thường.</div>`;
  }

  /* Chỗ đã bỏ qua thì ẩn HẲN khỏi bảng, không để lại hàng mờ. */
  const loc = S.soatLoc || 'tatca';
  const boQua = S.soatBoQua || {};
  const conLai = ds.filter((v) => !boQua[khoaVanDe(v)]);
  const soBoQua = ds.length - conLai.length;
  const locLoai = S.soatLoai || '';
  const hien = conLai.filter((v) => (loc === 'tatca' || v.muc === loc)
    && (!locLoai || v.loai === locLoai));
  const coKytuLa = conLai.some((v) => v.loai === 'kytu');

  const dem = {
    tatca: conLai.length,
    nang: conLai.filter((v) => v.muc === 'nang').length,
    nhe: conLai.filter((v) => v.muc === 'nhe').length,
  };
  const nutHoanLai = soBoQua
    ? `<button class="lienket" data-soathoanlai="tatca"
        >Hoàn lại ${soBoQua} chỗ đã bỏ qua</button>`
    : '';

  if (!conLai.length) {
    return `
      <div class="soat__dau">
        <span class="soat__nhan">Kết quả soát</span>
        <span class="soat__dauphai">${nutHoanLai}</span>
      </div>
      <div class="soat__trong soat__trong--vui">
        Đã xem xong cả ${ds.length} chỗ. Không còn chỗ nào chờ xử lý.</div>`;
  }

  return `
    <div class="soat__dau">
      <span class="soat__nhan">Kết quả soát</span>
      ${LOC_SOAT.map((c) => `
        <button class="soat__chip${loc === c.ma ? ' mo' : ''}" data-soatloc="${c.ma}">
          ${c.cham ? `<span class="cham cham--${c.cham}"></span>` : ''}
          ${c.ten} (${dem[c.ma]})
        </button>`).join('')}
      ${locLoai ? `<button class="soat__chip soat__boloc mo" data-soatloai="" title="Bỏ lọc theo loại">
          ${esc(TEN_LOAI_SOAT[locLoai] || locLoai)} ✕</button>` : ''}
      <span class="soat__chi">Bấm một dòng để nhảy tới đoạn tương ứng</span>
      <span class="soat__dauphai">
        ${nutHoanLai}
        ${coKytuLa ? `<button class="nut nut--vien" data-soatlamsach="kytu" title="Tự động xoá toàn bộ ký tự lạ trong cả bài">Làm sạch ký tự lạ</button>` : ''}
        <button class="nut nut--vien" data-soatboqua="tatca"
                title="Đánh dấu đã xem xong toàn bộ ${conLai.length} chỗ còn lại"
          >Bỏ qua tất cả</button>
      </span>
    </div>
    <div class="soat__bang">
      <div class="soat__hang soat__hang--dau soat__hang--cot">
        <span class="soat__c1">Đoạn</span>
        <span class="soat__c2">Loại</span>
        <span class="soat__c3">Nội dung cảnh báo</span>
        <span class="soat__c4">Đề xuất</span>
        <span class="soat__c5">Hành động</span>
      </div>
      ${hien.map((v) => veHangSoat(S, v)).join('')
        || '<div class="soat__trong">Không có cảnh báo nào thuộc nhóm này.</div>'}
    </div>`;
}

function veHangSoat(S, v) {
  const chon = v.doan === S.sel ? ' chon' : '';
  const viKhoa = typeof lyDoKhoa === 'function' ? lyDoKhoa(S) : '';
  return `<div class="soat__hang soat__hang--cot${chon}" data-soatdoan="${v.doan}">
    <span class="soat__c1">${v.doan || '—'}</span>
    <span class="soat__c2">
      <span class="cham cham--${v.muc === 'nang' ? 'err' : 'warn'}"></span>
      ${esc(TEN_LOAI_SOAT[v.loai] || v.loai)}</span>
    <span class="soat__c3" title="${esc(v.tieuDe || '')}">${esc(v.tieuDe || '')}</span>
    <span class="soat__c4" title="${esc(v.chiTiet || '')}">
      ${esc(v.deXuat || v.chiTiet || '')}</span>
    <span class="soat__c5">
      ${v.loai === 'viettat' ? `<button class="nut nut--vien soat__btn-daytu" data-soatthem="${esc(v.tu || '')}">Dạy phát âm</button>` : ''}
      ${v.loai === 'kytu' ? `<button class="nut nut--vien soat__btn-lamsach" data-soatxoa-kytu="${v.doan}">Làm sạch</button>` : ''}
      ${v.doan ? `<button class="nut nut--icon soat__nut-nghe${viKhoa ? ' la-khoa' : ''}" data-nghe="${v.doan}" title="${esc(viKhoa || `Nghe thử đoạn ${v.doan}`)}"><svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5l12 7-12 7z"/></svg></button>` : ''}
      <button class="lienket" data-soatdi="${v.doan}">Tới đoạn</button>
      <button class="lienket" data-soatboqua="${esc(khoaVanDe(v))}"
              title="Đánh dấu đã xem xong chỗ này, ẩn khỏi bảng">Bỏ qua</button>
    </span>
  </div>`;
}

// ---------------------------------------------------------------- tab 2

function veSoatChuanHoa(S, D) {
  const ch = D.chuanHoa || {};
  const ds = ch.dong || [];
  if (!ds.length) {
    return '<div class="soat__trong">Chưa có văn bản nào để so sánh.</div>';
  }
  /* Chỉ mời nghe khi đoạn đang chọn THẬT SỰ có trong bảng - ds đã bỏ các đoạn
     trống, nên trỏ nút vào một dòng trống là bấm ra lỗi. Dùng chung data-nghe
     với nút ▶ ở màn chính nên đi qua đúng cửa lyDoKhoa, không phải làm lại. */
  const dangChon = ds.find((d) => d.doan === S.sel);
  const viKhoa = typeof lyDoKhoa === 'function' ? lyDoKhoa(S) : '';
  return `
    <div class="soat__dau">
      <span class="soat__nhan">Quy tắc đang bật</span>
      ${(D.quyTac || []).map(veChipQuyTac).join('')}
    </div>
    <div class="soat__bang soat__bang--doi">
      <div class="soat__hang soat__hang--dau">
        <span class="soat__d1">Đoạn</span>
        <span class="soat__d2">Văn bản gốc</span>
        <span class="soat__d3">Máy sẽ đọc thành</span>
      </div>
      ${ds.map((d) => `
        <div class="soat__hang${d.doan === S.sel ? ' chon' : ''}" data-soatdoan="${d.doan}">
          <span class="soat__d1">${d.doan}</span>
          <span class="soat__d2">${esc(d.goc)}</span>
          <span class="soat__d3${d.doi ? '' : ' mo-nhat'}">${
            !d.doi ? esc(d.doc || d.goc)
              : (d.phan && d.phan.length ? d.phan : [[d.doc, true]]).map(vePhanDoi).join('')}</span>
        </div>`).join('')}
    </div>
    <div class="soat__chan">
      <span>Chuẩn hoá chỉ ảnh hưởng đến âm thanh, văn bản gốc của bạn không thay đổi.</span>
      <span class="soat__chan__nut">
        ${dangChon ? `<button class="nut nut--vien${viKhoa ? ' la-khoa' : ''}"
              data-nghe="${S.sel}"
              title="${esc(viKhoa || `Nghe riêng đoạn ${S.sel} — nghe hết đoạn thì dừng`)}"
            >▶ Nghe thử đoạn ${S.sel}</button>`
          : '<span class="soat__chan__mo">Bấm một dòng ở bảng trên để nghe thử đoạn đó</span>'}
        <button class="nut nut--vien" data-lenh="Từ điển phát âm" data-tudienthem="1"
          >Thêm vào từ điển phát âm</button>
      </span>
    </div>`;
}

/* Khoảng trắng cuối khúc để NGOÀI vệt tô, không thì vệt loang sang chữ sau. */
const vePhanDoi = ([chu, doi]) => (!doi ? esc(chu)
  : `<mark>${esc(chu.trimEnd())}</mark>${chu.slice(chu.trimEnd().length)}`);

/* Chip quy tắc: bấm được KHI VÀ CHỈ KHI có công tắc thật bên cấu hình.
   `doiDuoc` do Python quyết (soat_moi.QUY_TAC) — engine chuẩn hoá ngày tháng
   và dấu câu lặp không qua công tắc nào, nên hai cái đó chỉ hiện con số. */
function veChipQuyTac(q) {
  if (!q.doiDuoc) {
    return `<span class="soat__chip soat__chip--tinh"
             title="Quy tắc này luôn bật, không tắt được">${esc(q.ten)} ${q.so}</span>`;
  }
  return `<button class="soat__chip${q.bat ? ' mo' : ''}" data-quytac="${esc(q.khoa)}"
           data-quytacbat="${q.bat ? '0' : '1'}"
           title="${q.bat ? 'Đang bật — bấm để tắt' : 'Đang tắt — bấm để bật'}"
          >${q.bat ? '✓' : '×'} ${esc(q.ten)} ${q.so}</button>`;
}

if (typeof module !== 'undefined') {
  module.exports = { veManSoat, tomTatSoat, danhDauChu, LOC_SOAT, TEN_LOAI_SOAT, HANH_DONG_SOAT };
}
