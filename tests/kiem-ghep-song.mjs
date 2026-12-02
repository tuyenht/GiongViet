/* BÀI CANH (xanh = tốt): màn Văn bản ghép chạy thật từ nút bấm tới bài đọc.

   Nạp ĐÚNG các tệp giao diện theo thứ tự index.html, DOM và Python đều giả, rồi
   bấm / đổi ô chọn như người dùng và soi thứ máy SẼ ĐỌC cùng thứ SẼ LƯU. Không
   mở cửa sổ, không phát tiếng, không chạm dữ liệu người dùng.

   Chạy:  node tests/kiem-ghep-song.mjs
*/
import { readFileSync } from 'fs';
import { createContext, runInContext } from 'vm';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const GOC = join(dirname(fileURLToPath(import.meta.url)), '..');
const UI = join(GOC, 'src', 'web');

let HTML = '';
const nghe = {};          // loại sự kiện -> danh sách hàm, KHÔNG ghi đè nhau
let hen = [];             // các setTimeout đang chờ
let nutThat = {};         // ô nhập bày sẵn cho từng phép
const nutGia = (id = '') => ({
  id, dataset: {}, style: {}, value: '', classList: { toggle() {}, add() {}, remove() {}, contains: () => false },
  focus() {}, blur() {}, select() {}, remove() {}, appendChild() {}, querySelector: () => null,
  querySelectorAll: () => [], getBoundingClientRect: () => ({ left: 0, width: 200 }),
  set innerHTML(v) { if (id === 'goc') HTML = v; }, get innerHTML() { return ''; },
});
const ctx = {
  console: { ...console, warn() {}, error() {} },
  setInterval: () => 0, clearInterval() {}, clearTimeout(i) { if (i) hen[i - 1] = null; },
  setTimeout: (f) => hen.push(f), location: { search: '' }, URLSearchParams,
  document: {
    documentElement: { dataset: {}, style: { setProperty() {}, removeProperty() {} } },
    body: { appendChild() {} }, activeElement: { tagName: 'BODY' },
    querySelector: (s) => (s.startsWith('#vbg') || s.startsWith('.vanbanghep')
      ? nutThat[s] || null : s === '#cuon' ? null : (kho[s] = kho[s] || nutGia(s.slice(1)))),
    querySelectorAll: () => [], getElementById: () => null, createElement: () => nutGia(),
    createRange: () => ({ setStart() {}, setEnd() {}, collapse() {}, selectNodeContents() {}, toString: () => '' }),
    addEventListener: (t, f) => { (nghe[t] = nghe[t] || []).push(f); },
  },
  window: { addEventListener() {} }, performance: { now: () => 0 },
  requestAnimationFrame: () => 0, cancelAnimationFrame() {},
  localStorage: { getItem: () => null, setItem() {} }, module: undefined,
};
const kho = {};
ctx.globalThis = ctx;
createContext(ctx);
for (const f of ['du-lieu-mau.js', 'trang-thai.js', 'tinh-huong.js', 'cau-noi.js', 'hop-thoai.js',
                 'man-soat.js', 'man-giong.js', 'man-tudien.js', 'man-caidat.js',
                 'man-vanbanghep.js', 'giao-dien.js']) {
  runInContext(readFileSync(join(UI, f), 'utf8'), ctx, { filename: f });
}
const chay = (ma) => runInContext(ma, ctx, { filename: 'kiem' });
const nhuong = async () => { for (let i = 0; i < 30; i++) await Promise.resolve(); };
const chayHen = async () => { const ds = hen; hen = []; ds.forEach((f) => f && f()); await nhuong(); };
const bam = (sel, ds = {}) => {
  const nut = { dataset: ds, textContent: '', closest: (s) => (s === sel ? nut : null) };
  const e = { target: nut, stopPropagation() {}, preventDefault() {} };
  return Promise.all(nghe.click.map((f) => f(e)));
};
const doi = (tt) => {
  const o = { dataset: {}, blur() {}, closest: () => null, classList: { contains: () => false }, ...tt };
  nghe.change.forEach((f) => f({ target: o }));
};

let loi = 0;
const ok = (dk, nhan, them = '') => {
  console.log(`  ${dk ? 'ĐẠT ' : 'LỆCH'} ${nhan}${them !== '' ? '  →  ' + them : ''}`);
  if (!dk) loi++;
};

/* Python giả. Lời đọc giả mang dấu riêng để thấy ngay ô nào ĐÃ đi qua nó. */
const DOC = { 'Số tiền|500.000': 'năm trăm nghìn đồng', 'Số tiền|200.000': 'hai trăm nghìn đồng',
              'Số tiền|700.000': 'bảy trăm nghìn đồng', 'Số điện thoại|500.000': 'năm không không',
              'Ngày tháng|15/08/2026': 'ngày 15 tháng 8 năm 2026' };
