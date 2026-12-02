/* Giọng Việt — Màn hình 4: Thư viện giọng.

   Xem, tìm, lọc, nghe thử và chọn giọng cho hồ sơ đang dùng.

   Sóng âm trên thẻ giọng riêng là sóng THẬT, đọc từ chính tệp mẫu người dùng
   đã thu (giaodien/thu_vien_giong.py). Giọng dựng sẵn nằm trong mô hình nên
   không có tệp mẫu — thẻ của chúng để trống chỗ đó, cố ý không vẽ hình bịa.

   Nhân bản, đổi tên, xoá giọng riêng ghi THẬT vào thư mục giong_rieng/ của
   người dùng, nên việc xoá nằm sâu trong menu «⋯» và phải qua một hộp hỏi. */

'use strict';

const LOC_GIONG = [
  { ma: 'tatca', ten: 'Tất cả giọng' },
  { ma: 'cosan', ten: 'Giọng có sẵn' },
  { ma: 'cuatoi', ten: 'Giọng của tôi' },
  { ma: 'dangu', ten: '🌐 Đa ngôn ngữ' },
];

const LOC_GIOI = ['Tất cả', 'Nữ', 'Nam'];

const LOC_VUNG = ['Tất cả', 'Miền Bắc', 'Miền Trung', 'Miền Nam'];

