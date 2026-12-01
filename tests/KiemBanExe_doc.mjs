/* Kiểm bản ĐÓNG GÓI (.exe) có ĐỌC RA TIẾNG thật không.

   KiemBanExe.py chỉ đo được từ bên ngoài: cửa sổ mở, không ghi lỗi, thoát sạch.
   Nó không với tay vào trong .exe được, nên "bấm Nghe trong bản .exe có ra
   tiếng không" vẫn là chỗ chưa ai đo. Bài này lấp chỗ đó.

   CÁCH LÀM: mở .exe kèm biến môi trường WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS
   để WebView2 mở cổng gỡ lỗi, rồi gọi thẳng pywebview.api từ bên ngoài:
   chờ mô hình -> gửi hai đoạn -> Nghe toàn bộ -> đếm tiến trình ffplay ->
   Dừng -> thoát bằng chính lệnh thoát của chương trình.

   CHIẾM MÀN HÌNH và CÓ TIẾNG RA LOA vài giây, nên chay_tat_ca.py mặc định bỏ qua.

   AN TOÀN: thiết lập của bản build (GiongViet/data/giongviet.db) được chép ra
   thư mục tạm trước khi chạy; nếu chương trình ghi vào nó trong lúc đo thì bài
   trả lại nguyên từng byte sau khi tiến trình đã thoát.

   Chạy:  node tests/KiemBanExe_doc.mjs     (phải build xong bằng DongGoi.bat) */
import { spawn, execSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const GOC = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'GiongViet');
const EXE = path.join(GOC, 'GiongViet.exe');
const DB = path.join(GOC, 'data', 'giongviet.db');
const LOG = path.join(GOC, 'GiongViet-loi.log');
const CONG = 9377;
const CHO_CONG = 60;       // giây
const CHO_MO_HINH = 180;   // giây
const CHO_TIENG = 90;      // giây — tổng hợp câu đầu có thể mất hàng chục giây
// HẠN CHÓT CHUNG. chay_tat_ca.py cắt mỗi bài ở 300 giây và chỉ giết tiến trình
// node: bản .exe sẽ mồ côi, có khi còn đang nói, và khối finally trả lại
// giongviet.db không chạy. Nên bài phải tự xong TRƯỚC mốc đó dù mọi thứ đều chậm.
const HAN = Date.now() + 235000;
const conHan = (duPhong) => Date.now() < HAN - duPhong * 1000;

const md5 = (f) => crypto.createHash('md5').update(fs.readFileSync(f)).digest('hex');
const ngu = (ms) => new Promise((r) => setTimeout(r, ms));
const dem = (ten) => {
  try {
    return execSync(`tasklist /FI "IMAGENAME eq ${ten}" /NH`, { encoding: 'utf8' })
      .split('\n').filter((d) => d.toLowerCase().includes(ten.toLowerCase())).length;
  } catch { return -1; }
};
let loi = 0;
const ok = (dk, nhan, them = '') => {
  console.log(`  ${dk ? 'ĐẠT ' : 'LỆCH'} ${nhan}${them !== '' ? '  →  ' + them : ''}`);
  if (!dk) loi++;
};

if (!fs.existsSync(EXE)) {
  console.log('Chưa có GiongViet/GiongViet.exe — chạy DongGoi.bat trước.');
  console.log('ĐỎ — 1 chỗ lệch');
  process.exit(1);
}
if (dem('GiongViet.exe') > 0) {
  console.log('Giọng Việt đang mở sẵn — đóng nó rồi chạy lại. Không đo chồng lên phiên đang dùng.');
  console.log('ĐỎ — 1 chỗ lệch');
  process.exit(1);
}

