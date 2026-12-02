/* Kiểm màn Thư viện giọng bằng chính mã của sản phẩm.

   Hai nửa:
     - bộ lọc THẬT (locGiong) chạy trên danh sách giọng THẬT, lấy từ Python qua
       đúng hàm mà moi_thu_vien_giong vẫn gọi;
     - giao-dien.js THẬT trong DOM giả, bấm nút bằng handler thật, Python giả
       chỉ nhận những tên hàm được khai — gọi nhầm tên là lộ ngay.

   Không mở cửa sổ, không phát tiếng, không đụng data/.
   Chạy:  node tests/kiem-thu-vien-giong.mjs */

import { readFileSync } from 'fs';
import { spawnSync } from 'child_process';
import { createContext, runInContext } from 'vm';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const DIR = dirname(fileURLToPath(import.meta.url));
const GOC = join(DIR, '..');
const UI = join(GOC, 'src', 'web');

let dat = 0, lech = 0;
function ok(dk, nhan, them) {
  if (dk) dat += 1; else lech += 1;
  console.log(`  ${dk ? 'ĐẠT ' : 'LỆCH'} ${nhan}${!dk && them !== undefined ? '  →  ' + JSON.stringify(them) : ''}`);
}

/* ---------------------------------------------------- giọng thật từ Python */
const MA_PY = `
import sys, json
sys.path.insert(0, ${JSON.stringify(GOC)})
from src.core import ds_giong, du_lieu, thu_vien_giong
import DocCongDuc as engine
v = [g for g in du_lieu.danh_sach_giong(ds_giong.doc_nhanh()) if not g['rieng']]
# Giong rieng gia, KHONG doc kho that cua may dang chay bai.
rieng = [
  dict(id='rieng_001', ten='Giọng bà nội', file='', do_khop=0.71),
  dict(id='rieng_002', ten='Chú Ba (Nam miền Nam - trầm)', file=''),
  dict(id='rieng_003', ten='Cô Tư (nữ)', file=''),
]
engine.doc_ds_giong_rieng = lambda: [dict(g) for g in rieng]
v += du_lieu.danh_sach_giong([dict(id=g['id'], ten=g['ten']) for g in rieng])
sys.stdout.buffer.write(json.dumps(thu_vien_giong.du_lieu(v, 'Minh Đức'), ensure_ascii=False).encode('utf-8'))
`;
const py = spawnSync(process.env.PYTHON || 'py', ['-'],
  { cwd: GOC, encoding: 'utf8', input: MA_PY, env: { ...process.env, PYTHONUTF8: '1' } });
if (py.status !== 0) {
  console.error('Không lấy được danh sách giọng từ Python:\n' + (py.stderr || py.error));
  process.exit(1);
}
const KHO = JSON.parse(py.stdout.slice(py.stdout.indexOf('{')));

/* ------------------------------------------------- giao diện thật, DOM giả */
let HTML = '', LOPNOI = '';
const batSuKien = {};
const NUT = {};                     // phần tử có id mà bài kiểm tự đặt vào trang

function nutGia(id = '') {
  const n = {
    id, dataset: {}, style: {}, value: '', checked: false, scrollTop: 0,
    classList: { toggle() {}, add() {}, remove() {}, contains: () => false },
    focus() {}, blur() {}, remove() {}, appendChild() {}, select() {},
    setAttribute() {}, getAttribute: () => null, addEventListener() {},
    querySelector: () => nutGia(), querySelectorAll: () => [], closest: () => null,
    getBoundingClientRect: () => ({ left: 100, top: 100, right: 144, bottom: 144, width: 44, height: 44 }),
  };
  Object.defineProperty(n, 'innerHTML', {
    configurable: true,
    get: () => '',
    set(v) { if (id === 'goc') HTML = v; if (id === 'lopnoi') LOPNOI = v; },
  });
  return n;
}

