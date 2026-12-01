/* Hộp Xuất file âm thanh: con số ước tính phải là số thật, mọi lối vào phải có
   phản ứng rõ, và lựa chọn trong hộp phải tới được Python.

   Chạy:  node tests/kiem-hop-xuat.mjs */

import { dungKhung, boDem } from './ho-tro/khung-gia.mjs';

const K = dungKhung();
const { ok, ket } = boDem();
const { chay } = K;

const GOI_Y = {
  ten: 'bai', thu_muc: 'D:\\ra', nghiDoan: 0.7, coThe: true,
  tach: { mot: 'Ước tính: 1 tệp · 3,3 MB · khoảng 9 giây xử lý',
          'moi-doan': 'Ước tính: 2 tệp · tổng 3,3 MB · khoảng 9 giây xử lý',
          'do-dai': 'Ước tính: 1 tệp · 3,3 MB · chưa tới 10 phút nên không cắt',
          goiY: { mot: '3,3 MB', 'moi-doan': '2 tệp', 'do-dai': 'mỗi 10 phút một tệp' } },
};
const moLai = async (them = {}) => {
  K.python({ moi_goi_y_xuat: GOI_Y, moi_uoc_tinh_xuat: { tach: GOI_Y.tach, coThe: true },
             moi_bat_dau_xuat: null, mo_thu_muc: null, ...them });
  chay("dat({ ...S, situation: 'binh_thuong', exportOpen: false, exporting: false, xuatGiaiDoan: null, toast: null })");
  chay('yeuCauXuat()');
  await K.nhuong();
};

console.log('--- A. Văn bản trống: mọi lối vào đều nói ra ---');
K.python({});
chay("dat({ ...S, situation: 'binh_thuong', toast: null })");
K.nap('trong.txt', []);
for (const [ten, lam] of [['mục menu Tệp', () => K.chay("LENH['Xuất file âm thanh']()")],
                          ['phím Ctrl+E', () => K.phim('e', { ctrlKey: true })]]) {
  chay('dat({ ...S, toast: null, menu: 0 })');
  lam();
  await K.nhuong();
  ok(/Chưa có văn bản/.test(chay("(S.toast || {}).ten || ''")), `${ten}: có câu báo lý do`);
  ok(chay('S.menu') === -1, `${ten}: menu đã đóng lại`);
  ok(!chay('S.exportOpen'), `${ten}: không mở hộp rỗng`);
}

console.log('\n--- B. Ba con số ước tính lấy từ Python ---');
K.nap('bai.txt', ['Câu thứ nhất của bài.', 'Câu thứ hai của bài.']);
await moLai();
ok(chay('S.exportOpen') === true, 'hộp mở');
for (const ma of ['mot', 'moi-doan', 'do-dai']) {
  chay(`hopXuat.tach = '${ma}'; veLopNoi()`);
  ok(K.html.lopnoi.includes(GOI_Y.tach[ma]), `kiểu tách "${ma}" hiện đúng câu Python gửi`);
}
ok(K.html.lopnoi.includes('mỗi 10 phút một tệp') && K.html.lopnoi.includes('>3,3 MB<'),
   'chú thích cạnh từng kiểu tách cũng là số thật');
ok(!K.html.lopnoi.includes('11,6 MB'), 'không còn con số viết cứng');
await moLai({ moi_goi_y_xuat: null });
ok(/Chưa ước tính được/.test(K.html.lopnoi), 'Python không trả lời thì nói là chưa ước tính được');

console.log('\n--- C. Phụ đề, tiêu điểm, tên đang gõ ---');
await moLai();
ok(/bai\.txt · 2 đoạn/.test(K.html.lopnoi), 'phụ đề có tên tệp và số đoạn');
ok(chay("veHopXuat({ ...hopXuat, tenGiong: 'Ngọc Linh' })").includes('giọng Ngọc Linh'),
   'tên giọng trơ thì thêm chữ "giọng"');
ok(!chay("veHopXuat({ ...hopXuat, tenGiong: 'Giọng Ngọc Linh' })").includes('giọng Giọng'),
   'tên đã có chữ "Giọng" thì không lặp');
ok(K.phan('xTen').daFocus >= 1 && K.phan('xTen').daSelect === 1,
   'mở hộp là ô tên được chọn sẵn để gõ đè');
K.phan('xTen').value = 'ten moi';
K.phan('xTen').oninput({ target: K.phan('xTen') });
K.tach('moi-doan').onclick();
ok(K.html.lopnoi.includes('value="ten moi"'), 'đổi kiểu tách KHÔNG làm mất tên vừa gõ');
chay('veLopNoi()');
ok(K.phan('xTen').daSelect === 0, 'vẽ lại thì không bôi đen lại cả tên');
K.ctx.document.activeElement = K.phan('xTen');
chay('veLopNoi()');
ok(K.phan('xTen').daFocus === 1, 'đang đứng ở ô tên mà vẽ lại thì vẫn đứng ở ô tên');