const coDb = fs.existsSync(DB);
const SAO = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'gv-exe-doc-')), 'giongviet.db');
if (coDb) fs.copyFileSync(DB, SAO);
const md5Truoc = coDb ? md5(DB) : '';
// So KÍCH THƯỚC, không so có/không có tệp: nhật ký còn sót từ lần trước thì lỗi
// mới ghi NỐI THÊM vào, phép "có tệp mới không" sẽ đỗ oan.
const coLog = () => (fs.existsSync(LOG) ? fs.statSync(LOG).size : 0);
const logTruoc = coLog();

let loiKhoiChay = '';
spawn(EXE, [], {
  cwd: GOC, stdio: 'ignore',
  env: { ...process.env, WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS: `--remote-debugging-port=${CONG}` },
}).on('error', (e) => { loiKhoiChay = String(e.message); });

let ws; let id = 0; const cho = new Map();
const goi = (bieuThuc) => new Promise((res, rej) => {
  const i = ++id; cho.set(i, { res, rej });
  ws.send(JSON.stringify({ id: i, method: 'Runtime.evaluate',
    params: { expression: bieuThuc, awaitPromise: true, returnByValue: true } }));
  setTimeout(() => {
    if (cho.has(i)) { cho.delete(i); rej(new Error('hết giờ: ' + bieuThuc.slice(0, 60))); }
  }, 20000);
});