let goi = [];
let bang = {};            // nguồn -> kết quả, hoặc hàm trả Promise
const soTien = (x) => (/^\d{1,3}(\.\d{3})*$/.test(x) ? +x.replace(/\./g, '') : null);
const ngay = (x) => { const m = /^(\d\d)\/(\d\d)\/(\d{4})$/.exec(x); return m ? `${m[3]}-${m[2]}-${m[1]}` : ''; };
const ham = {
  moi_tai_bang_tinh: (n, k, s, d) => (typeof bang[n] === 'function' ? bang[n](s, d) : bang[n]),
  moi_doc_o_ghep: (ds) => ds.map(([c, v]) => ({ noi: DOC[`${c}|${v}`] || v, so: soTien(v), ngay: ngay(v) })),
  moi_luu_van_ban: (t) => ({ ten: t, duongDan: 'C:/x/' + t }),
  moi_luu_ho_so: () => ({ ok: true }), moi_dat_doan_giu_vi_tri: () => ({ ok: true }),
};
ctx.window.pywebview = { api: new Proxy({}, { get: (_, ten) => (...ds) => {
  goi.push([ten, ...JSON.parse(JSON.stringify(ds))]);
  return Promise.resolve(ham[ten] ? ham[ten](...ds) : null);
} }) };

const COT = () => [
  { letter: 'A', head: 'Họ tên', use: '', varName: '{ten}', read: 'Đọc thường' },
  { letter: 'B', head: 'Tổ', use: '', varName: '', read: 'Đọc thường' },
  { letter: 'C', head: 'Số tiền', use: '', varName: '{sotien}', read: 'Số tiền' },
  { letter: 'D', head: 'Ngày', use: '', varName: '', read: 'Ngày tháng' }];
const DONG = () => [
  { A: 'An', B: '2', C: '500.000', D: '15/08/2026' },
  { A: 'Bình', B: '1', C: '200.000', D: '20/08/2026' },
  { A: 'An', B: '2', C: '200.000', D: '25/08/2026' },
  { A: 'Chi', B: '', C: '2 chỉ vàng', D: '' }];
const LINK = 'https://docs.google.com/spreadsheets/d/abc/edit';
const KQ = (them = {}) => ({ thanhCong: true, cols: COT(), rows: DONG(), tongSo: 4, nguon: LINK,
                             sheets: ['Một', 'Hai'], currentSheet: 'Một', headRow: 'Dòng 1', ...them });
/* Một mẫu tên T, nguồn LINK, đang mở màn Văn bản ghép. */
const dung = (them = '') => {
  goi = []; hen = []; bang = { [LINK]: KQ() }; nutThat = {};
  ctx.document.activeElement = { tagName: 'BODY' };
  chay(`duLieuVBG = vbgTuDaLuu({ maus: [{ id: 'thu', name: 'Thử', preset: 'x', srcType: 0,
    srcVal: '${LINK}', sheet: 'Một', headRow: 'Dòng 1', autoSync: true, cols: ${JSON.stringify(COT())},
    T: { dau: 'Lời đầu.\\n\\nCâu hai.', mau: '{ten} góp {sotien} đồng.', giua: 'Xen.', cuoi: 'Hết.' },
    on: { dau: true, giua: false, cuoi: true }, sauMoi: '20',
    rule: { trong: true, trung: false, thutu: true, dupCol: 'A' } }], mauDangMo: 'thu',
    daXoa: MAU_VAN_BAN_GHEP_MAC_DINH.maus.map((m) => m.id) });
    vbgTheoHoSo = {}; vbgGhiNho(S.profile);
    chuKyDaLuu = ''; S = { ...S, man: 'vanbanghep', toast: false, hopTin: null }; ${them}`);
};
const cur = () => chay('vbgMauDangMo()');
const cau = () => Array.from(chay('vbgDungBanGhep(vbgMauDangMo()).doan.map((d) => d.chu)'));
const daLuu = async () => {
  goi = goi.filter((g) => g[0] !== 'moi_luu_ho_so');
  await chayHen();
  const g = goi.filter((x) => x[0] === 'moi_luu_ho_so').pop();
  return g ? g[1].hoSo[chay('S.profile')].vanBanGhep : null;
};