const hen = [];                     // đồng hồ giả: giữ lại để bài tự cho chạy
const ctx = {
  console: { ...console, warn() {}, error() {} },
  setInterval: () => 0, clearInterval() {},
  setTimeout: (f, ms) => { hen.push({ f, ms }); return hen.length; },
  clearTimeout: (i) => { if (hen[i - 1]) hen[i - 1].f = null; },
  location: { search: '' }, URLSearchParams,
  requestAnimationFrame: (f) => { f(); return 0; },
  document: {
    documentElement: { dataset: {}, style: { setProperty() {}, removeProperty() {} } },
    body: { appendChild() {} }, activeElement: { tagName: 'DIV' },
    querySelector: (s) => (s === '#goc' ? ctx.__goc : s === '#lopnoi' ? ctx.__noi
      : s === '#cuon' ? null : (NUT[s] || nutGia())),
    querySelectorAll: () => [],
    getElementById: (id) => (id === 'lopnoi' ? ctx.__noi : NUT['#' + id] || null),
    createElement: () => nutGia(),
    createRange: () => ({ setStart() {}, setEnd() {}, collapse() {}, selectNodeContents() {}, toString: () => '' }),
    addEventListener: (t, f) => { (batSuKien[t] = batSuKien[t] || []).push(f); },
  },
  window: {
    addEventListener() {}, innerWidth: 1280, innerHeight: 800,
    confirm: () => { ctx.__daHoiTrinhDuyet = true; return true; },
  },
  localStorage: { getItem: () => null, setItem() {} },
  module: undefined,
};
ctx.__goc = nutGia('goc');
ctx.__noi = nutGia('lopnoi');
ctx.confirm = ctx.window.confirm;
ctx.globalThis = ctx;
createContext(ctx);
for (const f of ['du-lieu-mau.js', 'trang-thai.js', 'tinh-huong.js', 'cau-noi.js',
  'hop-thoai.js', 'man-soat.js', 'man-giong.js', 'man-tudien.js', 'man-caidat.js', 'giao-dien.js']) {
  runInContext(readFileSync(join(UI, f), 'utf8'), ctx, { filename: f });
}
const chay = (ma) => runInContext(ma, ctx, { filename: 'kiem' });
const J = JSON.stringify;

/* Python giả. Chỉ tên được khai mới tồn tại. */
let goi = [];
function batPython(bo) {
  goi = [];
  ctx.window.pywebview = { api: Object.fromEntries(Object.entries(bo).map(([ten, f]) =>
    [ten, (...ts) => { goi.push([ten, ...ts]); return Promise.resolve(typeof f === 'function' ? f(...ts) : f); }])) };
}
const daGoi = (ten) => goi.filter((g) => g[0] === ten);
const nghi = async () => { for (let i = 0; i < 60; i += 1) await Promise.resolve(); };

/* Bấm chuột thật vào handler click. `ds` là dataset của nút. */
function bam(sel, ds = {}) {
  const nut = nutGia(sel.startsWith('#') ? sel.slice(1) : '');
  nut.dataset = ds;
  nut.closest = (s) => (String(s).split(',').some((x) => x.trim() === sel) ? nut : null);
  nut.matches = (s) => s === sel;
  (batSuKien.click || []).forEach((f) => f({ target: nut, stopPropagation() {}, preventDefault() {} }));
}

const chuThuong = (html) => html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ');

