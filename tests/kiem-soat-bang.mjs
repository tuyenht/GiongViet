/* Bảng kết quả soát: số liệu phải là của ĐÚNG văn bản đang xem, soát hỏng thì
   không thành ngõ cụt, và bảng nằm dưới vùng đọc chứ không thay nó.

   Chạy:  node tests/kiem-soat-bang.mjs */

import { readFileSync } from 'fs';
import { join } from 'path';
import { dungKhung, boDem, UI } from './ho-tro/khung-gia.mjs';

const K = dungKhung();
const { ok, ket } = boDem();
const { chay } = K;

const vd = (loai, doan, tu, muc = 'nang', them = {}) => ({
  muc, loai, doan, dong: doan, tu, tieuDe: `Câu cảnh báo ${tu}`, deXuat: `Đề xuất ${tu}`,
  chiTiet: `Giải thích dài về ${tu}`, danhDau: [tu], ...them });
const ketQua = (vanDe, dong = []) => ({
  chuY: { vanDe, nang: vanDe.filter((v) => v.muc === 'nang').length,
          nhe: vanDe.filter((v) => v.muc === 'nhe').length, moTa: '', trong: false },
  chuanHoa: { dong, soDoi: 0, tomTat: '' }, quyTac: [] });

// Python giả: kết quả soát phụ thuộc văn bản nó ĐANG GIỮ, y như bản thật.
let dangGiu = [];
let hong = false;
const soat = () => {
  if (hong) return null;
  const ds = [];
  dangGiu.forEach((d, i) => {
    for (const t of String(d.chu).match(/XKLĐ|TĐC|☎/g) || []) {
      if (t !== '☎' && ds.some((v) => v.tu === t)) continue;   // bản thật gộp theo chữ
      ds.push(t === '☎' ? vd('kytu', i + 1, '', 'nhe', { danhDau: ['☎'], tieuDe: 'Ký tự ☎' })
                        : vd('viettat', i + 1, t));
    }
  });
  return ketQua(ds, dangGiu.map((d, i) => ({ doan: i + 1, goc: d.chu, doc: d.chu, doi: false })));
};
const bat = (them = {}) => K.python({
  moi_dat_doan: (ds) => { dangGiu = ds; return { ok: true }; },
  moi_soat: soat, ...them });
const moi = async (ten, doan) => {
  hong = false; bat();
  chay("dat({ ...S, man: 'chinh', view: 'san_sang', situation: 'binh_thuong', toast: null, soatBoQua: {}, soatLoai: '' })");
  K.nap(ten, doan);
  await K.nhuong();
};
const mo = async () => { chay("LENH['Soát văn bản']()"); await K.nhuong(); };
const coBang = () => K.html.goc.includes('class="soat"');
const bao = () => chay("(S.toast || {}).ten || ''");

console.log('--- A. Kết quả không sống dai hơn văn bản của nó ---');
await moi('a.txt', ['Tổ XKLĐ họp.']);
await mo();
ok(coBang() && K.html.goc.includes('Câu cảnh báo XKLĐ'), 'soát ra đúng chỗ của tệp a');
await chay("chuyenSang(themTab(S))");
await K.nhuong();
ok(!K.html.goc.includes('Câu cảnh báo XKLĐ'), 'sang tệp khác: không còn bảng của tệp cũ');
ok(chay('S.man') === 'chinh', 'và bảng tự đóng');
ok(chay('Object.keys(S.soatBoQua || {}).length') === 0, 'dấu đã bỏ qua cũng không mang sang');

await moi('a.txt', ['Tổ XKLĐ họp.']);
await mo();
const hang = chay('S.activeByProfile[S.profile]');
await chay('chuyenSang(themTab(S))');
await chay(`chuyenSang(doiTab(S, ${hang}))`);
await K.nhuong();
ok(chay('!!ketQuaSoat()') === false, 'đi rồi quay lại tệp cũ: phải soát lại');
await mo();
chay("dat({ ...S, man: 'tudien' })");
chay("dat({ ...S, man: 'chinh' })");
ok(chay('!!ketQuaSoat()') === false, 'vào Từ điển rồi ra: cách đọc có thể đã đổi, phải soát lại');