const DS_LOC_NGON_NGU = [
  // Nhóm 1: Bản Địa & Đông Nam Á (ASEAN)
  { ma: 'vi', ten: 'Tiếng Việt (Gốc)', co: '🇻🇳', nhom: 'Đông Nam Á', alias: ['vn', 'vietnam', 'viet'] },
  { ma: 'th', ten: 'Tiếng Thái (ภาษาไทย)', co: '🇹🇭', nhom: 'Đông Nam Á', alias: ['th', 'thailand', 'thai'] },
  { ma: 'id', ten: 'Tiếng Indonesia (Bahasa)', co: '🇮🇩', nhom: 'Đông Nam Á', alias: ['id', 'indonesia', 'indo'] },
  { ma: 'ms', ten: 'Tiếng Malaysia (Melayu)', co: '🇲🇾', nhom: 'Đông Nam Á', alias: ['ms', 'my', 'malaysia', 'malay'] },
  { ma: 'fil', ten: 'Tiếng Philippines (Tagalog)', co: '🇵🇭', nhom: 'Đông Nam Á', alias: ['ph', 'philippines', 'filipino', 'tagalog'] },
  { ma: 'km', ten: 'Tiếng Campuchia (Khmer)', co: '🇰🇭', nhom: 'Đông Nam Á', alias: ['kh', 'campuchia', 'cambodia', 'khmer'] },
  { ma: 'lo', ten: 'Tiếng Lào (Lao)', co: '🇱🇦', nhom: 'Đông Nam Á', alias: ['la', 'laos', 'lao'] },
  { ma: 'my', ten: 'Tiếng Myanmar (Burmese)', co: '🇲🇲', nhom: 'Đông Nam Á', alias: ['mm', 'myanmar', 'burma', 'burmese'] },

  // Nhóm 2: Đông Á
  { ma: 'zh', ten: 'Tiếng Trung (Phổ thông)', co: '🇨🇳', nhom: 'Đông Á', alias: ['cn', 'china', 'trung', 'chinese', 'mandarin'] },
  { ma: 'yue', ten: 'Tiếng Trung (Quảng Đông)', co: '🇭🇰', nhom: 'Đông Á', alias: ['hk', 'hongkong', 'cantonese', 'quangdong'] },
  { ma: 'zh-tw', ten: 'Tiếng Trung (Đài Loan)', co: '🇹🇼', nhom: 'Đông Á', alias: ['tw', 'taiwan', 'dailoan'] },
  { ma: 'ja', ten: 'Tiếng Nhật (日本語)', co: '🇯🇵', nhom: 'Đông Á', alias: ['jp', 'japan', 'nhat', 'japanese'] },
  { ma: 'ko', ten: 'Tiếng Hàn (한국어)', co: '🇰🇷', nhom: 'Đông Á', alias: ['kr', 'korea', 'han', 'korean'] },

  // Nhóm 3: Âu - Mỹ & Toàn Cầu
  { ma: 'en', ten: 'Tiếng Anh (Mỹ - US)', co: '🇺🇸', nhom: 'Âu - Mỹ & Toàn Cầu', alias: ['us', 'usa', 'america', 'anh', 'english'] },
  { ma: 'en-gb', ten: 'Tiếng Anh (Anh - UK)', co: '🇬🇧', nhom: 'Âu - Mỹ & Toàn Cầu', alias: ['uk', 'greatbritain', 'england', 'anh'] },
  { ma: 'fr', ten: 'Tiếng Pháp (Français)', co: '🇫🇷', nhom: 'Âu - Mỹ & Toàn Cầu', alias: ['fr', 'france', 'phap', 'french'] },
  { ma: 'de', ten: 'Tiếng Đức (Deutsch)', co: '🇩🇪', nhom: 'Âu - Mỹ & Toàn Cầu', alias: ['de', 'germany', 'duc', 'german'] },
  { ma: 'es', ten: 'Tiếng Tây Ban Nha (Español)', co: '🇪🇸', nhom: 'Âu - Mỹ & Toàn Cầu', alias: ['es', 'spain', 'taybannha', 'spanish'] },
  { ma: 'pt', ten: 'Tiếng Bồ Đào Nha (Português)', co: '🇵🇹', nhom: 'Âu - Mỹ & Toàn Cầu', alias: ['pt', 'br', 'portugal', 'brazil', 'bodaonha', 'portuguese'] },
  { ma: 'it', ten: 'Tiếng Ý (Italiano)', co: '🇮🇹', nhom: 'Âu - Mỹ & Toàn Cầu', alias: ['it', 'italy', 'y', 'italian'] },
  { ma: 'ru', ten: 'Tiếng Nga (Русский)', co: '🇷🇺', nhom: 'Âu - Mỹ & Toàn Cầu', alias: ['ru', 'russia', 'nga', 'russian'] },
  { ma: 'nl', ten: 'Tiếng Hà Lan (Nederlands)', co: '🇳🇱', nhom: 'Âu - Mỹ & Toàn Cầu', alias: ['nl', 'netherlands', 'dutch', 'halan'] },

  // Nhóm 4: Nam Á & Trung Đông
  { ma: 'ar', ten: 'Tiếng Ả Rập (العربية)', co: '🇸🇦', nhom: 'Nam Á & Trung Đông', alias: ['sa', 'arab', 'arabic', 'arap'] },
  { ma: 'hi', ten: 'Tiếng Hindi (हिन्दी)', co: '🇮🇳', nhom: 'Nam Á & Trung Đông', alias: ['in', 'india', 'hindi', 'ando'] },
  { ma: 'bn', ten: 'Tiếng Bengal (বাংলা)', co: '🇧🇩', nhom: 'Nam Á & Trung Đông', alias: ['bd', 'bangladesh', 'bengali', 'bengal'] },
  { ma: 'ur', ten: 'Tiếng Urdu (اردو)', co: '🇵🇰', nhom: 'Nam Á & Trung Đông', alias: ['pk', 'pakistan', 'urdu'] },
  { ma: 'ta', ten: 'Tiếng Tamil (தமிழ்)', co: '🇮🇳', nhom: 'Nam Á & Trung Đông', alias: ['tamil'] },
  { ma: 'mr', ten: 'Tiếng Marathi (मराठी)', co: '🇮🇳', nhom: 'Nam Á & Trung Đông', alias: ['marathi'] },
  { ma: 'tr', ten: 'Tiếng Thổ Nhĩ Kỳ (Türkçe)', co: '🇹🇷', nhom: 'Nam Á & Trung Đông', alias: ['tr', 'turkey', 'turkish', 'thonhiky'] },
];

/* Giới tính của một giọng: 'Nam' · 'Nữ' · '' khi không biết.

   Python đã trả sẵn trường `gioi` thì dùng nó; chỉ dò chữ khi trường ấy trống.
   KHÔNG dùng \b quanh chữ có dấu: trong JavaScript "ữ" không phải ký tự từ,
   nên /\bnữ\b/ không bao giờ khớp và bộ lọc Nữ từng ra danh sách rỗng. Tách
   thành từng từ rồi so thì không mắc bẫy đó. */
function gioiCua(g) {
  if (g.gioi === 'Nam' || g.gioi === 'Nữ') return g.gioi;
  const tu = `${g.ten || ''} ${g.moTa || ''} ${g.phu || ''}`
    .normalize('NFC').toLowerCase()
    .replace(/(miền|việt)\s+nam/g, ' ')
    .split(/[^\p{L}]+/u);
  if (tu.includes('nữ')) return 'Nữ';
  return tu.includes('nam') ? 'Nam' : '';
}