/* ================================================================== bộ lọc */
console.log('--- Lọc giới tính trên danh sách giọng thật ---');
{
  const loc = (gioi) => {
    const r = JSON.parse(chay(`JSON.stringify(locGiong(${J({ giongGioi: gioi })}, ${J(KHO)}))`));
    return r.cuaToi.concat(r.coSan);
  };
  const nu = loc('Nữ'), nam = loc('Nam'), tat = loc('Tất cả');
  const maNam = nam.map((g) => g.id);
  ok(KHO.coSan.length > 20, 'danh sách giọng thật không rỗng', KHO.coSan.length);
  ok(nu.length > 10, `«Nữ» ra giọng (${nu.length})`, nu.length);
  ok(nam.length > 10, `«Nam» ra giọng (${nam.length})`, nam.length);
  ok(!nu.some((g) => maNam.includes(g.id)), 'không giọng nào vừa Nam vừa Nữ');
  ok(nu.every((g) => !/\(nam\)/i.test(g.ten)), 'không giọng «(Nam)» nào lọt vào «Nữ»');
  ok(nam.every((g) => !/\(nữ\)/i.test(g.ten)), 'không giọng «(Nữ)» nào lọt vào «Nam»',
    nam.filter((g) => /\(nữ\)/i.test(g.ten)).map((g) => g.ten));
  ok(KHO.coSan.filter((g) => /\(nữ\)/i.test(g.ten)).every((g) => nu.some((x) => x.id === g.id)),
    'mọi giọng ghi «(Nữ)» trong tên đều nằm dưới «Nữ»');
  ok(tat.length === KHO.coSan.length + KHO.cuaToi.length, '«Tất cả» không giấu giọng nào');
  const gioiRieng = Object.fromEntries(KHO.cuaToi.map((g) => [g.id, g.gioi]));
  ok(gioiRieng.rieng_001 === '', 'giọng riêng không ghi giới tính thì để trống, không đoán «Nam»', gioiRieng);
  ok(gioiRieng.rieng_002 === 'Nam' && gioiRieng.rieng_003 === 'Nữ',
    'giọng riêng ghi giới tính trong tên thì nhận đúng', gioiRieng);
  const quynhAnh = KHO.coSan.find((g) => /^Quỳnh Anh/.test(g.ten));
  ok(quynhAnh && quynhAnh.gioi === 'Nữ' && quynhAnh.vung === 'Miền Bắc',
    'giọng ngoài danh mục lấy giới tính và miền của chính nó', quynhAnh);

  const lop = (g) => chay(`gioiCua(${J(g)})`);
  ok(lop({ ten: 'Lan', moTa: 'giọng nữ trẻ' }) === 'Nữ', 'trường giới tính trống thì dò chữ «nữ»');
  ok(lop({ ten: 'Hùng', moTa: 'giọng Nam trầm, miền Nam' }) === 'Nam', 'dò chữ «nam»');
  ok(lop({ ten: 'A', moTa: 'miền Nam, Việt Nam' }) === '', '«miền Nam», «Việt Nam» không phải giới tính');
  ok(lop({ gioi: 'Nữ', ten: 'A', moTa: 'giọng nam' }) === 'Nữ', 'trường của Python thắng chữ trong mô tả');

  chay(`duLieuGiong = ${J(KHO)}; S = {...S, giongGioi: 'Nữ'}`);
  let vao = '';
  const than = nutGia('than');
  Object.defineProperty(than, 'innerHTML', { set(v) { vao = v; }, get: () => vao });
  NUT['.giongkho__than'] = than;
  const truoc = hen.length;
  batSuKien.input.forEach((f) => f({ target: { id: 'oTimGiong', value: 'trúc ly', dataset: {}, closest: () => null } }));
  hen.slice(truoc).forEach((h) => h.f && h.f());
  ok(/Trúc Ly/.test(vao) && !/Minh Đức/.test(vao), 'gõ ô tìm khi đang lọc «Nữ» vẫn ra giọng nữ', vao.length);
  delete NUT['.giongkho__than'];
  chay(`S = {...S, giongGioi: 'Tất cả', giongTim: ''}`);
}


/* ============================================================= giọng giả ngắn */
const GIONG_PY = () => ({ giong: [
  { id: 'Minh Đức', ten: 'Minh Đức (Nam)', ngon_ngu: 'vi', rieng: false },
  { id: 'Trúc Ly', ten: 'Trúc Ly (Nữ)', ngon_ngu: 'vi', rieng: false },
  { id: 'en-US-GuyNeural', ten: 'Guy', ngon_ngu: 'en', rieng: false },
  { id: 'rieng_001', ten: 'Giọng bà nội', ngon_ngu: 'vi', rieng: true },
], dangDung: '' });
const THU_VIEN = (bo) => ({ ...KHO, cuaToi: KHO.cuaToi.filter((g) => g.id !== bo) });
const ho = () => JSON.parse(chay('JSON.stringify(S.profiles)'));
const toast = () => JSON.parse(chay('JSON.stringify(S.toast || null)'));