await moi('a.txt', ['Tổ XKLĐ họp.']);
await mo();
const hoSo = chay('S.profile');
await chay(`chuyenSang(doiHoSo(S, ${hoSo === 0 ? 1 : 0}))`);
await K.nhuong();
ok(!K.html.goc.includes('Câu cảnh báo XKLĐ'), 'đổi hồ sơ: không còn bảng của hồ sơ cũ');
await chay(`chuyenSang(doiHoSo(S, ${hoSo}))`);
await K.nhuong();

await moi('a.txt', ['Tổ XKLĐ họp.']);
await mo();
K.bam('[data-soatboqua]', { soatboqua: 'viettat|XKLĐ|1' });
K.nap('b.txt', ['Khu TĐC mới.']);
await K.nhuong();
ok(chay('S.man') === 'chinh' && chay('Object.keys(S.soatBoQua || {}).length') === 0,
   'mở tệp khác đè lên: bảng đóng, dấu đã bỏ qua không mang sang');
ok(!K.html.goc.includes('Câu cảnh báo XKLĐ'), 'mở tệp khác đè lên: không còn bảng của tệp cũ');

// Cùng số ký tự: vân tay gửi đoạn không đổi, đúng chỗ dễ soát nhầm bản cũ nhất.
await moi('a.txt', ['Tổ XKLĐ họp.']);
await mo();
chay("TAI_LIEU[tenTepDangXem(S)].doan[0].chu = 'Tổ sáng họp.'; ve()");
ok(!K.html.goc.includes('Câu cảnh báo XKLĐ'), 'sửa chữ cùng độ dài: bảng không giữ kết quả cũ');
await K.chayHen();
await K.nhuong();
ok(dangGiu[0].chu === 'Tổ sáng họp.', 'và máy được gửi đúng bản vừa sửa');
ok(coBang() && /Không tìm thấy chỗ nào/.test(K.html.goc), 'bảng tự soát lại trên bản vừa sửa');

// Python trả lời chậm, người dùng kịp sang tệp khác.
await moi('a.txt', ['Tổ XKLĐ họp.']);
let tha;
bat({ moi_soat: () => new Promise((r) => { tha = () => r(soat()); }) });
chay("LENH['Soát văn bản']()");
await K.nhuong();
bat();
await chay('chuyenSang(themTab(S))');
tha();
await K.nhuong();
ok(chay('S.man') === 'chinh', 'kết quả về muộn của tệp cũ không bật bảng lên ở tệp mới');

console.log('\n--- B. Soát hỏng không thành ngõ cụt ---');
await moi('a.txt', ['Tổ XKLĐ họp.']);
hong = true;
await mo();
ok(chay('S.man') === 'chinh', 'soát hỏng lúc mở: không mở ra bảng rỗng');
ok(/Chưa soát được/.test(bao()), 'và nói rõ là chưa soát được', bao());
await moi('a.txt', ['Tổ XKLĐ họp.']);
await mo();
hong = true;
chay("TAI_LIEU[tenTepDangXem(S)].doan[0].chu = 'Tổ TĐC họp.'; ve()");
for (let i = 0; i < 3; i++) { await K.chayHen(); await K.nhuong(); }
ok(K.daGoi('moi_soat').length === 2, 'soát lại hỏng thì thôi, không gọi mãi',
   String(K.daGoi('moi_soat').length));
ok(/data-lenh="Soát lại"/.test(K.html.goc), 'bảng có nút Soát lại');
ok(/title="Đóng bảng kết quả soát"/.test(K.html.goc), 'và luôn có nút đóng');
hong = false;
chay("LENH['Soát lại']()");
await K.nhuong();
ok(K.html.goc.includes('Câu cảnh báo TĐC'), 'bấm Soát lại thì ra kết quả mới');
await moi('a.txt', ['Tổ XKLĐ họp.']);
bat({ moi_dat_doan: null });
dangGiu = [{ chu: 'Bài CŨ có TĐC.' }];
chay("TAI_LIEU[tenTepDangXem(S)].doan[0].chu = 'Một bài khác hẳn có XKLĐ.'");
await mo();
ok(!K.html.goc.includes('Câu cảnh báo TĐC'), 'gửi đoạn hỏng thì KHÔNG bày kết quả của bài cũ');
await moi('a.txt', ['Tổ XKLĐ họp.']);
await mo();
bat({ moi_dat_quy_tac: null });
chay("datQuyTacSoat('doc_so_bang_chu', false)");
await K.nhuong();
ok(bao() !== '', 'đổi quy tắc hỏng thì có báo', bao());