console.log('--- A. «Cách đọc» đổi thật lời đọc của bài ---');
dung(); await bam('[data-vbg="lay_moi"]'); await nhuong();
ok(cau().includes('1. An góp năm trăm nghìn đồng.'), 'số tiền thành lời, không đọc "đồng đồng"', cau()[2]);
doi({ dataset: { vbgcolread: '2' }, value: 'Số điện thoại' }); await nhuong();
ok(cau().includes('1. An góp năm không không đồng.'), 'đổi sang "Từng chữ số" là lời đọc đổi', cau()[2]);
doi({ dataset: { vbgcolread: '2' }, value: 'Đọc thường' }); await nhuong();
ok(cau().includes('1. An góp 500.000 đồng.'), 'đổi sang "Nguyên văn" là để y ô', cau()[2]);
ok((await daLuu()).maus[0].cols[2].read === 'Đọc thường', 'cách đọc vừa chọn được lưu');
const py = readFileSync(join(GOC, 'src', 'app', 'cach_doc.py'), 'utf8');
chay('VBG_CACH_DOC').forEach(([ma, nhan]) => ok(ma === 'Đọc thường' || py.includes(`"${ma}"`),
  `lựa chọn "${nhan}" có hàm đọc thật bên Python`));
chay(`vbgMauDangMo().T.mau = 'Nộp ngày {ngay}, {ten}.'`);
doi({ dataset: { vbgcolmap: '3' }, value: '{ngay}', options: [], selectedIndex: 0 }); await nhuong();
ok(cau()[2] === '1. Nộp ngày 15 tháng 8 năm 2026, An.', 'không đọc "ngày ngày"', cau()[2]);
chay(`vbgMauDangMo().rows[0].A = 'Ông {sotien}'`);
ok(cau()[2].includes('Ông {sotien}'), 'chữ trong ô không bị hiểu thành biến', cau()[2]);
ok(cau().some((c) => /^4\. Nộp ngày,? ?Chi|^4\. Nộp.*Chi/.test(c)), 'dòng thiếu ngày vẫn được đọc');

dung(); chay(`vbgMauDangMo().rows = [{ A: 'An', B: '', C: '', D: '' }]`);
ok(cau()[2] === '1. An góp.', 'ô tiền trống thì không đọc "đồng" trơ trọi', cau()[2]);

console.log('\n--- B. Đếm đoạn và bài đọc dùng chung một quy tắc ---');
dung(); await bam('[data-vbg="lay_moi"]'); await nhuong();
for (const [chu, n] of [['a\nb\n\nc', 3], ['a', 1], [' \n ', 0], ['', 0]]) {
  ctx.__chu = chu;
  const dem = chay('vbgTachDoan(__chu).length');
  chay('vbgMauDangMo().T.dau = __chu; duLieuVBG.nav = 3; ve()');
  const doc = chay(`vbgDungBanGhep(vbgMauDangMo()).doan.filter((d) => d.loai === 'dau').length`);
  ok(dem === n && doc === n && HTML.includes(`id="vbgDoanDem" class="vanbanghep__phu">${n} đoạn`),
     `${JSON.stringify(chu)} là ${n} đoạn ở cả bộ đếm, màn hình lẫn bài đọc`);
}
const dem = nutGia(); ctx.document.getElementById = (i) => (i === 'vbgDoanDem' ? dem : null);
const oChu = { id: 'vbgText_dau', value: 'a\nb', closest: () => ({}), dataset: {}, classList: { contains: () => false } };
nghe.input.forEach((f) => f({ target: oChu }));
ok(dem.textContent.startsWith('2 đoạn'), 'đang gõ cũng đếm theo quy tắc ấy', dem.textContent);
ok((await daLuu(), await daLuu(), cur().T.dau) === 'a\nb', 'chữ gõ vào tới được mẫu');
ctx.document.getElementById = () => null;