async function dungCanh(api = {}) {
  ctx.__daHoiTrinhDuyet = false;
  batPython({ doi_giong: true, moi_dat_ngon_ngu: true, moi_dat_phong_cach: true,
    moi_danh_sach_giong: GIONG_PY, moi_thu_vien_giong: () => THU_VIEN(''), ...api });
  chay(`datGiongThat(${J(GIONG_PY())}); duLieuGiong = ${J(KHO)};
    S = {...S, man: 'giong', toast: false, hopTin: null, menuGiong: null, hopTenGiong: null,
      exporting: false, dangNhanBan: false, nhanBanWizard: null, dangNgheThu: '', view: 'san_sang',
      profile: 0, profiles: S.profiles.slice(0, 3).map((h, i) => ({...h,
        ten: ['Bản tin', 'Sách nói', 'Tiếng Anh'][i], ngonNgu: ['vi', 'vi', 'en'][i],
        giong: ['rieng_001', 'Minh Đức', 'rieng_001'][i],
        giongTheoNgonNgu: i === 1 ? { vi: 'Minh Đức', fr: 'rieng_001' } : { vi: 'rieng_001' } }))};
    giongDaGui = 'rieng_001'; ve();`);
  await nghi(); goi = [];
}
const nutLopNoi = (id) => {            // phần tử mà veLopNoi() gắn onclick vào
  const n = nutGia(id); NUT['#' + id] = n;
  ctx.__noi.querySelector = (s) => NUT[s] || null;
  return n;
};
const chonTrongHop = async (ma) => {
  const n = nutLopNoi('tin_' + ma); chay('veLopNoi()'); n.onclick(); await nghi();
};

