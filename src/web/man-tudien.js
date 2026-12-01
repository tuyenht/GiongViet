/* Giọng Việt — Màn hình 5: Từ điển phát âm.

   Dạy máy đọc tên riêng, viết tắt ngành, từ địa phương — để khỏi phải sửa đi
   sửa lại trong từng văn bản.

   Bảng phẳng: chữ trong văn bản -> cách đọc. Đặc tả gốc có thêm cột "Phạm vi"
   (áp cho danh sách công đức hay cho văn bản), nhưng tudien.ini không có chỗ
   chứa thông tin đó và engine áp chung cho cả hai chế độ — dựng cột ấy là bày
   ra một ô chọn không đổi được gì. giaodien/tu_dien.py đã quyết như vậy, giữ
   nguyên. Cột "Lần dùng" cũng bỏ vì không ai đếm được con số đó. */

'use strict';

/** Đang nghe thử đúng thứ này không? `khoa` là '#moi' (ô đang gõ) hoặc chính chữ. */
const dangNgheTuDien = (S, khoa) => !!S.dangNgheThu && S.ngheTuDien === khoa;

const chuDemTuDien = (D) => `${D.hienThi || 0}/${D.tong || 0} mục${
  D.rieng ? ` · ${D.rieng} mục tự thêm` : ''}`;

function veManTuDien(S, D) {
  if (!D) {
    return `<div class="tudien"><div class="giongkho__trong">
      Đang đọc từ điển…</div></div>`;
  }
  const sua = S.tuDienSua || null;      // { tuCu, tu, doc, loi } khi đang sửa/thêm

  if (S.tuDienNhap) return veNhapTuDien(S, S.tuDienNhap);

  return `<div class="tudien">
    <div class="giongkho__thanh">
      <input id="oTimTuDien" class="giongkho__tim tudien__tim" placeholder="Tìm từ hoặc cách đọc…"
             aria-label="Tìm từ hoặc cách đọc" value="${esc(S.tuDienTim || '')}">
      <button class="nut nut--acc tudien__nut" data-tudienmoi="1">${ic('cong', 13)} Thêm từ</button>
      <button class="nut nut--vien tudien__nut" data-tudiencsv="1"
              title="Tệp CSV hai cột: chữ trong văn bản, rồi cách đọc">Nhập từ tệp CSV…</button>
      <span class="soat__phu">${chuDemTuDien(D)}</span>
      <button class="nut tudien__nut" data-lenh="Đóng từ điển">Xong</button>
    </div>

    ${sua ? veKhungSuaTu(sua, S) : ''}

    <div class="soat__bang">${veBangTuDien(S, D)}</div>

    <div class="soat__chan tudien__chan">
      <span>Máy đọc theo bảng này ở mọi văn bản.</span>
      <span>Áp dụng ngay cho lần nghe và lần xuất kế tiếp.</span>
      <span>Người rành máy có thể gõ mẫu giữa hai dấu gạch chéo, ví dụ <code>/\\bUBND\\b/i</code>.</span>
    </div>
  </div>`;
}

/* Ruột bảng, dùng chung cho lần vẽ cả màn và lần lọc khi gõ ô tìm (lọc chỉ thay
   ruột bảng để ô tìm không mất con trỏ). */
function veBangTuDien(S, D) {
  const muc = D.muc || [];
  // Bảng cả nghìn dòng vẽ lại mỗi lần bấm là ì máy; phần sau tìm bằng ô tìm.
  const ve = muc.slice(0, 500);
  const daXoa = S.tuDienTim ? [] : (D.dsDaXoa || []);
  return `<div class="soat__hang soat__hang--dau">
      <span class="tudien__c1">Từ trong văn bản</span>
      <span class="tudien__c2">Đọc thành</span>
      <span class="tudien__c3">Hành động</span>
    </div>
    ${muc.length ? ve.map((m) => veHangTu(m, S)).join('')
      : `<div class="giongkho__trong">${
          S.tuDienTim ? 'Không tìm thấy mục nào khớp.'
                      : 'Từ điển đang trống. Bấm “Thêm từ” để dạy máy đọc.'}</div>`}
    ${muc.length > ve.length ? `<div class="giongkho__trong">Còn ${
      muc.length - ve.length} mục nữa. Gõ vào ô tìm để thấy.</div>` : ''}
    ${daXoa.length ? `<div class="tudien__daxoa">Mục có sẵn đã xoá (${daXoa.length})</div>
      ${daXoa.map((m) => `<div class="soat__hang tudien__hang">
        <span class="tudien__c1">${esc(m.tu)}</span>
        <span class="tudien__c2">${esc(m.doc)}</span>
        <span class="tudien__c3">
          <button class="nut nut--vien tudien__nut" data-tudienlay="${esc(m.tu)}"
                  aria-label="Khôi phục ${esc(m.tu)}">Khôi phục</button>
        </span>
      </div>`).join('')}` : ''}`;
}