console.log('\n--- C. Đổi thiết lập nào là lưu thiết lập ấy ---');
for (const [ten, lam, xem] of [
  ['công tắc phần đầu', () => bam('[data-vbgcongtac]', { vbgcongtac: 'dau' }), (m) => m.on.dau === false],
  ['gộp trùng', () => bam('[data-vbgrule]', { vbgrule: 'trung' }), (m) => m.rule.trung === true],
  ['giữ thứ tự', () => bam('[data-vbgrule]', { vbgrule: 'thutu' }), (m) => m.rule.thutu === false],
  ['nhóm', () => bam('[data-vbgrule]', { vbgrule: 'group' }), (m) => m.rule.group === true],
  ['đọc tên nhóm', () => bam('[data-vbgrule]', { vbgrule: 'tenNhom' }), (m) => m.rule.tenNhom === false],
  ['tự lấy lại', () => bam('[data-vbgfield="autoSync"]'), (m) => m.autoSync === false],
  ['sau mỗi N dòng', () => doi({ id: 'vbgSauMoi', value: '50' }), (m) => m.sauMoi === '50'],
  ['từ ngày', () => doi({ dataset: { vbgquy: 'tuNgay' }, value: '2026-08-16', type: 'date' }), (m) => m.rule.tuNgay === '2026-08-16'],
  ['cột so trùng', () => doi({ dataset: { vbgquy: 'dupCol' }, value: 'C' }), (m) => m.rule.dupCol === 'C'],
  ['vai trò cột', () => doi({ dataset: { vbgcolmap: '0' }, value: '' }), (m) => m.cols[0].varName === ''],
  ['đường link', () => doi({ id: 'vbgSrcVal', value: LINK + '?x' }), (m) => m.srcVal === LINK + '?x'],
  ['bảng trong tệp', () => { bang[LINK] = (x) => KQ({ currentSheet: x }); doi({ id: 'vbgSheet', value: 'Hai' }); }, (m) => m.sheet === 'Hai'],
  ['mục đang mở', () => bam('[data-vbgnav]', { vbgnav: '4' }), (m, d) => d.nav === 4],
]) {
  dung(); await bam('[data-vbg="lay_moi"]'); await nhuong(); await daLuu();
  await lam(); await nhuong();
  const d = await daLuu();
  ok(!!d && xem(d.maus[0], d), ten);
}
dung(); await bam('[data-vbg="lay_moi"]'); await nhuong();
chay('henLuuHoSo()');
const l = await daLuu();
ok(l && !l.maus.some((m) => 'rows' in m || 'daTaiThat' in m || 'tongSo' in m || 'loiTai' in m),
   'dòng dữ liệu và cờ "đã tải" KHÔNG lưu — mở lại không được báo đã tải khi chưa');

console.log('\n--- D. Gộp, nhóm, khoảng ngày, sắp xếp ---');
dung(); await bam('[data-vbg="lay_moi"]'); await nhuong();
await bam('[data-vbgrule]', { vbgrule: 'trung' }); await nhuong();
ok(cau().includes('1. An góp bảy trăm nghìn đồng.'), 'gộp trùng CỘNG DỒN số tiền', cau()[2]);
ok(cur().rows[0].C === '500.000' && cau().includes('1. An góp bảy trăm nghìn đồng.'),
   'vẽ lại nhiều lần không cộng thêm nữa');
chay(`vbgMauDangMo().rows.push({ A: 'Chi', B: '', C: '200.000', D: '' }, { A: 'Chi', B: '', C: '1 bao gạo', D: '' })`);
ok(cau().some((c) => c.includes('2 chỉ vàng')) && cau().some((c) => c.includes('1 bao gạo')),
   'ô tiền không phải con số thì đọc riêng, không nuốt mất');
await bam('[data-vbgrule]', { vbgrule: 'trung' });
await bam('[data-vbgrule]', { vbgrule: 'thutu' });
chay(`vbgMauDangMo().rows.reverse()`);
ok(/An góp năm trăm/.test(cau()[2]), 'tắt giữ thứ tự → tiền lớn đọc trước', cau()[2]);

dung(); await bam('[data-vbg="lay_moi"]'); await nhuong();
doi({ dataset: { vbgcolmap: '1' }, value: '@nhom' }); await nhuong();
let c = cau();
ok(c.join('|') === 'Lời đầu.|Câu hai.|1. Chi góp 2 chỉ vàng.|Tổ 2.|2. An góp năm trăm nghìn đồng.|'
   + '3. An góp hai trăm nghìn đồng.|Tổ 1.|4. Bình góp hai trăm nghìn đồng.|Hết.',
   'nhóm theo cột: gom liền, đọc tên nhóm, đánh số chạy suốt', c.join(' | '));
await bam('[data-vbgrule]', { vbgrule: 'tenNhom' });
ok(!cau().includes('Tổ 2.'), 'tắt "Đọc tên nhóm" thì không đọc tên');
doi({ dataset: { vbgcolmap: '1' }, value: '' });
ok(cur().rule.group === false, 'bỏ vai trò cột là thôi nhóm');