/* Bộ lọc dùng chung cho lần vẽ cả màn và lần vẽ lại riêng phần thân lúc gõ tìm. */
function locGiong(S, D) {
  const cuaToi = (D && D.cuaToi) || [];
  const coSan = (D && D.coSan) || [];
  const loc = S.giongLoc || 'tatca';
  const gioi = S.giongGioi || 'Tất cả';
  const vung = S.giongVung || 'Tất cả';
  // Tìm KHÔNG phân biệt dấu: gõ "hoai my" phải ra "Hoài My".
  const boDau = (x) => String(x || '').toLowerCase().normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
  const tim = boDau((S.giongTim || '').trim());
  const dsNgonNguLoc = S.giongNgonNgu || [];
  const hop = (g) => {
    if (loc === 'dangu' && !g.daNgonNgu) return false;
    if (gioi !== 'Tất cả' && gioiCua(g) !== gioi) return false;
    if (vung !== 'Tất cả' && g.vung !== vung) return false;
    if (dsNgonNguLoc.length > 0) {
      if (!g.daNgonNgu && !dsNgonNguLoc.includes(g.ngonNgu || 'vi')) return false;
    }
    if (!tim) return true;
    return boDau(`${g.ten} ${g.moTa} ${g.phu}`).includes(tim);
  };
  return {
    cuaToi: loc === 'cosan' ? [] : cuaToi.filter(hop),
    coSan: loc === 'cuatoi' ? [] : coSan.filter(hop),
  };
}

function veThanGiong(S, D) {
  const loc = S.giongLoc || 'tatca';
  const { cuaToi, coSan } = locGiong(S, D);
  // Không khớp thì CHỈ nói không khớp: để lại tiêu đề nhóm và ô nhân bản là người
  // xem tưởng mình chưa có giọng nào, trong khi chúng chỉ đang bị lọc mất.
  if (!cuaToi.length && !coSan.length && dangLocGiong(S)) {
    return `<div class="giongkho__trong"><div>
      <div>Không có giọng nào khớp với những gì đang lọc.</div>
      <button class="nut nut--vien giongkho__nut" data-bolocgiong="1">Bỏ lọc, xem tất cả giọng</button>
    </div></div>`;
  }
  return `${loc !== 'cosan' ? `<div class="giongkho__nhan">Giọng của tôi</div>
        <div class="giongkho__luoi">${cuaToi.map((g) => veTheGiong(g, S)).join('')}
          ${veTheNhanBan(S)}</div>` : ''}
      ${coSan.length && loc !== 'cuatoi' ? `<div class="giongkho__nhan">Giọng có sẵn</div>
        <div class="giongkho__luoi">${coSan.map((g) => veTheGiong(g, S)).join('')}</div>` : ''}`;
}

function dangLocGiong(S) {
  return !!((S.giongTim || '').trim() || (S.giongNgonNgu || []).length
    || (S.giongGioi || 'Tất cả') !== 'Tất cả' || (S.giongVung || 'Tất cả') !== 'Tất cả'
    || S.giongLoc === 'dangu');
}