console.log('--- Xoá giọng ---');
{
  await dungCanh({ xoa_giong: () => ({ thuVien: {} }) });
  chay(`xoaGiongRieng('rieng_001', 'Giọng bà nội')`);
  const chu = chuThuong(LOPNOI);
  ok(!ctx.__daHoiTrinhDuyet, 'không dùng hộp hỏi của trình duyệt');
  ok(/Xoá Giọng bà nội khỏi máy\?/.test(chu) && /không lấy lại được/.test(chu), 'hộp hỏi nói rõ hậu quả', chu);
  ok(/“Bản tin”.*chuyển về Minh Đức/.test(chu) && /“Tiếng Anh”.*chuyển về Guy/.test(chu) && !/“Sách nói” đang/.test(chu),
    'hộp hỏi kể đúng hồ sơ nào chuyển về giọng nào', chu);
  ok(/nut--acc"\s+id="tin_huy"/.test(LOPNOI), 'nút an toàn là nút nổi bật');
  await chonTrongHop('huy');
  ok(daGoi('xoa_giong').length === 0, 'bấm Quay lại thì không xoá gì');

  chay(`xoaGiongRieng('rieng_001', 'Giọng bà nội')`);
  ctx.window.pywebview.api.moi_danh_sach_giong = () => Promise.resolve(
    { giong: GIONG_PY().giong.filter((g) => g.id !== 'rieng_001') });
  ctx.window.pywebview.api.moi_thu_vien_giong = () => Promise.resolve(THU_VIEN('rieng_001'));
  await chonTrongHop('xoa');
  ok(J(daGoi('xoa_giong')) === J([['xoa_giong', 'rieng_001']]), 'bấm Xoá giọng thì gọi xoá đúng mã');
  const h = ho();
  ok(h[0].giong === 'Minh Đức' && h[1].giong === 'Minh Đức' && h[2].giong === 'en-US-GuyNeural',
    'mọi hồ sơ dùng giọng ấy chuyển sang giọng còn trên máy', h.map((x) => x.giong));
  ok(!J(h).includes('rieng_001'), 'không chỗ nào trong hồ sơ còn nhớ mã đã xoá');
  ok(!chay(`GIONG.some((g) => g.ma === 'rieng_001')`), 'ô chọn giọng không còn giọng đã xoá');
  ok(daGoi('doi_giong').some((x) => x[1] === 'Minh Đức'), 'máy đọc được báo đổi giọng');
  ok(/Đã xoá giọng/.test(toast().tieuDe) && /Bản tin.*Minh Đức/.test(toast().ten), 'báo kết quả', toast());

  await dungCanh({ xoa_giong: () => ({ loi: 'Đang bận.' }) });
  chay(`xoaGiongRieng('rieng_001', 'Giọng bà nội')`);
  await chonTrongHop('xoa');
  ok(ho()[0].giong === 'rieng_001' && /vẫn còn nguyên/.test(toast().ten), 'xoá hỏng: hồ sơ giữ nguyên và nói lỗi', toast());

  for (const co of ['exporting', 'dangNhanBan']) {
    await dungCanh({ xoa_giong: () => ({}) });
    chay(`S = {...S, ${co}: true}; xoaGiongRieng('rieng_001', 'X')`);
    ok(!chay('S.hopTin') && /Chờ/.test(toast().ten), `đang bận (${co}) thì không cho xoá và nói lý do`, toast());
  }
  await dungCanh();
  chay(`GIONG.find((g) => g.ma === 'Trúc Ly').macDinh = true`);
  ok(chay(`giongThayThe(S.profiles[0], 'rieng_001')`) === 'Trúc Ly', 'có giọng mặc định thì chuyển về giọng mặc định');
  ok(chay(`giongThayThe(S.profiles[2], 'rieng_001')`) === 'en-US-GuyNeural', 'hồ sơ ngoại ngữ không bị chuyển về giọng không đọc được');
}

console.log('--- Menu «⋯» và đổi tên ---');
{
  await dungCanh({ moi_doi_ten_giong: (id, ten) => (ten === 'Trùng' ? { loi: 'Đã có giọng tên “Trùng”.' } : { thanhCong: true, ten }) });
  ok(!/data-xoagiong/.test(HTML), 'thẻ không còn phơi nút Xoá');
  const soThe = (HTML.match(/data-nghegiong=/g) || []).length;
  ok((HTML.match(/data-menugiong=/g) || []).length === soThe && soThe > 20, 'thẻ nào cũng có nút «⋯»', soThe);
  bam('[data-menugiong]', { menugiong: 'rieng_001' });
  ok(['doiten', 'saochep', 'macdinh', 'chitiet', 'xoa'].every((v) => HTML.includes(`data-viecgiong="${v}"`)),
    'giọng riêng có đủ năm việc');
  bam('[data-dongmenugiong]');
  ok(!/giongkho__menu"/.test(HTML), 'bấm ra ngoài thì menu đóng');
  bam('[data-menugiong]', { menugiong: 'Minh Đức' });
  ok(/data-viecgiong="macdinh"/.test(HTML) && !/data-viecgiong="(xoa|doiten|saochep)"/.test(HTML),
    'giọng có sẵn không bày việc không làm được');
  batSuKien.keydown.forEach((f) => f({ key: 'Escape', target: nutGia(), preventDefault() {}, stopPropagation() {} }));
  ok(!chay('S.menuGiong'), 'phím Esc đóng menu');

  bam('[data-menugiong]', { menugiong: 'rieng_001' });
  bam('[data-viecgiong]', { viecgiong: 'chitiet' });
  ok(/Giọng của tôi/.test(chuThuong(LOPNOI)), 'Xem chi tiết mở hộp thông tin', chuThuong(LOPNOI));
  chay('dat({...S, hopTin: null})');

  bam('[data-menugiong]', { menugiong: 'rieng_001' });
  const o = nutLopNoi('tenGiongMoi');
  bam('[data-viecgiong]', { viecgiong: 'doiten' });
  ok(/value="Giọng bà nội"/.test(LOPNOI), 'hộp đổi tên mở sẵn tên cũ');
  o.value = 'Trùng'; await chay('luuTenGiong()'); await nghi();
  ok(/Đã có giọng tên/.test(LOPNOI) && /role="alert"/.test(LOPNOI), 'tên trùng thì báo ngay trong hộp, không đóng');
  ok(/value="Trùng"/.test(LOPNOI), 'chữ vừa gõ còn nguyên');
  o.value = 'Giọng mẹ'; await chay('luuTenGiong()'); await nghi();
  ok(J(daGoi('moi_doi_ten_giong').pop()) === J(['moi_doi_ten_giong', 'rieng_001', 'Giọng mẹ'])
    && !chay('S.hopTenGiong') && /Giọng mẹ/.test(toast().ten), 'đổi tên xong thì đóng hộp và báo');
  delete NUT['#tenGiongMoi'];

  await dungCanh({ moi_dat_giong_mac_dinh: () => ({ thanhCong: true }), moi_luu_ban_sao_mau: () => ({ huy: true }) });
  await chay(`VIEC_GIONG.macdinh(timTheGiong('Minh Đức'))`); await nghi();
  ok(J(daGoi('moi_dat_giong_mac_dinh')[0]) === J(['moi_dat_giong_mac_dinh', 'Minh Đức'])
    && /mặc định/.test(toast().tieuDe), 'đặt giọng mặc định gọi đúng mã và báo');
  chay('S = {...S, toast: false}');
  await chay(`VIEC_GIONG.saochep(timTheGiong('rieng_001'))`);
  ok(!toast(), 'huỷ hộp lưu tệp thì không báo lỗi');
  chay(`GIONG.find((g) => g.ma === 'Trúc Ly').macDinh = true; LENH['Tạo hồ sơ mới']()`);
  ok(ho().pop().giong === 'Trúc Ly', 'hồ sơ tạo mới nhận giọng mặc định', ho().pop().giong);
}

{
  await dungCanh();
  const ngoai = KHO.coSan.find((g) => (g.ngonNgu || 'vi') !== 'vi' && !g.daNgonNgu);
  ok(!!ngoai, 'danh sách thật có giọng chỉ đọc ngoại ngữ');
  bam('[data-menugiong]', { menugiong: ngoai && ngoai.id });
  ok(/data-viecgiong="chitiet"/.test(HTML) && !/data-viecgiong="macdinh"/.test(HTML),
    'giọng chỉ đọc ngoại ngữ không được mời làm mặc định cho hồ sơ mới');
}

console.log('--- Chọn giọng cho hồ sơ ---');
{
  await dungCanh();
  bam('[data-giong]', { giong: 'Trúc Ly' });
  ok(ho()[0].giong === 'Trúc Ly' && daGoi('doi_giong').some((x) => x[1] === 'Trúc Ly'), 'hồ sơ và máy đọc đổi giọng');
  ok(/Đã đổi giọng cho hồ sơ Bản tin/.test(toast().tieuDe) && /Trúc Ly/.test(toast().ten), 'báo rõ hồ sơ nào, giọng nào', toast());
  ok(/Dùng cho hồ sơ này/.test(HTML), 'nút nói rõ là dùng cho hồ sơ');
  bam('[data-baonut]', { baonut: 'vechinh' });
  ok(chay('S.man') === 'chinh' && !toast(), 'nút trong thông báo đưa về màn chính');
  bam('[data-giong]', { giong: 'Minh Đức' });
  ok(!toast(), 'đổi giọng ở cột phải thì không hiện thông báo thừa', toast());
  ok(/Một<br>Hai &lt;b&gt;/.test(chay(`veBaoXuatXong({ tieuDe: 'T', ten: 'Một\\nHai <b>' })`)), 'thông báo nhiều dòng xuống dòng, chữ vẫn được thoát');
}

console.log('--- Nhân bản giọng ---');
{
  let traPt;
  const NB = { nhan_ban_giong: null, chon_file_mau: 'C:\\ghi.wav', moi_phan_tich_file_am_thanh: () => traPt };
  const mo = async () => { await dungCanh(NB); chay(`nhanBanGiong(); dat({...S, nhanBanWizard: {...S.nhanBanWizard, buoc: 3, tenGiong: 'Giọng thử'}})`); };
  const bamNut = async (id) => { const n = nutLopNoi(id); chay('veLopNoi()'); await n.onclick(); await nghi(); };
  const w = () => JSON.parse(chay('JSON.stringify(S.nhanBanWizard)'));
  const TOT = { thanhCong: true, thoiLuong: 20, diem: 80, snrDb: 30, speechRatio: 80, peaks: [], goldenWindow: { start: 1, end: 9, duration: 8 } };

  await mo();
  await bamNut('nbBatDau');
  ok(daGoi('nhan_ban_giong').length === 0 && w().loiO.tep && w().loiO.dongY && /id="nbLoi_tep" role="alert"/.test(LOPNOI),
    'thiếu tệp và thiếu xác nhận thì báo tại chỗ, không chạy', w());
  for (const [nhan, pt] of [['đọc hỏng', { thanhCong: false, loi: 'libav err' }], ['không trả lời', null], ['quá ngắn', { ...TOT, thoiLuong: 2 }]]) {
    await mo(); traPt = pt; await bamNut('nbChonTep');
    ok(w().loiO.tep && !w().fileDaChon && !w().phanTich && !w().dangDocTep && !/libav/.test(LOPNOI), `tệp ${nhan}: nói lý do, không nhận tệp`, w());
  }
  await mo(); traPt = { ...TOT, diem: 30 }; await bamNut('nbChonTep');
  ok(/Nên thu lại/.test(LOPNOI) && !/Đạt chuẩn/.test(LOPNOI), 'bản ghi điểm thấp không được khen «Đạt chuẩn»');
  traPt = TOT; await bamNut('nbChonTep');
  ok(w().fileDaChon && w().startTrim === 1 && w().endTrim === 9, 'tệp tốt thì nhận và chọn sẵn đoạn');
  const chk = nutLopNoi('nbDongY'); chay('veLopNoi()');
  chk.onchange({ target: { checked: true } });
  ok(w().dongY === true && /id="nbDongY" checked/.test(LOPNOI), 'ô xác nhận giữ được dấu tích sau khi vẽ lại');
  const soat = (bo) => JSON.parse(chay(`JSON.stringify(soatNhanBan({...S.nhanBanWizard, ...${J(bo)}}))`));
  ok(J(soat({})) === '{}', 'đủ hết thì không còn lỗi nào', soat({}));
  ok(soat({ endTrim: 3 }).doan && soat({ startTrim: 18, endTrim: 60 }).doan, 'đoạn dưới 3 giây (kể cả vượt cuối tệp) bị chặn');
  ok(soat({ tenGiong: '' }).ten && soat({ tenGiong: 'giọng BÀ nội' }).ten, 'tên trống hoặc trùng bị chặn');
  ok(!soat({ dongY: true }).dongY && soat({ dongY: false }).dongY, 'chưa tích xác nhận thì chặn');

  const bd = async () => { delete NUT['#nbTenGiong']; await bamNut('nbBatDau'); };
  await bd();
  ok(J(daGoi('nhan_ban_giong')[0]) === J(['nhan_ban_giong', 'Giọng thử', 'C:\\ghi.wav', 1, 9, false, 'vi']) && w().buoc === 4,
    'bắt đầu thì gửi đúng tên, tệp và đoạn', daGoi('nhan_ban_giong'));
  ctx.window.gd.tienDoGiong('Đang trích xuất đặc trưng âm sắc nơ-ron (VieNeu-TTS)...');
  ok(/Bước 2\/3 · học chất giọng/.test(chuThuong(LOPNOI)) && !/nơ-ron|vector/.test(LOPNOI), 'tiến độ nói bằng lời thường');
  ok(/Đang tạo giọng Giọng thử · bước 2\/3/.test(chuThuong(chay('veTrangThai()'))), 'thanh dưới báo đang tạo giọng');
  ctx.window.gd.giongLoi('Lỗi: tensor <x>');
  await nghi();
  ok(w().buoc === 3 && /dừng ở bước 2\/3/.test(chuThuong(LOPNOI)) && /vẫn còn nguyên/.test(LOPNOI) && /tensor &lt;x&gt;/.test(LOPNOI)
    && /Tạo lại/.test(LOPNOI), 'lỗi hiện ngay trong hộp: bước nào, làm gì tiếp', chuThuong(LOPNOI).slice(0, 300));
  ok(w().fileDaChon && w().dongY && w().tenGiong === 'Giọng thử', 'điều đã điền còn nguyên để tạo lại');

  await bd();
  bam('#nbChayNen');
  ok(!w() && chay('S.dangNhanBan'), 'chạy nền: hộp đóng, việc không huỷ');
  chay('nhanBanGiong()');
  ok(w().buoc === 4 && w().tenGiong === 'Giọng thử', 'bấm Nhân bản lúc đang chạy thì mở lại tiến độ');
  bam('#nbChayNen');
  ctx.window.gd.giongLoi('hỏng'); await nghi();
  ok(!chay('S.dangNhanBan') && /Chưa tạo được giọng/.test(toast().tieuDe), 'lỗi lúc chạy nền vẫn báo', toast());
  bam('[data-baonut]', { baonut: 'taolai' });
  ok(w() && w().buoc === 3 && w().loiMsg === 'hỏng' && w().fileDaChon, 'nút trong báo lỗi mở lại hộp với đủ thông tin', w());
  await bd(); bam('#nbChayNen');
  ctx.window.gd.giongXong('Giọng thử'); await nghi();
  ok(!chay('S.dangNhanBan') && /Giọng thử/.test(toast().ten), 'xong lúc chạy nền thì báo');
  chay(`S = {...S, exporting: false}`);
  ok(!/Voice Cloning/.test(chay(`veHopNhanBanGiong({buoc: 1})`)), 'hộp không dùng chữ tiếng Anh');
  ok(/Học từ 8,0 giây/.test(chuThuong(chay(`veHopNhanBanGiong({buoc: 5, startTrim: 1, endTrim: 9, tenGiong: 'A'})`))), 'bước cuối ghi độ dài mẫu đã học');
}

console.log('--- Thanh lọc, trạng thái rỗng, chân màn ---');
{
  await dungCanh();
  const loc = (bo) => { const r = JSON.parse(chay(`JSON.stringify(locGiong(${J(bo)}, ${J(KHO)}))`)); return [...r.cuaToi, ...r.coSan]; };
  const bac = loc({ giongVung: 'Miền Bắc' });
  ok(bac.length > 3 && bac.every((g) => g.vung === 'Miền Bắc') && bac.length < loc({}).length, `lọc Miền Bắc ra đúng giọng (${bac.length})`);
  ok(/id="locVungGiong"/.test(HTML), 'có ô lọc vùng miền');
  batSuKien.change.forEach((f) => f({ target: { id: 'locVungGiong', value: 'Miền Nam', dataset: {}, closest: () => null, matches: () => false } }));
  ok(chay('S.giongVung') === 'Miền Nam', 'đổi ô vùng miền thì lọc theo');
  ok(new RegExp(`Đang xem ${loc({ giongVung: 'Miền Nam' }).length} trên`).test(chuThuong(HTML)), 'chân màn đếm đúng số giọng đang xem');
  {
    // Tìm KHÔNG phân biệt dấu: gõ không dấu phải ra giọng có dấu.
    const coDau = loc({}).find((g) => /[^\x00-\x7f]/.test(g.ten));
    const khongDau = coDau.ten.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();
    ok(loc({ giongTim: khongDau }).some((g) => g.ten === coDau.ten),
       'tìm không dấu vẫn ra giọng có dấu', `${khongDau} → ${coDau.ten}`);
  }
  chay(`dat({...S, giongVung: 'Tất cả', giongTim: 'zzzz'})`);
  const than = chay('veThanGiong(S, duLieuGiong)');
  ok(/Không có giọng nào khớp/.test(than) && !/Giọng của tôi|data-nhanbangiong/.test(than), 'không khớp thì chỉ nói không khớp');
  bam('[data-bolocgiong]');
  ok(chay('S.giongTim') === '' && /data-menugiong/.test(HTML), 'nút Bỏ lọc đưa danh sách trở lại');
  chay(`duLieuGiong.coSan[0].dangDung = true; ve()`);
  ok(/Giọng đang dùng cho hồ sơ “Bản tin”/.test(chuThuong(HTML)), 'chân màn ghi giọng đang dùng của hồ sơ');
  ok(/giongkho__nut" data-nhanbangiong/.test(HTML), 'thanh công cụ có nút Nhân bản giọng mới');
  chay(`S = {...S, giongLoc: 'cuatoi'}`);
  ok(/data-nhanbangiong/.test(chay(`veThanGiong(S, {cuaToi: [], coSan: []})`)), 'chưa có giọng riêng nào thì ô nhân bản vẫn hiện');
}

console.log(`\n${lech ? 'ĐỎ' : 'XANH'} — ${dat} đạt, ${lech} lệch`);
process.exit(lech ? 1 : 0);