console.log('\n--- C. Bảng nằm DƯỚI vùng đọc ---');
await moi('a.txt', ['Tổ XKLĐ họp.', 'Gọi ☎ cho khu TĐC, gặp XKLĐ.', 'Đoạn lành.']);
await mo();
const g = K.html.goc;
ok(g.includes('id="cuon"') && coBang(), 'vùng đọc còn nguyên, bảng có thêm');
ok(g.indexOf('id="cuon"') < g.indexOf('class="soat"'), 'vùng đọc đứng trên, bảng đứng dưới');
ok(!/thanchinh--phu/.test(g), 'cửa sổ vẫn là màn chính, không giấu hai cột');
ok(/ — đang soát — Giọng Việt/.test(g), 'tên cửa sổ nói đang soát');
K.bam('[data-soatdoan]', { soatdoan: '2' });
ok(chay('S.sel') === 2 && chay('S.man') === 'soat', 'bấm một dòng: chọn đoạn, bảng vẫn mở');
K.bam('[data-soatdi]', { soatdi: '1' });
ok(chay('S.sel') === 1 && chay('S.man') === 'soat', 'bấm Tới đoạn: chọn đoạn, bảng vẫn mở');
const CSS = readFileSync(join(UI, 'man-soat.css'), 'utf8');
ok(/\.soat\s*\{[^}]*flex:\s*none[^}]*300px/.test(CSS), 'bảng cao 300px, vùng đọc lấy phần còn lại');

ok(/\.cot-giua \.soat__hang\.chon\s*\{[^}]*height:\s*auto/.test(CSS),
   'hàng đang chọn cao theo chữ, không dính chiều cao cứng của ô chọn giọng');

console.log('\n--- C2. Đang tạm dừng mà sửa chữ cùng độ dài ---');
await moi('a.txt', ['Tổ XKLĐ họp.']);
await mo();
chay("daTamDung = true; TAI_LIEU[tenTepDangXem(S)].doan[0].chu = 'Tổ sáng họp.'; ve()");
const soLanGui = K.daGoi('moi_dat_doan').length;
await K.chayHen();
await K.nhuong();
ok(K.daGoi('moi_dat_doan').length === soLanGui, 'không gửi lại, kẻo mất chỗ đang tạm dừng');
ok(!K.html.goc.includes('Câu cảnh báo XKLĐ') && /Chưa soát được/.test(K.html.goc),
   'và không lấy kết quả của bản cũ ra bày');
chay('daTamDung = false');
await moi('a.txt', ['Tổ XKLĐ họp.', 'Gọi ☎ cho khu TĐC, gặp XKLĐ.', 'Đoạn lành.']);
await mo();

console.log('\n--- D. Nút Soát văn bản bật/tắt ---');
const nutSoat = () => /<button class="nut[^"]*"[^>]*data-lenh="([^"]*)"[^>]*title="([^"]*)"[^>]*>(?:(?!<\/button>).)*<span>Soát văn bản<\/span>/.exec(
  K.html.goc.slice(K.html.goc.indexOf('class="congcu"')));
ok((nutSoat() || [])[2] === 'Bảng kết quả soát đang mở — bấm để đóng lại', 'đang mở: lời nhắc nói bấm để đóng');
ok(/class="nut dang-bat"[^>]*aria-pressed="true"/.test(K.html.goc), 'đang mở: nút ở trạng thái bật');
chay(`LENH[${JSON.stringify((nutSoat() || [])[1] || '')}]()`);
ok(chay('S.man') === 'chinh', 'bấm lần nữa thì đóng');
ok((nutSoat() || [])[1] === 'Soát văn bản' && /aria-pressed="false"/.test(K.html.goc), 'đóng rồi thì nút về như cũ');

console.log('\n--- E. Đánh dấu ngay trong câu ---');
await mo();
const doan = (n) => K.html.goc.split(/<div class="doan[ "]/)[n] || '';
ok(/<span class="soat-wavy-err">XKLĐ<\/span>/.test(doan(1)), 'chữ viết tắt được gạch sóng');
ok(/<span class="soat-wavy-err">XKLĐ<\/span>/.test(doan(2)), 'cả ở đoạn sau, dù bảng chỉ ghi đoạn đầu');
ok(/<span class="soat-wavy-warn">☎<\/span>/.test(doan(2)), 'ký tự lạ gạch sóng màu cảnh báo');
ok(/doan__loai--err"[^>]*contenteditable="false"[^>]*>Viết tắt chưa dạy · Ký tự lạ</.test(doan(2)),
   'cuối dòng có tên loại', (/doan__loai[^>]*>([^<]*)/.exec(doan(2)) || [])[1]);
