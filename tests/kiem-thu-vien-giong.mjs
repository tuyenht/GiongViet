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

console.log(`\n${lech ? 'ĐỎ' : 'XANH'} — ${dat} đạt, ${lech} lệch`);
process.exit(lech ? 1 : 0);