console.log('\n--- D. Lựa chọn trong hộp tới được Python ---');
await moLai();
K.phan('xBatDau').onclick();
await K.nhuong();
ok(K.daGoi('moi_bat_dau_xuat')[0].length === 5, 'không đổi gì thì không gửi lựa chọn thừa');
await moLai();
K.phan('xNghi').oninput({ target: { value: '1.5', setAttribute() {} } });
await K.nhuong();
ok(K.phan('xNghiGt').textContent === '1,5 giây', 'kéo thanh thì con số đổi theo',
   K.phan('xNghiGt').textContent);
K.phan('xImLang').onchange({ target: { checked: true } });
K.phan('xThe').onchange({ target: { checked: false } });
K.phan('xDinhDang').onchange({ target: { value: 'mp3-128' } });
await K.nhuong();
const uoc = K.daGoi('moi_uoc_tinh_xuat').pop();
ok(uoc && uoc[1] === 'mp3-128', 'đổi định dạng thì hỏi lại con số', uoc && uoc[1]);
ok(uoc && JSON.stringify(uoc[2]) === '{"nghiDoan":1.5,"imLangDau":true,"docThe":false}',
   'hỏi lại kèm đủ ba lựa chọn', JSON.stringify(uoc && uoc[2]));
K.phan('xBatDau').onclick();
await K.nhuong();
ok(JSON.stringify(K.daGoi('moi_bat_dau_xuat')[0][5]) === '{"nghiDoan":1.5,"imLangDau":true,"docThe":false}',
   'bấm Bắt đầu thì gửi đúng ba lựa chọn ấy');
ok(!chay('veHopXuat({ ...hopXuat, coThe: false })').includes('id="xThe"'),
   'bài không có thẻ cảm xúc thì không bày ô ấy');
ok(!chay("veHopXuat({ ...hopXuat, tuyChon: { nghiDoan: null } })").includes('id="xNghi"'),
   'danh sách tên–số thì không bày thanh khoảng lặng');

console.log('\n--- E. Python từ chối thì nói ngay trong hộp ---');
await moLai({ moi_bat_dau_xuat: 'Máy thiếu ffmpeg nên chỉ xuất được WAV 16 bit.' });
K.phan('xBatDau').onclick();
await K.nhuong();
ok(chay('S.exportOpen') === true, 'hộp còn mở để sửa lựa chọn');
ok(/role="alert">Máy thiếu ffmpeg/.test(K.html.lopnoi), 'lý do hiện trong hộp');

console.log('\n--- F. Bàn phím lúc hộp đang mở ---');
await moLai();
const trongTen = () => { const o = K.phan('xTen'); o.tagName = 'INPUT'; return o; };
K.phim(' ');
ok(chay('S.view') !== 'dang_doc', 'Space không bật loa phía sau tấm che');
ok(K.phim(' ', {}, trongTen()) === false, 'Space trong ô tên vẫn là dấu cách');
ok(K.phim('v', { ctrlKey: true }, trongTen()) === false, 'Ctrl+V trong ô tên vẫn dán được');
ok(K.daGoi('moi_dan_van_ban').length === 0, 'Ctrl+V không dán văn bản vào phía sau');
K.phim('w', { ctrlKey: true });
ok(chay('S.exportOpen') === true, 'Ctrl+W không đóng tệp phía sau');
ok(K.phim('F4', { altKey: true }) === false, 'Alt+F4 để cửa sổ tự lo');
K.phim('Escape', {}, trongTen());
ok(chay('S.exportOpen') === false, 'Esc đóng hộp, kể cả khi đang đứng ở ô tên');
chay("dat({ ...S, exporting: true, xuatGiaiDoan: 'chay', toast: null })");
K.phim('Escape');
ok(chay('S.exporting') === true && K.daGoi('moi_huy_xuat').length === 0,
   'Esc lúc đang xuất KHÔNG huỷ việc xuất');
ok(/vẫn đang xuất/.test(chay("(S.toast || {}).ten || ''")), 'và nói rõ máy còn đang xuất');
chay('yeuCauXuat()');
ok(chay('S.xuatGiaiDoan') === 'chay', 'bấm Xuất lúc đang chạy nền thì hiện lại hộp có nút Huỷ');
chay("dat({ ...S, exporting: false, xuatGiaiDoan: null })");

console.log('\n--- G. Máy chưa sẵn sàng ---');
K.python({ moi_goi_y_xuat: GOI_Y });
chay("moHinh.trangThai = 'dang_tai'; moHinh.tieuDe = 'Đang nạp giọng đọc'; dat({ ...S, toast: null })");
K.phim('e', { ctrlKey: true });
await K.nhuong();
ok(!chay('S.exportOpen'), 'Ctrl+E không lọt qua lúc nút Xuất đang khoá');
ok(/Đang nạp/.test(chay("(S.toast || {}).ten || ''")), 'và nói lý do');

console.log('\n--- H. Mở thư mục từ thông báo góc ---');
await moLai();
chay("dat({ ...S, exportOpen: false, toast: { ten: 'a.wav', thoiLuong: '1 giây', dungLuong: '1 MB', thuMuc: 'E:\\\\noi-that' } })");
K.bam('#bMoThuMuc');
await K.nhuong();
ok((K.daGoi('mo_thu_muc')[0] || [])[1] === 'E:\\noi-that', 'mở đúng chỗ tệp vừa nằm',
   String((K.daGoi('mo_thu_muc')[0] || [])[1]));

ket();