doi({ dataset: { vbgcolmap: '3' }, value: '@ngay' });
doi({ dataset: { vbgquy: 'tuNgay' }, value: '2026-08-15', type: 'date' });
doi({ dataset: { vbgquy: 'denNgay' }, value: '2026-08-20', type: 'date' }); await nhuong();
c = cau();
ok(c.length === 5 && c[2].includes('An') && c[3].includes('Bình'), 'khoảng ngày tính cả hai đầu', c.join(' | '));
chay('duLieuVBG.nav = 2; ve()');
ok(HTML.includes('1 dòng ngoài khoảng ngày và 1 dòng không có ngày'), 'màn hình nói rõ bao nhiêu dòng bị để ngoài');
doi({ dataset: { vbgquy: 'tuNgay' }, value: '2026-09-15', type: 'date' }); await nhuong(); chay('ve()');
ok(HTML.includes('đang sau “Đến ngày”'), 'từ ngày sau đến ngày → báo');
await bam('[data-vbg="bo_ngay"]');
ok(cau().length === 7, 'bỏ khoảng ngày là đọc đủ lại');

console.log('\n--- E. Tải bảng tính ---');
dung(); bang[LINK] = KQ({ cols: COT().map((x) => ({ ...x, read: 'Đọc thường' })) });
await bam('[data-vbg="lay_moi"]'); await nhuong();
ok(cur().cols[2].read === 'Số tiền', 'tải lại KHÔNG xóa cách đọc người dùng đã chọn');
chay(`vbgMauDangMo().rule.dupCol = 'C'`);
bang[LINK] = KQ({ cols: [{ letter: 'A', head: 'STT', varName: '{so}', use: '', read: 'Số đếm' },
  ...COT().map((x, i) => ({ ...x, letter: 'BCDE'[i] }))] });
await bam('[data-vbg="lay_moi"]'); await nhuong();
ok(cur().rule.dupCol === 'D' && cur().cols[3].varName === '{sotien}', 'chèn thêm cột thì thiết lập đi theo tên cột', cur().rule.dupCol);
ok(chay(`vbgTronCot([], [{head:'a',letter:'A',varName:'{ten}'},{head:'b',letter:'B',varName:'{ten}'}]).map(c=>c.varName).join()`)
   .split(',').filter((x) => x === '{ten}').length === 1, 'không biến nào cấp cho hai cột');

bang[LINK] = { loi: 'mất mạng' };
const truoc = cur().rows.length;
await bam('[data-vbg="lay_moi"]'); await nhuong();
ok(cur().rows.length === truoc && HTML.includes('Đang dùng bản lấy lúc') && HTML.includes('mất mạng'),
   'tải hỏng: giữ bản cũ, băng nói rõ lấy lúc nào và vì sao');
await bam('[data-vbg="dung_ban_cu"]');
ok(!HTML.includes('Đang dùng bản lấy lúc'), '"Vẫn dùng bản cũ" cất băng đi');
chay('S = { ...S, toast: false }');
await chay('napDuLieuVBGTuDong(true)'); await nhuong();
ok(!HTML.includes('Đang dùng bản lấy lúc') && !chay('S.toast'), 'lần tải nền hỏng tiếp theo không quấy lại');
bang[LINK] = KQ(); await bam('[data-vbg="lay_moi"]'); await nhuong();
ok(cur().loiTai === '', 'tải được thì hết báo lỗi');

dung(); let nhaCu; bang[LINK] = () => new Promise((r) => { nhaCu = r; });
bam('[data-vbg="lay_moi"]'); await nhuong();
doi({ id: 'vbgSrcVal', value: '' }); nhaCu(KQ()); await nhuong(); await chayHen();
ok(cur().srcVal === '' && !cur().daTaiThat && !cur().dangTai,
   'xóa link lúc đang tải: kết quả của link cũ không đổ vào, nút không kẹt');
chay(`chuKyDaLuu = ''; henLuuHoSo()`);
ok((await daLuu()).maus[0].srcVal === '', 'ô link để trống thì để trống, không tự điền bảng mẫu');

dung(); bang[LINK] = () => new Promise((r) => { nhaCu = r; });
bam('[data-vbg="lay_moi"]'); await nhuong();
await bam('[data-vbgtaomau]', { vbgtaomau: 'quyengop' });
const moi = cur(); nhaCu(KQ()); await nhuong();
ok(moi.rows.length === 2 && chay('duLieuVBG.maus[0].rows.length') === 4,
   'đổi mẫu lúc đang tải: dữ liệu về đúng mẫu đã hỏi');

dung(); await bam('[data-vbg="lay_moi"]'); await nhuong();
bang[LINK] = { loi: 'không có bảng ấy' };
doi({ id: 'vbgSheet', value: 'Hai' }); await nhuong();
ok(cur().sheet === 'Một', 'đổi bảng không được thì ô chọn trở lại bảng cũ', cur().sheet);