ok(!/doan__loai/.test(doan(3)), 'đoạn lành không có nhãn');
ok(/class="doan__chu"[^>]*>(?:(?!doan__loai).)*<\/span><\/span>/.test(doan(2)), 'nhãn đứng NGOÀI ô chữ, không lẫn vào bài');
const chuHien = chay("danhDauChu('Đội <i> XKLĐ <b> & XKLĐX, aXKLĐ', [{ chu: 'XKLĐ', nang: true }])");
ok((chuHien.match(/soat-wavy/g) || []).length === 1, 'không gạch nhầm chữ nằm trong chữ khác', chuHien);
ok(chuHien.includes('&lt;i&gt;') && chuHien.includes('&lt;b&gt; &amp;'), 'chữ của người dùng vẫn được thoát ký tự');
ok(chay("danhDauChu('a & b', [{ chu: 'amp', nang: true }])") === 'a &amp; b', 'không đánh dấu lên phần mã thoát');
K.bam('[data-soatboqua]', { soatboqua: 'viettat|XKLĐ|1' });
ok(!/soat-wavy-err">XKLĐ/.test(K.html.goc), 'bỏ qua rồi thì hết gạch');
chay("dat({ ...S, soatBoQua: {}, view: 'dang_doc' })");
ok(!/soat-wavy/.test(K.html.goc), 'đang đọc thì không gạch — để nhịp tô chữ làm việc');
chay("dat({ ...S, view: 'san_sang', man: 'chinh' })");
ok(!/soat-wavy|doan__loai/.test(K.html.goc), 'đóng bảng thì hết gạch');

console.log('--- E2. Bài dài không làm máy treo ---');
await moi('dai.txt', [...Array(1500)].map((_, i) =>
  `Đoạn ${i} ${'chữ nghĩa dài dòng '.repeat(12)} TU${i % 300}`));
bat({ moi_soat: () => ketQua([...Array(300)].map((_, i) => vd('viettat', i + 1, 'TU' + i))) });
await mo();
const batDau = Date.now();
chay('ve()');
const giayVe = (Date.now() - batDau) / 1000;
console.log(`       vẽ 1.500 đoạn, 300 chữ viết tắt: ${giayVe} giây (mong dưới 1)`);
ok(/soat-wavy-err">TU7</.test(K.html.goc), 'bài dài vẫn gạch đúng chữ');
ok(giayVe < 6, 'vẽ lại không treo (từng mất 18 giây)', String(giayVe));
chay("dat({ ...S, man: 'chinh' })");

console.log('\n--- F. Thẻ Cần chú ý ---');
await moi('a.txt', ['Tổ XKLĐ họp.', 'Gọi ☎ cho khu TĐC.']);
const the = () => K.html.goc.slice(K.html.goc.indexOf('>Cần chú ý</div>'));
ok(chay('!!ketQuaSoat()') === false && /Bấm Soát văn bản|chỗ|Chưa/.test(the()),
   'chưa soát thì thẻ ngoài màn chính không mượn kết quả soát cũ');
await mo();
ok(/3 chỗ cần chú ý, trong đó 2 lỗi nên sửa trước khi xuất\./.test(the()), 'câu tóm tắt đúng số');
ok(/data-chuy="viettat"[\s\S]*?Viết tắt chưa dạy<\/span>\s*<span class="chuy__dem nang">2</.test(the()), 'từng loại có số đếm');
K.bam('[data-chuy]', { chuy: 'kytu' });
ok(chay('S.soatLoai') === 'kytu' && !K.html.goc.includes('Câu cảnh báo XKLĐ') && K.html.goc.includes('Ký tự ☎'),
   'bấm một loại thì bảng chỉ còn loại ấy');
ok(/title="Bỏ lọc theo loại"/.test(K.html.goc), 'có nút bỏ lọc');
K.bam('[data-soatloai]', { soatloai: '' });
ok(K.html.goc.includes('Câu cảnh báo XKLĐ'), 'bỏ lọc thì đủ lại');
K.bam('[data-soatboqua]', { soatboqua: 'viettat|XKLĐ|1' });
ok(/2 chỗ cần chú ý, trong đó 1 lỗi/.test(the()), 'bỏ qua một chỗ thì thẻ đếm lại');
ok(/2 chỗ cần chú ý · 1 lỗi nên sửa trước khi xuất/.test(K.html.goc), 'dòng phụ của bảng cũng đếm lại');
chay("dat({ ...S, man: 'chinh' })");
K.bam('[data-chuy]', { chuy: 'kytu' });
await K.nhuong();
ok(chay('S.man') === 'soat' && chay('S.soatLoai') === 'kytu', 'bảng đang đóng: bấm loại thì mở bảng và lọc luôn');
await moi('a.txt', ['Gọi ☎ nhé.']);
await mo();
ok(/1 chỗ cần chú ý, không có lỗi nào bắt buộc sửa\./.test(the()), 'không có lỗi nặng thì nói khác');

console.log('\n--- G. Cột, câu rỗng, đề xuất, thanh trạng thái ---');
await moi('a.txt', ['Tổ XKLĐ họp.']);
await mo();
ok(/class="soat__c4" title="Giải thích dài về XKLĐ">\s*Đề xuất XKLĐ/.test(K.html.goc), 'cột Đề xuất là câu ngắn, câu dài nằm ở lời nhắc');
K.bam('[data-soatloc]', { soatloc: 'nhe' });
ok(K.html.goc.includes('Không có cảnh báo nào thuộc nhóm này.'), 'câu rỗng của nhóm');
ok(K.html.goc.includes('Bấm một dòng để nhảy tới đoạn tương ứng'), 'có lời chỉ cách dùng bảng');
ok(/Đã soát lúc \d\d:\d\d/.test(K.html.goc), 'thanh trạng thái ghi giờ soát thật');
chay("TAI_LIEU[tenTepDangXem(S)].doan[0].chu = 'Khác rồi.'; dat({ ...S, man: 'chinh' })");
ok(/Chưa soát/.test(K.html.goc) && !/Đã soát lúc/.test(K.html.goc), 'sửa chữ xong thì không còn nhận là đã soát');
ok(!/Cột 1/.test(readFileSync(join(UI, 'giao-dien.js'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')), 'không còn con số cột bịa ra');
ok(chay(`veManSoat({ ...S, soatTab: 'chuanhoa' }, ${JSON.stringify(ketQua([], [
  { doan: 1, goc: 'gửi UBND xã', doc: 'gửi Ủy ban xã', doi: true, phan: [['gửi ', false], ['Ủy ban ', true], ['xã', false]] }]))})`)
  .includes('gửi <mark>Ủy ban</mark> xã'), 'tab 2 chỉ tô phần đổi');

console.log('\n--- H. Menu Xem, chấm đỏ ở cột trái ---');
await moi('a.txt', ['Tổ XKLĐ họp.']);
chay("LENH['Văn bản sau chuẩn hoá']()");
await K.nhuong();
ok(chay('S.man') === 'soat' && chay('S.soatTab') === 'chuanhoa', 'menu mở thẳng tab chuẩn hoá');
chay("LENH['Chỗ cần chú ý']()");
await K.nhuong();
ok(chay('S.soatTab') === 'chuy', 'menu mở thẳng tab chỗ cần chú ý');
ok(chay("MENUS.find((m) => m[0] === 'Xem')[1].filter((x) => ['Chỗ cần chú ý', 'Văn bản sau chuẩn hoá'].includes(x[0])).length") === 2,
   'hai mục có trong menu Xem');
ok(/class="cham cham--err" role="img" aria-label="1 lỗi nên sửa"/.test(K.html.goc), 'tệp có lỗi thì có chấm, kèm lời');
K.ctx.document.activeElement = { closest: (s) => (s === '.doan__chu[contenteditable]' ? {} : null), tagName: 'SPAN' };
const nutGo = { textContent: 'Tổ TĐC họp lâu.', closest: () => ({ dataset: { doan: '1' } }) };
await K.chayHen();   // dọn việc hẹn giờ của các phép trước
await K.nhuong();
const truoc = K.html.goc;
K.ctx.__nutGo = nutGo;
chay('chuDangGo(__nutGo)');
await K.chayHen();
await K.nhuong();
ok(dangGiu[0].chu === 'Tổ TĐC họp lâu.', 'đang gõ mà bảng mở: tự soát lại bản đang gõ');
ok(K.html.goc === truoc, 'nhưng KHÔNG dựng lại vùng đọc, con trỏ không nhảy');

ket();