try {
  console.log('--- A. Nối vào trang của bản .exe ---');
  let trang = null;
  const hetCong = Date.now() + CHO_CONG * 1000;
  while (!trang && !loiKhoiChay && Date.now() < hetCong) {
    await ngu(1000);
    try {
      const ds = await (await fetch(`http://127.0.0.1:${CONG}/json`)).json();
      trang = ds.find((t) => t.type === 'page' && /index\.html/.test(t.url)) || null;
    } catch { /* cổng chưa lên */ }
  }
  ok(!!trang, 'nối được qua cổng gỡ lỗi', trang ? trang.url
     : (loiKhoiChay ? 'không khởi chạy được .exe: ' + loiKhoiChay : `không thấy cổng sau ${CHO_CONG} giây`));
  if (!trang) throw new Error('không nối được');
  ws = new WebSocket(trang.webSocketDebuggerUrl);
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data); const c = cho.get(m.id);
    if (!c) return;
    cho.delete(m.id);
    if (m.result && m.result.exceptionDetails) {
      c.rej(new Error(JSON.stringify(m.result.exceptionDetails).slice(0, 300)));
    } else c.res(m.result && m.result.result ? m.result.result.value : undefined);
  };

  console.log('\n--- B. Mô hình và danh sách giọng ---');
  let tt = null; const t0 = Date.now();
  while (Date.now() - t0 < CHO_MO_HINH * 1000 && conHan(55)) {
    try {
      tt = await goi('window.pywebview && pywebview.api && pywebview.api.moi_trang_thai_dau'
                     + ' ? pywebview.api.moi_trang_thai_dau() : null');
    } catch { tt = null; }
    if (tt && (tt.moHinhSanSang || tt.moHinhLoi)) break;
    await ngu(1000);
  }
  const soGiong = tt ? (tt.giong || []).length : 0;
  ok(!!(tt && tt.moHinhSanSang), 'mô hình sẵn sàng',
     tt ? `${Math.round((Date.now() - t0) / 1000)} giây${tt.moHinhLoi ? ' · lỗi: ' + tt.moHinhLoi : ''}`
        : 'cầu nối không trả lời');
  ok(soGiong > 0, 'danh sách giọng không rỗng', soGiong);

  console.log('\n--- C. Đọc thật ---');
  if (tt && tt.moHinhSanSang) {
    const doan = [{ kieu: 'head', chu: 'Thông báo thử máy.' },
                  { kieu: 'body', chu: 'Ông Nguyễn Văn An ủng hộ 500.000 đồng ngày 2/9/2026.' }];
    const dat = await goi(`pywebview.api.moi_dat_doan(${JSON.stringify(doan)})`);
    ok(!!(dat && dat.soDoan === 2), 'gửi hai đoạn sang, playlist dựng đủ', JSON.stringify(dat));
    // Phải lặng TRƯỚC khi bấm Nghe: còn một ffplay của ai khác đang chạy thì
    // phép "có tiếng" bên dưới đạt oan dù bản .exe câm.
    ok(dem('ffplay.exe') === 0, 'trước khi bấm Nghe không có ffplay nào đang chạy', dem('ffplay.exe'));
    const t1 = Date.now();
    const nghe = await goi('pywebview.api.moi_nghe_toan_bo()');
    ok(!(nghe && nghe.loi), 'lệnh Nghe toàn bộ được nhận', nghe && nghe.loi ? nghe.loi : '');
    let dinh = 0; let thayLuc = null; let mau = 0;
    while (Date.now() - t1 < CHO_TIENG * 1000 && conHan(28)) {
      const n = dem('ffplay.exe'); mau++;
      if (n > dinh) dinh = n;
      if (n > 0 && thayLuc === null) thayLuc = Date.now() - t1;
      if (thayLuc !== null && Date.now() - t1 - thayLuc > 6000) break;
      await ngu(250);
    }
    ok(thayLuc !== null, 'CÓ tiếng ra loa (thấy tiến trình phát)',
       thayLuc !== null ? `sau ${(thayLuc / 1000).toFixed(1)} giây`
                        : `không thấy sau ${Math.round((Date.now() - t1) / 1000)} giây chờ`);
    ok(dinh <= 1, 'mỗi lúc tối đa MỘT nguồn phát', `đỉnh ${dinh} qua ${mau} lần lấy mẫu`);
    await goi('pywebview.api.moi_dung()');
    await ngu(2500);
    ok(dem('ffplay.exe') === 0, 'bấm Dừng là hết tiếng', dem('ffplay.exe'));
  } else {
    ok(false, 'không đọc thử được vì mô hình chưa sẵn sàng');
  }

  // Thoát bằng đúng cửa mà nút đóng cửa sổ đi. Không chờ trả lời: tiến trình
  // tắt giữa chừng nên lời hứa này không bao giờ về.
  try {
    ws.send(JSON.stringify({ id: ++id, method: 'Runtime.evaluate',
      params: { expression: 'pywebview.api.thoat()' } }));
  } catch { /* cửa sổ đã đóng */ }
} catch (e) {
  ok(false, 'lỗi trong lúc đo', String(e.message).slice(0, 200));
} finally {
  console.log('\n--- D. Thoát và dọn dẹp ---');
  let het = false;
  for (let i = 0; i < 40 && !het; i++) { await ngu(500); het = dem('GiongViet.exe') === 0; }
  ok(het, 'thoát sạch bằng lệnh thoát của chính chương trình');
  if (!het) {
    try { execSync('taskkill /F /IM GiongViet.exe /T', { stdio: 'ignore' }); } catch { /* đã tắt */ }
    await ngu(1500);
  }
  ok(dem('ffplay.exe') === 0, 'không bỏ lại ffplay nào', dem('ffplay.exe'));
  const logSau = coLog();
  ok(logSau === logTruoc, 'không có lỗi nào được ghi thêm vào nhật ký',
     logSau === logTruoc ? '' : fs.readFileSync(LOG, 'utf8').slice(Math.min(logTruoc, logSau), logTruoc + 600));
  if (coDb) {
    const biGhi = md5(DB) !== md5Truoc;
    if (biGhi) fs.copyFileSync(SAO, DB);
    ok(md5(DB) === md5Truoc, 'thiết lập của bản build còn nguyên từng byte',
       biGhi ? 'chương trình có ghi trong lúc đo — đã trả lại bản sao' : 'không bị ghi');
  }
  fs.rmSync(path.dirname(SAO), { recursive: true, force: true });
  console.log(loi ? `\nĐỎ — ${loi} chỗ lệch` : '\nXANH — khớp hết');
  process.exit(loi ? 1 : 0);
}