console.log('\n--- F. Mở bản ghép để nghe ---');
dung('vbgMauDangMo().rows = [{ A: "Người mẫu", C: "500.000" }];'); bang[LINK] = { loi: 'mất mạng' };
await bam('[data-vbg="apdung"]'); await nhuong();
ok(!chay(`TAI_LIEU['Thử (Ghép).txt']`) && chay('S.man') === 'vanbanghep' && chay('S.toast'),
   'không tải được danh sách thật → KHÔNG ghép, và có báo');
dung('vbgMauDangMo().on.giua = true; vbgMauDangMo().sauMoi = "2";');
await bam('[data-vbg="apdung"]'); await nhuong();
const tl = chay(`TAI_LIEU['Thử (Ghép).txt']`);
ok(tl && tl.doan.map((d) => d.chu).join('|') === cau().join('|'), 'bài mở ra đúng bằng bản xem trước');
ok(tl && tl.doan.filter((d) => d.dong).length === 5 && !tl.doan[0].dong && !tl.doan[tl.doan.length - 1].dong
   && tl.doan.find((d) => d.chu === 'Xen.').dong, 'đoạn sinh từ bảng tính được đánh dấu, lời đầu lời cuối thì không');
// Mở lần đầu: bài đang xem KHÔNG phải bản ghép này, nên gửi theo đường "bài mới".
const gui = goi.filter((g) => g[0] === 'moi_dat_doan' || g[0] === 'moi_dat_doan_giu_vi_tri').pop();
ok(gui && gui[1].some((d) => d.chu === '1. An góp năm trăm nghìn đồng.'), 'bộ đọc nhận đúng lời đã đổi theo «Cách đọc»');
ok(gui && gui[0] === 'moi_dat_doan' && chay('S.pos') === 1,
   'mở bản ghép lần đầu: đọc từ đoạn 1, không mượn chỗ đang đọc của bài khác', `${gui && gui[0]} · pos ${chay('S.pos')}`);
{
  // Đang đọc dở MỘT TỆP KHÁC ở đoạn 30 rồi bấm "Mở bản ghép để nghe".
  const tabKhac = chay(`tabDangMo(S).findIndex((t) => t !== 'Thử (Ghép).txt')`);
  chay(`S = { ...S, man: 'vanbanghep', activeByProfile: { ...S.activeByProfile, [S.profile]: ${tabKhac} }, view: 'dang_doc', pos: 30, sel: 30 }`);
  const truoc = goi.length;
  await bam('[data-vbg="apdung"]'); await nhuong();
  const sau = goi.slice(truoc).filter((g) => g[0] === 'moi_dat_doan' || g[0] === 'moi_dat_doan_giu_vi_tri').pop();
  ok(sau && sau[0] === 'moi_dat_doan' && chay('S.pos') === 1 && chay('S.view') !== 'dang_doc',
     'đang đọc tệp khác ở đoạn 30: bản ghép mở ra từ đoạn 1, tiếng của tệp kia dừng hẳn',
     `${sau && sau[0]} · pos ${chay('S.pos')} · view ${chay('S.view')}`);
  ok(goi.slice(truoc).some((g) => g[0] === 'moi_dung'), 'có ra lệnh dừng cho bộ đọc');
  // Còn khi đang đọc CHÍNH bản ghép ở đoạn 3 mà ghép lại để cập nhật thì giữ chỗ.
  chay(`S = { ...S, man: 'vanbanghep', view: 'dang_doc', pos: 3, sel: 3 }`);
  const truoc2 = goi.length;
  await bam('[data-vbg="apdung"]'); await nhuong();
  const sau2 = goi.slice(truoc2).filter((g) => g[0] === 'moi_dat_doan' || g[0] === 'moi_dat_doan_giu_vi_tri').pop();
  ok(sau2 && sau2[0] === 'moi_dat_doan_giu_vi_tri' && sau2[2] === 3 && chay('S.pos') === 3,
     'đang đọc chính bản ghép ở đoạn 3 rồi ghép lại: giữ đúng chỗ', `${sau2 && sau2[0]} · ${sau2 && sau2[2]}`);
  chay(`S = { ...S, view: 'san_sang', pos: 1, sel: 1 }`);
}
ok((await daLuu()).maus[0].tenTep === 'Thử (Ghép).txt', 'mẫu nhớ bài nó đã ghép ra');

await bam('[data-vbgtaomau]', { vbgtaomau: 'ketqua' });
chay(`S = { ...S, man: 'chinh' }; duLieuVBG.maus[0].name = 'Tên khác'`);
bang[LINK] = KQ({ rows: [{ A: 'Dũng', B: '', C: '500.000', D: '' }] });
await bam('#nutDongBoLive'); await nhuong();
ok(chay(`TAI_LIEU['Thử (Ghép).txt'].doan.length`) === 4 && chay(`TAI_LIEU['Thử (Ghép).txt'].doan[2].chu`).includes('Dũng'),
   'Đồng bộ Live lấy đúng mẫu đã ghép ra bài, dù đang chọn mẫu khác và mẫu đã đổi tên');
