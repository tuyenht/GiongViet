/* Khung DOM giả dùng chung cho các bài kiểm giao diện: nạp đúng các tệp mã mà
   index.html nạp, cho bấm phím, bấm chuột, gài câu trả lời của Python.

   Nằm trong thư mục con để chay_tat_ca.py không chạy nó như một bài kiểm.

   Khác khung trong kiem-giao-dien.mjs ở một điểm: querySelector('#id') chỉ trả
   phần tử khi id ấy CÓ THẬT trong HTML vừa dựng, và lần nào cũng trả đúng một
   phần tử ấy — nên bài kiểm gọi được chính hàm mà sản phẩm gắn vào onclick. */

import { readFileSync } from 'fs';
import { createContext, runInContext } from 'vm';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

export const UI = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'src', 'web');

export function dungKhung() {
  const html = { goc: '', lopnoi: '' };
  const suKien = {};
  const phanTu = {};
  const hen = [];

  const nut = (id = '') => ({
    id, tagName: 'DIV', dataset: {}, style: {}, value: '', scrollTop: 0, disabled: false,
    textContent: '', daFocus: 0, daSelect: 0,
    classList: { toggle() {}, add() {}, remove() {}, contains: () => false },
    focus() { this.daFocus += 1; ctx.document.activeElement = this; },
    select() { this.daSelect += 1; }, blur() {}, remove() {}, appendChild() {},
    setAttribute() {}, getAttribute: () => null, scrollIntoView() {}, closest: () => null,
    querySelector: (s) => tim(s), querySelectorAll: (s) => timHet(s),
    getBoundingClientRect: () => ({ left: 0, width: 200 }),
    set innerHTML(v) {
      if (id === 'goc' || id === 'lopnoi') {
        html[id] = v;
        for (const k of Object.keys(phanTu)) delete phanTu[k];   // vẽ lại là phần tử mới
      }
    },
    get innerHTML() { return html[id] || ''; },
  });
  const co = (id) => html.goc.includes(`id="${id}"`) || html.lopnoi.includes(`id="${id}"`);
  function tim(s) {
    if (s === '#goc') return goc;
    if (s === '#lopnoi') return lopnoi;
    const m = /^#([\w-]+)$/.exec(s);
    if (m) {
      if (!co(m[1])) return null;
      const id = m[1];
      if (!phanTu[id]) {
        phanTu[id] = nut(id);
        const the = new RegExp(`<(\\w+)[^>]*id="${id}"`).exec(html.goc + html.lopnoi);
        phanTu[id].tagName = the ? the[1].toUpperCase() : 'DIV';
        const gt = new RegExp(`id="${id}"[^>]*value="([^"]*)"`).exec(html.goc + html.lopnoi);
        if (gt) phanTu[id].value = gt[1];
        const trongXuat = html.lopnoi.includes(`id="${id}"`) && html.lopnoi.includes('manXuat');
        phanTu[id].closest = (q) => (q === '#manXuat' && trongXuat ? {} : null);
      }
      return phanTu[id];
    }
    const t = /\[data-tach="([\w-]+)"\]/.exec(s);
    if (t) return timHet('[data-tach]').find((x) => x.dataset.tach === t[1]) || null;
    return null;
  }
  function timHet(s) {
    const m = /^\[data-(tach)\]$/.exec(s);
    if (!m) return [];
    return [...html.lopnoi.matchAll(/data-tach="([\w-]+)"/g)].map((x) => {
      const k = 'tach:' + x[1];
      if (!phanTu[k]) { phanTu[k] = nut(''); phanTu[k].dataset.tach = x[1]; }
      return phanTu[k];
    });
  }
  const goc = nut('goc');
  const lopnoi = nut('lopnoi');

  const ctx = {
    console: { ...console, warn() {}, error() {} },
    setInterval: () => 0, clearInterval() {},
    setTimeout: (f) => { hen.push(f); return hen.length; }, clearTimeout() {},
    location: { search: '' }, URLSearchParams,
    document: {
      documentElement: { dataset: {}, style: { setProperty() {}, removeProperty() {} } },
      body: { appendChild() {} }, activeElement: { tagName: 'BODY' },
      querySelector: (s) => tim(s), querySelectorAll: (s) => timHet(s),
      getElementById: (i) => tim('#' + i), createElement: () => nut(),
      createRange: () => ({ setStart() {}, setEnd() {}, collapse() {},
                            selectNodeContents() {}, toString: () => '' }),
      addEventListener: (t, f) => { suKien[t] = f; },
    },
    window: { addEventListener() {} },
    performance: { now: () => Date.now() },
    requestAnimationFrame: () => 0, cancelAnimationFrame() {},
    localStorage: { getItem: () => null, setItem() {} },
    pywebview: null, module: undefined,
  };
  ctx.globalThis = ctx;
  createContext(ctx);
  for (const f of ['du-lieu-mau.js', 'trang-thai.js', 'tinh-huong.js', 'cau-noi.js',
                   'hop-thoai.js', 'man-soat.js', 'man-giong.js', 'man-tudien.js',
                   'man-caidat.js', 'man-vanbanghep.js', 'giao-dien.js']) {
    runInContext(readFileSync(join(UI, f), 'utf8'), ctx, { filename: f });
  }

  const k = {
    html, ctx, goi: [],
    chay: (ma) => runInContext(ma, ctx, { filename: 'kiem' }),
    phan: (id) => tim('#' + id),
    tach: (ma) => tim(`[data-tach="${ma}"]`),
    nhuong: async () => { for (let i = 0; i < 6; i++) await new Promise((r) => setTimeout(r, 0)); },
    /** Bật Python giả. Tên không khai thì KHÔNG có hàm, y như gọi nhầm tên. */
    python(tra) {
      k.goi.length = 0;
      const mac = { moi_dat_doan: { ok: true }, moi_luu_ho_so: { ok: true },
                    moi_dat_chinh_am: { ok: true }, doi_giong: { ok: true },
                    moi_dung: { ok: true }, moi_dat_ngon_ngu: { ok: true },
                    moi_chuan_bi_doan: null };
      const bo = { ...mac, ...tra };
      ctx.pywebview = { api: Object.fromEntries(Object.keys(bo).map((ten) => [ten, (...ds) => {
        k.goi.push([ten, ...ds]);
        const f = bo[ten];
        return Promise.resolve(typeof f === 'function' ? f(...ds) : f);
      }])) };
      ctx.window.pywebview = ctx.pywebview;
      k.chay("moHinh.trangThai = 'san_sang'");
    },
    tatPython() { ctx.pywebview = null; ctx.window.pywebview = null; },
    /** Chạy những việc sản phẩm đã hẹn giờ (setTimeout), theo thứ tự hẹn. */
    chayHen: async () => { for (const f of hen.splice(0)) await f(); },
    daGoi: (ten) => k.goi.filter((x) => x[0] === ten),
    /** Trả true nếu sản phẩm chặn hành vi mặc định của phím. */
    phim(key, them = {}, tai = null) {
      let chan = false;
      ctx.document.activeElement = tai || { tagName: 'BODY' };
      suKien.keydown({ key, ...them, preventDefault: () => { chan = true; } });
      return chan;
    },
    bam(sel, ds = {}) {
      const o = { dataset: ds, closest: (s) => (s === sel ? o : null) };
      suKien.click({ target: o, preventDefault() {}, stopPropagation() {}, clientX: 0, clientY: 0 });
    },
    /** Nạp một văn bản vào tab đang xem, qua đúng hàm sản phẩm dùng. */
    nap(ten, doan, them = '{}') {
      k.chay(`datTaiLieu(${JSON.stringify({ ten, doan: doan.map((chu) =>
        (typeof chu === 'string' ? { kieu: 'body', chu } : chu)) })}, ${them})`);
    },
  };
  return k;
}

export function boDem() {
  const d = { loi: 0 };
  d.ok = (dk, nhan, them = '') => {
    console.log(`  ${dk ? 'ĐẠT ' : 'LỆCH'} ${nhan}${them !== '' ? '  →  ' + them : ''}`);
    if (!dk) d.loi += 1;
  };
  d.ket = () => {
    console.log(`\n${d.loi === 0 ? 'XANH — khớp hết' : `ĐỎ — ${d.loi} chỗ lệch`}`);
    process.exit(d.loi ? 1 : 0);
  };
  return d;
}