function veManGiong(S, D) {
  if (!D) {
    return `<div class="giongkho"><div class="giongkho__trong">
      Đang đọc danh sách giọng…</div></div>`;
  }
  const cuaToi = D.cuaToi || [];
  const coSan = D.coSan || [];
  const loc = S.giongLoc || 'tatca';
  const gioi = S.giongGioi || 'Tất cả';
  const timLang = (S.timLang || '').trim().toLowerCase();
  const dsNgonNguLoc = S.giongNgonNgu || [];
  const soDaNgu = cuaToi.concat(coSan).filter((g) => g.daNgonNgu).length;

  const tong = cuaToi.length + coSan.length;

  const nhanNgonNgu = dsNgonNguLoc.length === 0
    ? 'Ngôn ngữ: Tất cả'
    : `Ngôn ngữ: ${dsNgonNguLoc.map((m) => (DS_LOC_NGON_NGU.find((x) => x.ma === m) || {}).co || m).join('')} (${dsNgonNguLoc.length})`;

  const normSearch = (s) => (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').trim();
  const timLangNorm = normSearch(timLang);

  const dsLangHienThi = DS_LOC_NGON_NGU.filter((l) => {
    if (!timLangNorm) return true;
    const maMatch = l.ma.toLowerCase().includes(timLangNorm);
    const tenMatch = normSearch(l.ten).includes(timLangNorm);
    const aliasMatch = (l.alias || []).some(a => normSearch(a).includes(timLangNorm));
    return maMatch || tenMatch || aliasMatch;
  });

  return `<div class="giongkho">
    <div class="giongkho__thanh">
      ${LOC_GIONG.map((c) => `
        <button class="soat__chip${loc === c.ma ? ' mo' : ''}" data-giongloc="${c.ma}">
          ${c.ten} ${c.ma === 'tatca' ? tong : c.ma === 'cosan' ? coSan.length : c.ma === 'dangu' ? soDaNgu : cuaToi.length}
        </button>`).join('')}

      <div style="position:relative;display:inline-block">
        <button class="soat__chip${dsNgonNguLoc.length > 0 ? ' mo' : ''}" id="nutLocNgonNgu" data-molocngonngu="1">
          ${nhanNgonNgu} ▾
        </button>
        ${S.moDropdownNgonNgu ? `
          <div class="giongkho__menu-ngonngu" style="position:absolute;top:calc(100% + 4px);left:0;z-index:99;background:var(--layer);border:1px solid var(--stroke2);border-radius:8px;padding:8px 0 4px;width:260px;box-shadow:0 8px 24px rgba(0,0,0,.15);max-height:360px;display:flex;flex-direction:column">
            <div style="padding:4px 12px 6px;font-size:11.5px;font-weight:700;color:var(--txt3);text-transform:uppercase;letter-spacing:.03em;display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid var(--stroke);flex:none">
              <span>Lọc ngôn ngữ (28)</span>
              ${dsNgonNguLoc.length > 0 ? `<button class="lienket" id="xoaLocNgonNgu" style="font-size:11px">Bỏ chọn hết</button>` : ''}
            </div>
            <div style="padding:6px 10px;border-bottom:1px solid var(--stroke);flex:none">
              <input id="oTimLang" placeholder="🔍 Tìm ngôn ngữ…" value="${esc(S.timLang || '')}" style="width:100%;height:26px;font-size:12px;padding:0 8px;border:1px solid var(--stroke2);border-radius:4px;background:var(--sub-h);color:var(--txt)">
            </div>
            <div style="flex:1;min-height:0;overflow-y:auto;padding:4px 0" id="dsLangItems">
              ${dsLangHienThi.length === 0 ? '<div style="padding:12px;font-size:12px;color:var(--txt3);text-align:center">Không tìm thấy ngôn ngữ</div>' : ''}
              ${dsLangHienThi.map((l) => {
                const checked = dsNgonNguLoc.includes(l.ma);
                return `
                  <label style="display:flex;align-items:center;gap:8px;padding:6px 12px;font-size:12.5px;color:var(--txt);cursor:pointer;user-select:none" class="giongkho__item-ngonngu">
                    <input type="checkbox" data-loclang="${l.ma}" ${checked ? 'checked' : ''} style="accent-color:var(--acc);cursor:pointer;width:15px;height:15px">
                    <span>${l.co}</span>
                    <span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${l.ten}</span>
                  </label>
                `;
              }).join('')}
            </div>
          </div>
        ` : ''}
      </div>

      <input id="oTimGiong" class="giongkho__tim" placeholder="Tìm theo tên, vùng miền…"
             value="${esc(S.giongTim || '')}">
      ${LOC_GIOI.map((g) => `
        <button class="soat__chip${gioi === g ? ' mo' : ''}" data-gionggioi="${g}"
        >${g === 'Tất cả' ? 'Giới tính: Tất cả' : g}</button>`).join('')}
      <select class="chon giongkho__vung" id="locVungGiong" aria-label="Lọc theo vùng miền">
        ${LOC_VUNG.map((v) => `<option value="${v}"${(S.giongVung || 'Tất cả') === v ? ' selected' : ''}>${v === 'Tất cả' ? 'Vùng miền: Tất cả' : v}</option>`).join('')}
      </select>
      <button class="nut nut--vien giongkho__nut" data-nhanbangiong="1">${ic('cong', 14)} ${S.dangNhanBan ? 'Xem tiến độ tạo giọng' : 'Nhân bản giọng mới'}</button>
      <span class="soat__phu">${tong} giọng · ${cuaToi.length} giọng của tôi</span>
      <button class="nut" data-lenh="Đóng giọng">Xong</button>
    </div>

    <div class="giongkho__than">
      ${veThanGiong(S, D)}
    </div>

    <div class="giongkho__chan">
      <span>${esc(chuChanGiong(S, D))}</span>
      <span class="giongkho__chan-giong">${esc(giongDangDung(S, D))}</span>
    </div>
    ${veMenuGiong(S, D)}
  </div>`;
}

function layThongTinGiongChiTiet(g) {
  const ten = String(g.ten || '');
  const moTa = String(g.moTa || '');
  const phu = String(g.phu || '');
  const phongCachGoc = String(g.phongCach || '');
  const khuyenDungGoc = String(g.khuyenDung || '');
  const fullText = (ten + ' ' + moTa + ' ' + phu + ' ' + phongCachGoc).toLowerCase();

  // 1. Tách tên chính và phần phụ trong ngoặc
  let tenChinh = ten;
  let phuTrongNgoac = '';
  const match = ten.match(/^(.*?)\s*\((.*?)\)$/);
  if (match) {
    tenChinh = match[1].trim();
    phuTrongNgoac = match[2].trim();
  }

  // 2. Xác định Giới tính & Vùng miền
  let tagGioiVung = g.rieng ? 'Giọng của tôi' : 'Giọng đọc';
  let icon = '🎙️';
  let cls = 'the-giong__avatar--tunhien';

  const gioi = gioiCua(g);

  let vung = g.vung || '';
  if (!vung) {
    if (fullText.includes('miền bắc') || fullText.includes('hà nội') || fullText.includes('bắc')) vung = 'Miền Bắc';
    else if (fullText.includes('miền nam') || fullText.includes('sài gòn') || fullText.includes('nam')) vung = 'Miền Nam';
    else if (fullText.includes('miền trung') || fullText.includes('huế') || fullText.includes('đà nẵng') || fullText.includes('trung')) vung = 'Miền Trung';
  }

  if (gioi === 'Nữ') {
    tagGioiVung = vung ? `👩 Nữ · ${vung}` : '👩 Giọng Nữ';
    icon = '👩';
    cls = 'the-giong__avatar--nu';
  } else if (gioi === 'Nam') {
    tagGioiVung = vung ? `👨 Nam · ${vung}` : '👨 Giọng Nam';
    icon = '👨';
    cls = 'the-giong__avatar--nam';
  }

  // 3. Phong cách / Thể loại sở trường
  let phongCach = phongCachGoc || 'Tự nhiên · Đa dụng';
  if (fullText.includes('kiếm hiệp') || fullText.includes('cổ trang') || fullText.includes('dã sử') || g.id === 'rieng_001') {
    icon = '⚔️';
    phongCach = 'Kiếm hiệp · Cổ trang';
    cls = 'the-giong__avatar--kiemhiep';
  } else if (fullText.includes('review') || fullText.includes('recap') || g.id === 'rieng_002' || fullText.includes('duy onyx')) {
    icon = '🍿';
    phongCach = 'Review phim · Kịch bản';
    cls = 'the-giong__avatar--review';
  } else if (fullText.includes('sách') || fullText.includes('podcast') || fullText.includes('tản văn') || g.id === 'rieng_003' || fullText.includes('truyền cảm')) {
    icon = '☕';
    phongCach = 'Sách nói · Truyền cảm';
    cls = 'the-giong__avatar--sachnoi';
  } else if (fullText.includes('tin') || fullText.includes('thời sự') || fullText.includes('chính luận') || g.id === 'rieng_004' || fullText.includes('minh đức') || fullText.includes('mai anh') || fullText.includes('minh triết') || fullText.includes('thùy dung')) {
    icon = '📢';
    phongCach = 'Tin tức · Thời sự';
    cls = 'the-giong__avatar--tintuc';
  } else if (fullText.includes('truyện') || fullText.includes('tự sự') || fullText.includes('sâu lắng') || g.id === 'rieng_005' || fullText.includes('thái sơn') || fullText.includes('ngọc linh') || fullText.includes('thanh bình') || fullText.includes('thục đoan') || fullText.includes('mỹ duyên')) {
    icon = '🎙️';
    phongCach = 'Kể chuyện · Tự sự';
    cls = 'the-giong__avatar--doctruyen';
  } else if (fullText.includes('công đức') || fullText.includes('trang nghiêm')) {
    icon = '🏛️';
    phongCach = 'Trang nghiêm · Nghi lễ';
    cls = 'the-giong__avatar--congduc';
  } else if (fullText.includes('quảng cáo') || fullText.includes('tiktok')) {
    icon = '🛍️';
    phongCach = 'Quảng cáo · Sôi nổi';
    cls = 'the-giong__avatar--quangcao';
  } else if (fullText.includes('bản xứ') || (g.ngonNgu && g.ngonNgu !== 'vi')) {
    icon = '🌐';
    phongCach = 'Quốc tế · Bản xứ';
    cls = 'the-giong__avatar--tunhien';
  }

  // 4. Dòng mô tả chi tiết phong phú (Full Rich Subtitle with Suggestions)
  let dongChiTiet = phu;
  if (!dongChiTiet || dongChiTiet === 'Giọng dựng sẵn trong mô hình') {
    if (khuyenDungGoc) {
      dongChiTiet = `${vung || 'Toàn quốc'} · ${phongCach} · Gợi ý: ${khuyenDungGoc}`;
    } else if (moTa) {
      dongChiTiet = moTa;
    } else {
      dongChiTiet = `${tagGioiVung} · ${phongCach} · Đọc sách báo và tài liệu`;
    }
  }

  return { icon, tagGioiVung, phongCach, cls, tenChinh, dongChiTiet };
}

function chuChanGiong(S, D) {
  const r = locGiong(S, D);
  const tong = (D.cuaToi || []).length + (D.coSan || []).length;
  return [`Đang xem ${r.cuaToi.length + r.coSan.length} trên ${tong} giọng`, D.boNho].filter(Boolean).join(' · ');
}

function giongDangDung(S, D) {
  const g = [...(D.cuaToi || []), ...(D.coSan || [])].find((x) => x.dangDung);
  const ten = tenHoSoDangMo(S);
  return g && ten ? `Giọng đang dùng cho hồ sơ “${ten}”: ${g.ten}` : '';
}

function tenHoSoDangMo(S) {
  const h = S && S.profiles && S.profiles[S.profile];
  return h ? h.ten : '';
}

/* Menu «⋯» của một thẻ. Vẽ MỘT lần cho cả màn chứ không vẽ trong từng thẻ. Xoá
   nằm cuối, sau vạch ngăn, và còn phải qua hộp hỏi nữa. */
function veMenuGiong(S, D) {
  const m = S.menuGiong;
  const g = m && [...(D.cuaToi || []), ...(D.coSan || [])].find((x) => x.id === m.id);
  if (!g) return '';
  const muc = [
    ...(g.rieng ? [['doiten', 'Đổi tên giọng…'], ['saochep', 'Lưu bản sao tệp mẫu…']] : []),
    // Hồ sơ mới đọc tiếng Việt: giọng không đọc được tiếng Việt thì không mời chọn.
    ...(g.macDinh || g.daNgonNgu || (g.ngonNgu || 'vi') === 'vi'
      ? [['macdinh', g.macDinh ? 'Bỏ chọn làm giọng mặc định' : 'Đặt làm giọng mặc định cho hồ sơ mới']] : []),
    ['chitiet', 'Xem chi tiết giọng'],
  ];
  return `<div class="giongkho__chan-menu" data-dongmenugiong="1"></div>
    <div class="giongkho__menu" role="menu" aria-label="Tuỳ chọn cho giọng ${esc(g.ten)}"
         style="left:${Math.round(m.x)}px;top:${Math.round(m.y)}px">
      ${muc.map(([ma, nhan]) => `<button class="roi__muc giongkho__muc" role="menuitem" data-viecgiong="${ma}">${nhan}</button>`).join('')}
      ${g.rieng ? `<div class="roi__ngan"></div>
      <button class="roi__muc giongkho__muc giongkho__muc--xoa" role="menuitem" data-viecgiong="xoa">Xoá giọng này khỏi máy</button>` : ''}
    </div>`;
}

function veTheGiong(g, S) {
  const dangNghe = !!(g.dangNgheThu || (S && S.dangNgheThu === g.id));
  const daNgu = !!g.daNgonNgu;
  const dsNgonNgu = Array.isArray(g.dsNgonNgu) && g.dsNgonNgu.length > 0
    ? g.dsNgonNgu
    : (daNgu ? DS_LOC_NGON_NGU.map((x) => x.ma) : [g.ngonNgu || 'vi']);
  const laTatCa = daNgu || dsNgonNgu.length === DS_LOC_NGON_NGU.length;
  const moMenu = S && S.moMenuLangGiongId === g.id;

  const { icon, tagGioiVung, phongCach, cls, tenChinh, dongChiTiet } = layThongTinGiongChiTiet(g);

  const tenHoSo = tenHoSoDangMo(S);
  let btnLabel = '';
  if (laTatCa) {
    btnLabel = '🌐 Đa ngữ (28) ▾';
  } else if (dsNgonNgu.length > 1) {
    const flags = dsNgonNgu.slice(0, 2).map((c) => (DS_LOC_NGON_NGU.find((x) => x.ma === c) || {}).co || '').filter(Boolean).join('');
    btnLabel = `${flags} (${dsNgonNgu.length}) ▾`;
  } else {
    const langObj = DS_LOC_NGON_NGU.find((x) => x.ma === dsNgonNgu[0]) || { co: '🇻🇳', ten: 'Tiếng Việt' };
    btnLabel = `${langObj.co} ${langObj.ten} ▾`;
  }

  return `<div class="the-giong${g.dangDung ? ' dung' : ''}" style="position:relative">
    <!-- Tầng 1: Avatar Icon + Tên Giọng To Rõ + Badges (Đang dùng / Xoá) -->
    <div class="the-giong__dau">
      <span class="the-giong__avatar ${cls}">${icon}</span>
      <div class="the-giong__info-ten">
        <span class="the-giong__ten" title="${esc(g.ten)}">${esc(tenChinh)}</span>
        <span class="the-giong__phongcach-sub" title="${esc(phongCach)}">${esc(phongCach)}</span>
      </div>
      ${g.dangDung ? '<span class="the-giong__nhan">✓ Đang dùng</span>' : ''}
    </div>

    <!-- Tầng 2: Tag Thể Loại & Nút Đa Ngôn Ngữ -->
    <div class="the-giong__hang-tag">
      <span class="the-giong__tag-phongcach" title="${esc(tagGioiVung)}">${esc(tagGioiVung)}</span>
      <button class="the-giong__dangu-btn${laTatCa || dsNgonNgu.length > 1 ? ' bat' : ''}" data-toggledangu="${esc(g.id)}" title="Bấm để chọn 1 hoặc nhiều ngôn ngữ phát âm">
        ${btnLabel}
      </button>
    </div>

    ${moMenu ? `
      <div class="the-giong__menu-lang" style="position:absolute;top:40px;left:20px;right:10px;z-index:99;background:var(--card-bg,#fff);border:1px solid var(--stroke);border-radius:8px;box-shadow:0 8px 24px rgba(0,0,0,.2);max-height:280px;display:flex;flex-direction:column;padding:6px">
        <div style="font-size:11px;font-weight:700;color:var(--txt3);padding:4px 8px;text-transform:uppercase;display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid var(--stroke);flex:none">
          <span>Chọn ngôn ngữ (${dsNgonNgu.length}/28)</span>
          <button class="lienket" data-dongmenulang="${esc(g.id)}" style="font-size:11px;cursor:pointer">Đóng</button>
        </div>
        <div style="flex:1;min-height:0;overflow-y:auto;padding:4px 0">
          <label style="display:flex;align-items:center;gap:8px;padding:6px 8px;font-size:12.5px;font-weight:600;color:var(--txt);cursor:pointer;user-select:none;border-radius:4px" class="giongkho__item-ngonngu">
            <input type="checkbox" data-checklang="${esc(g.id)}" data-langcode="all" ${laTatCa ? 'checked' : ''} style="accent-color:var(--acc);cursor:pointer;width:15px;height:15px">
            <span style="font-size:14px">🌐</span>
            <span style="flex:1">Đa ngôn ngữ (Tất cả 28 thứ tiếng)</span>
          </label>
          <div style="height:1px;background:var(--divider);margin:4px 0"></div>
          ${DS_LOC_NGON_NGU.map((l) => {
            const isChecked = laTatCa || dsNgonNgu.includes(l.ma);
            return `
              <label style="display:flex;align-items:center;gap:8px;padding:5px 8px;font-size:12px;color:var(--txt);cursor:pointer;user-select:none;border-radius:4px" class="giongkho__item-ngonngu">
                <input type="checkbox" data-checklang="${esc(g.id)}" data-langcode="${l.ma}" ${isChecked ? 'checked' : ''} style="accent-color:var(--acc);cursor:pointer;width:15px;height:15px">
                <span>${l.co}</span>
                <span style="flex:1">${l.ten}</span>
              </label>
            `;
          }).join('')}
        </div>
        <div style="padding:6px 8px 2px;border-top:1px solid var(--stroke);display:flex;justify-content:flex-end;flex:none">
          <button class="nut nut--acc" data-dongmenulang="${esc(g.id)}" style="font-size:11.5px;padding:2px 10px;height:24px">Xong</button>
        </div>
      </div>
    ` : ''}

    <!-- Tầng 3: Sóng Âm Waveform sống động -->
    ${veSongAm(g)}

    <!-- Tầng 4: Metadata thông tin chi tiết đầy đủ -->
    <div class="the-giong__phu" title="${esc(dongChiTiet)}">
      <span class="the-giong__dot-indicator"></span>
      <span class="the-giong__phu-text">${esc(dongChiTiet)}</span>
    </div>

    <!-- Tầng 5: Bộ Nút Hành Động -->
    <div class="the-giong__nut">
      <button class="nut nut--vien${dangNghe ? ' nut--dang' : ''} the-giong__btn-nghe"
              data-nghegiong="${esc(g.id)}"
              title="${dangNghe ? 'Dừng nghe thử' : 'Nghe thử một câu bằng giọng này'}">
        ${ic(dangNghe ? 'dunghan' : 'tamgiac', 11)} <span>${dangNghe ? 'Dừng' : 'Nghe thử'}</span>
      </button>
      ${g.dangDung
        ? '<span class="the-giong__dangdung">✓ Đang dùng</span>'
        : `<button class="nut nut--acc the-giong__btn-chon" data-giong="${esc(g.id)}"
                   title="${esc(tenHoSo ? `Dùng giọng này cho hồ sơ “${tenHoSo}”` : 'Dùng giọng này cho hồ sơ đang mở')}">Dùng cho hồ sơ này</button>`}
      <button class="nut nut--vien the-giong__btn-them" data-menugiong="${esc(g.id)}" aria-haspopup="menu"
              title="Tuỳ chọn khác cho giọng này" aria-label="Tuỳ chọn khác cho giọng ${esc(g.ten)}">⋯</button>
    </div>
    ${g.macDinh ? '<div class="the-giong__macdinh">Mặc định cho hồ sơ mới</div>' : ''}
  </div>`;
}

/* Ô nét đứt cuối nhóm "Giọng của tôi" — chỗ bắt đầu nhân bản giọng mới.
   Lúc đang nhân bản thì chính ô này báo tiến độ: việc chạy vài phút, không
   nói gì là người dùng tưởng máy treo và bấm lại lần nữa. */
function veTheNhanBan(S) {
  if (S.dangNhanBan) {
    return `<button class="the-giong the-giong--moi dang" data-nhanbangiong="1">
      <span class="cham cham--acc"></span>
      <div class="the-giong__ten">Đang nhân bản giọng…</div>
      <div class="the-giong__phu">Bước ${buocNhanBan(S.tienDoGiong)}/3 · ${BUOC_NHAN_BAN[buocNhanBan(S.tienDoGiong)]}</div>
      <div class="the-giong__phu">Việc này mất vài phút. Bấm để xem tiến độ.</div>
    </button>`;
  }
  return `<button class="the-giong the-giong--moi" data-nhanbangiong="1">
    ${ic('cong', 26)}
    <div class="the-giong__ten">Nhân bản giọng mới</div>
    <div class="the-giong__phu">Chuẩn 6s – 10s · Có kịch bản mẫu sẵn</div>
  </button>`;
}

/* Sóng âm: chỉ vẽ khi ĐỌC ĐƯỢC tệp mẫu thật. Giọng dựng sẵn không có tệp mẫu
   nên chỗ này để trống — vẽ một dải sóng bịa ra thì nhìn thẻ nào cũng như thẻ
   nào, và người dùng mất luôn cách nhận ra mẫu thu của mình bị rè hay im. */
function veSongAm(g) {
  if (!g.song || !g.song.length) return '<div class="the-giong__song"></div>';
  return `<div class="the-giong__song">${g.song.map((v) => `
    <i style="height:${Math.max(6, Math.round(v * 28))}px"></i>`).join('')}</div>`;
}

if (typeof window !== 'undefined') {
  window.DS_LOC_NGON_NGU = DS_LOC_NGON_NGU;
}

if (typeof module !== 'undefined') {
  module.exports = { LOC_VUNG, veManGiong, veTheGiong, veThanGiong, locGiong, gioiCua, LOC_GIONG, LOC_GIOI, DS_LOC_NGON_NGU };
}