bang[LINK] = { loi: 'mất mạng' };
await bam('#nutDongBoLive'); await nhuong();
ok(chay(`TAI_LIEU['Thử (Ghép).txt'].doan[2].chu`).includes('Dũng'), 'đồng bộ hỏng thì bài giữ nguyên');

console.log('\n--- G. Thư viện mẫu và hồ sơ ---');
dung(); await bam('[data-vbgtaomau]', { vbgtaomau: 'quyengop' });
await bam('[data-vbgtaomau]', { vbgtaomau: 'quyengop' });
ok(chay('duLieuVBG.maus.length') === 3 && cur().srcVal === '' && cur().name === 'Danh sách quyên góp (2)',
   'tạo mẫu là THÊM mẫu, nguồn để trống, tên không trùng', cur().name);
ok((await daLuu()).maus.length === 3, 'mẫu mới được lưu');
await bam('[data-vbg="apdung"]'); await nhuong();
ok(!chay(`TAI_LIEU['Danh sách quyên góp (2) (Ghép).txt']`), 'mẫu chưa có nguồn thì không ghép dòng mẫu ra đọc');
ok(chay(`vbgDoiTenMau(2, 'Quỹ: lớp/9A') && vbgMauDangMo().name`) === 'Quỹ lớp 9A', 'đổi tên bỏ ký tự cấm của tên tệp');
ok(chay(`vbgDoiTenMau(2, 'Thử') && vbgMauDangMo().name`) === 'Thử (2)', 'tên trùng thì thêm số');
await bam('[data-vbg="xoa_mau"]');
ok(chay('duLieuVBG.maus.length') === 3 && chay('S.hopTin.ten').includes('Xóa mẫu'), 'xóa mẫu phải hỏi trước');
chay(`hopHoiXong('giu')`);
ok(chay('duLieuVBG.maus.length') === 3, 'bấm "Giữ lại" thì không xóa');
await bam('[data-vbg="xoa_mau"]'); chay(`hopHoiXong('xoa')`);
ok(chay('duLieuVBG.maus.length') === 2, 'bấm "Xóa mẫu" thì xóa');
ok(chay(`(() => { const d = vbgTuDaLuu(null); duLieuVBG = d; vbgXoaMau(0);
  const l = vbgTuDaLuu(vbgCanLuu(duLieuVBG)); return !l.maus.some((m) => m.id === 'congduc') && l.maus.length === d.maus.length; })()`),
   'mẫu có sẵn đã xóa không mọc lại sau khi mở lại');
dung(); await bam('[data-vbg="tra_ve_dau"]');
ok(cur().name === 'Thử', '"Trả mẫu về ban đầu" phải hỏi trước');
chay(`hopHoiXong('tra')`);
ok(chay('duLieuVBG.maus.length') > 2 && chay('vbgTheoHoSo[S.profile] === duLieuVBG'), 'đồng ý thì trả về, đúng hồ sơ đang mở');
dung(); const p = chay('S.profile'), sl = chay('S.profiles.length');
chay(`LENH['Tạo hồ sơ mới']()`);
ok(!chay(`duLieuVBG.maus.some((m) => m.id === 'thu')`), 'hồ sơ mới KHÔNG mang mẫu của hồ sơ cũ');
chay(`vbgTheoHoSo[${sl}].dau = 'moi'`);
ok(chay(`vbgDeLuu(${p}, S.profile).maus.some((m) => m.id === 'thu')`), 'mẫu của hồ sơ cũ còn nguyên');
// Hồ sơ còn tệp chưa lưu thì KHÔNG cho xoá — phải lưu hoặc đóng tệp trước.
await bam('[data-xoahoso]', { xoahoso: '0' });
ok(chay('S.profiles.length') === sl + 1, 'hồ sơ còn tệp chưa lưu thì chưa xoá');
chay('chuaLuu.clear()');   // coi như người dùng đã lưu
await bam('[data-xoahoso]', { xoahoso: '0' });
ok(chay(`duLieuVBG.dau`) === 'moi' && chay(`vbgTheoHoSo[${sl - 1}] === duLieuVBG`),
   'xóa hồ sơ đứng trước: mẫu dồn theo số thứ tự mới');

dung(); await bam('[data-vbgtaomau]', { vbgtaomau: 'hocphi' });
ok(cur().preset === 'hocphi' && cur().srcVal === '', 'tạo từ khuôn có sẵn cũng không mượn link bảng mẫu');