function veHangTu(m, S = {}) {
  const nghe = dangNgheTuDien(S, m.tu);
  return `<div class="soat__hang tudien__hang">
    <span class="tudien__c1">
      <strong>${esc(m.tu)}</strong>
      ${m.sanCo ? `<span class="tudien__nhan">${m.daSua ? 'đã sửa' : 'có sẵn'}</span>` : ''}
    </span>
    <span class="tudien__c2">${esc(m.doc)}</span>
    <span class="tudien__c3">
      <button class="nut tudien__nut" data-tudiennghetu="${esc(m.tu)}" data-tudiendoc="${esc(m.doc)}"
        aria-label="${nghe ? 'Dừng nghe' : 'Nghe thử'} ${esc(m.tu)}"
        >${ic(nghe ? 'dunghan' : 'tamgiac', 11)} ${nghe ? 'Dừng' : 'Nghe thử'}</button>
      <button class="nut tudien__nut" data-tudiensua="${esc(m.tu)}" data-tudiendoc="${esc(m.doc)}"
        aria-label="Sửa ${esc(m.tu)}">Sửa</button>
      <button class="nut tudien__nut" data-tudienxoa="${esc(m.tu)}"
        aria-label="Xoá ${esc(m.tu)}">Xoá</button>
    </span>
  </div>`;
}

function veKhungSuaTu(sua, S = {}) {
  const them = !sua.tuCu;
  const nghe = dangNgheTuDien(S, '#moi');
  return `<div class="tudien__khung">
    <label class="tudien__o">
      <span>Từ trong văn bản</span>
      <input id="oTuMoi" value="${esc(sua.tu || '')}" placeholder="ví dụ: UBND">
    </label>
    <label class="tudien__o tudien__o--rong">
      <span>Đọc thành</span>
      <input id="oDocMoi" value="${esc(sua.doc || '')}"
             placeholder="ví dụ: Uỷ ban nhân dân">
    </label>
    <button class="nut nut--vien tudien__nut" data-tudiennghe="1"
      >${ic(nghe ? 'dunghan' : 'tamgiac', 11)} ${nghe ? 'Dừng' : 'Nghe thử'}</button>
    <button class="nut nut--acc tudien__nut" data-tudienluu="1">${them ? 'Thêm' : 'Lưu'}</button>
    <button class="nut tudien__nut" data-tudienhuy="1">Huỷ</button>
    ${sua.loi ? `<div class="tudien__loi" role="alert">${esc(sua.loi)}</div>` : ''}
    <div class="tudien__goiy">Gõ đúng những gì bạn muốn nghe. Đừng ghi chú thêm trong
      ngoặc như “(đọc chậm)”: máy sẽ đọc luôn cả phần đó.</div>
  </div>`;
}

/* Bảng XEM TRƯỚC tệp CSV. Chưa ghi gì cho tới khi bấm nút nhập, và mục đang có
   cách đọc khác chỉ bị đổi khi người dùng tự bật công tắc. */
const NHAN_NHAP = { moi: 'Mới', trung: 'Đang có, đọc khác', giong: 'Đã có sẵn', loi: 'Bỏ qua' };

function veNhapTuDien(S, N) {
  const d = N.dem;
  const soNhap = d.moi + (N.ghiDe ? d.trung : 0);
  // Dòng cần xem kỹ lên trước; bảng dài thì chỉ vẽ phần đầu cho khỏi ì máy.
  const thuTu = { loi: 0, trung: 1, moi: 2, giong: 3 };
  const muc = N.muc.slice().sort((a, b) => thuTu[a.trangThai] - thuTu[b.trangThai]);
  const ve = muc.slice(0, 300);
  return `<div class="tudien">
    <div class="giongkho__thanh">
      <span class="soat__nhan">Xem trước tệp ${esc(N.ten)}</span>
      <span class="soat__phu">${d.moi} mục mới · ${d.trung} mục đang có, đọc khác ·
        ${d.giong} mục đã có sẵn · ${d.loi} dòng bỏ qua</span>
    </div>
    ${d.trung ? `<div class="tudien__khung">
      ${veCongTac('tudienghide', '1', !!N.ghiDe,
                  `Đổi luôn ${d.trung} mục đang có sang cách đọc trong tệp`)}
      <span>Đổi luôn ${d.trung} mục đang có sang cách đọc trong tệp</span>
    </div>` : ''}
    <div class="soat__bang">
      <div class="soat__hang soat__hang--dau">
        <span class="tudien__c1">Từ trong văn bản</span>
        <span class="tudien__c2">Đọc thành</span>
        <span class="tudien__c4">Tình trạng</span>
      </div>
      ${ve.map((m) => `<div class="soat__hang tudien__hang">
        <span class="tudien__c1"><strong>${esc(m.tu || '(trống)')}</strong></span>
        <span class="tudien__c2">${esc(m.doc || '(trống)')}</span>
        <span class="tudien__c4">${m.trangThai === 'trung' && N.ghiDe ? 'Sẽ đổi, hiện đọc là' : NHAN_NHAP[m.trangThai]}${
          m.trangThai === 'loi' ? ` · dòng ${m.dong}: ${esc(m.lyDo)}`
          : m.trangThai === 'trung' ? `: “${esc(m.docCu)}”` : ''}</span>
      </div>`).join('')}
      ${muc.length > ve.length
        ? `<div class="giongkho__trong">Và ${muc.length - ve.length} dòng nữa.</div>` : ''}
    </div>
    <div class="soat__chan tudien__chan">
      <span>Chưa ghi gì vào từ điển. Bấm nút bên phải để nhập.</span>
      <span class="soat__chan__nut">
        <button class="nut tudien__nut" data-tudiennhaphuy="1">Huỷ</button>
        <button class="nut nut--acc tudien__nut" data-tudiennhap="1" ${soNhap ? '' : 'disabled'}
          >${soNhap ? `Nhập ${soNhap} mục` : 'Không có gì để nhập'}</button>
      </span>
    </div>
  </div>`;
}

if (typeof module !== 'undefined') {
  module.exports = { veManTuDien, veHangTu, veKhungSuaTu };
}