console.log('\n--- H. Màn hình nói đúng trạng thái ---');
dung('duLieuVBG.nav = 0; ve();');
ok(HTML.includes('chưa phải danh sách của bạn') || HTML.includes('Chưa có dữ liệu'), 'chưa tải thì không được ghi là đã tải');
await bam('[data-vbg="lay_moi"]'); await nhuong(); chay('ve()');
ok(/Đã tải · 4 dòng · lấy lúc \d\d:\d\d/.test(HTML), 'tải rồi thì ghi số dòng và giờ lấy');
ok(/id="vbgTongKet"[^>]*>7 đoạn · /.test(HTML) && /\d khối · 7 đoạn/.test(HTML), 'thanh dưới và khung xem trước cùng một con số');
for (const [nhan, ma, chu] of [
  ['mẫu câu trống', `vbgMauDangMo().T.mau = ' '`, 'Mẫu câu đang trống'],
  ['biến không có cột', `vbgMauDangMo().T.mau = '{ten} {phapdanh}'`, 'có {phapdanh} nhưng chưa cột nào'],
  ['hai cột một biến', `vbgMauDangMo().cols[1].varName = '{ten}'`, 'cùng dùng {ten}'],
  ['nhóm chưa chọn cột', `vbgMauDangMo().rule.group = true`, 'chưa chọn cột để nhóm'],
  ['ngày chưa chọn cột', `vbgMauDangMo().rule.tuNgay = '2026-01-01'`, 'chưa chọn cột ngày'],
  ['phần bật mà trống', `vbgMauDangMo().T.cuoi = ''`, 'đang bật nhưng chưa có chữ nào'],
  ['link sai dạng', `vbgMauDangMo().srcVal = 'abc'`, 'chưa đúng dạng Google Sheet'],
]) {
  dung(); await bam('[data-vbg="lay_moi"]'); await nhuong();
  ok(!chay('vbgVanDe(vbgMauDangMo(), vbgDungBanGhep(vbgMauDangMo())).length'), `${nhan}: trước đó không báo oan`);
  chay(`${ma}; duLieuVBG.nav = 99; ve()`);
  ok(HTML.includes(chu) && HTML.includes('Cần xem lại'), `${nhan}: băng báo và mục tương ứng được đánh dấu`);
}
for (let i = 0; i < 7; i++) {
  dung(`duLieuVBG.nav = ${i}; vbgMauDangMo().rule.trung = vbgMauDangMo().rule.group = true; ve();`);
  ok(!/undefined|NaN|\[object/.test(HTML) && HTML.includes('vanbanghep__duoi'), `mục ${i + 1} vẽ sạch`);
}
dung(); const oMau = { value: 'Kính mời', selectionStart: 0, selectionEnd: 0, focus() {}, setSelectionRange() {} };
nutThat['#vbgMauText'] = oMau;
await bam('[data-vbginsert]', { vbginsert: '{ten}' });
ok(oMau.value === 'Kính mời {ten}', 'chưa bấm vào ô: biến nối vào CUỐI câu', oMau.value);
oMau.id = 'vbgMauText'; nghe.focusin.forEach((f) => f({ target: oMau }));
oMau.selectionStart = 0; oMau.selectionEnd = 4;
await bam('[data-vbginsert]', { vbginsert: '{so}' });
ok(oMau.value === '{so} mời {ten}', 'đang bôi đen: biến thay phần bôi đen', oMau.value);

chay(`vbgMauDangMo().cols = [{ letter: 'C', head: 'Tiền', varName: '{sotien}', read: 'Số tiền' }];
  vbgMauDangMo().rows = [{ C: '500.000' }]; _vbgKhoDoc.clear();`);
const napLon = () => chay(`vbgNapLoiDoc(vbgMauDangMo(), vbgMauDangMo().rows, async (ds) => ds.map(() => ({ noi: 'đã đổi', so: 1, ngay: '' })))`);
await napLon();
chay(`for (let i = 0; i < 60001; i++) _vbgKhoDoc.set('lap ' + i, { noi: '', so: null, ngay: '' });`);
await napLon();
ok(chay(`vbgDocO('Số tiền', '500.000')`) === 'đã đổi', 'bảng rất lớn: dọn kho lời đọc xong, ô đang dùng vẫn có lời đọc');

console.log(`\n${loi ? `ĐỎ — ${loi} chỗ lệch` : 'XANH — Văn bản ghép chạy thật từ nút bấm tới bài đọc'}`);
process.exit(loi ? 1 : 0);
