/* Giọng Việt — Màn hình 6: Văn bản ghép (Live Data & Template Engine).
   Dựng hình từ trạng thái, khớp 100% với thiết kế GiongDoc - Văn bản ghép.dc.html. */

'use strict';

function svgIcon(name, size = 14) {
  if (name === 'refresh' || name === 'sync') {
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12a8 8 0 11-2.3-5.7"/><path d="M20 4v4h-4"/></svg>`;
  }
  if (name === 'chevron_left' || name === 'back') {
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>`;
  }
  if (name === 'chevron_down' || name === 'mui') {
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round"><path d="M6 9.5l6 6 6-6"/></svg>`;
  }
  if (name === 'check' || name === 'tich') {
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7"/></svg>`;
  }
  if (name === 'plus' || name === 'cong') {
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>`;
  }
  return '';
}

const DANH_SACH_SHEET_MAU = [
  'Công đức & Thiện nguyện',
  'Thu học phí & Phụ huynh',
  'Lương thưởng & Doanh nghiệp',
  'Bán hàng & Chốt đơn',
  'Lịch trực & Phân công',
  'Tổ dân phố & Phường xã',
  'Trang tính1',
  'Sheet1'
];

const GOOGLE_SHEET_MAC_DINH = 'https://docs.google.com/spreadsheets/d/1SVg-mnMl1wwtZHW2HkGAWGUhROdO2MsHUYgI9uxzi2U/edit?usp=sharing';

const EXCEL_MAC_DINH_LOCAL = 'data/mau_google_sheets/Mau_Du_Lieu_Giong_Viet.xlsx';

const MAU_VAN_BAN_GHEP_MAC_DINH = {
  mauHienTai: 0,
  nav: 0,
  stale: false,
  menuMauOpen: false,
  modalTaoMoi: false,
  maus: [
    {
      id: 'congduc',
      name: '🌸 Công đức chùa & Thiện nguyện',
      preset: 'congduc',
      srcType: 0,
      srcVal: GOOGLE_SHEET_MAC_DINH,
      sheet: 'Công đức & Thiện nguyện',
      sheetOpts: DANH_SACH_SHEET_MAU,
      headRow: 'Dòng 1',
      autoSync: true,
      cols: [
        { letter: 'A', head: 'Họ và tên', use: 'Tên người {ten}', varName: '{ten}', read: 'Tên riêng' },
        { letter: 'B', head: 'Địa chỉ / Pháp danh', use: 'Địa chỉ {diachi}', varName: '{diachi}', read: 'Tên riêng' },
        { letter: 'C', head: 'Số tiền công đức', use: 'Số tiền {sotien}', varName: '{sotien}', read: 'Số tiền' },
        { letter: 'D', head: 'Ngày nộp', use: 'Ngày tháng {ngay}', varName: '{ngay}', read: 'Ngày tháng' },
        { letter: 'E', head: 'Ghi chú', use: 'Bỏ qua', varName: '', read: 'Đọc thường' }
      ],
      rows: [
        ['Nguyễn Văn An', 'Phật tử Diệu Tâm - TP. Hà Nội', '2.000.000', '15/08/2026', 'Cúng dường đúc chuông'],
        ['Trần Thị Bích', 'Tổ 5 Phường Bến Nghé Q1 TP.HCM', '1.500.000', '16/08/2026', 'Hộ trì Tam Bảo'],
        ['Lê Hoàng Long', 'Pháp danh Minh Trí - TP. Đà Nẵng', '5.000.000', '16/08/2026', 'Tu bổ chánh điện'],
        ['Phạm Thị Dung', 'Gia đình bà Phúc Lâm - Cần Thơ', '3.000.000', '17/08/2026', 'Cầu an gia đạo'],
        ['Hoàng Minh Đức', 'Phật tử Thiện Nhân - Hải Phòng', '1.000.000', '17/08/2026', 'Đóng góp mua ngói'],
        ['Vũ Thị Mai', 'Thôn 2 Xã Đông Mỹ Thanh Trì', '500.000', '18/08/2026', 'Cúng dường Trai tăng'],
        ['Đỗ Tuấn Kiệt', 'Công ty TNHH Hưng Thịnh', '10.000.000', '18/08/2026', 'Cúng dường tạc tượng'],
        ['Bùi Thu Hà', 'Phật tử Diệu Hòa - Nam Định', '800.000', '19/08/2026', 'Công đức tu tạo'],
        ['Ngô Quang Hải', 'Số 12 Đường Hùng Vương Nha Trang', '2.500.000', '19/08/2026', 'Hộ trì chùa'],
        ['Dương Thị Tuyết', 'Pháp danh Ngọc Liên - TP. Huế', '1.200.000', '20/08/2026', 'Cầu siêu tiên linh'],
        ['Lý Minh Khang', 'Tập thể cựu sinh viên K45', '4.000.000', '20/08/2026', 'Đúc đại hồng chung'],
        ['Đặng Thị Hằng', 'Gia đình cụ Nguyễn Văn Sửu - Bắc Ninh', '6.000.000', '21/08/2026', 'Xây dựng giảng đường'],
        ['Mai Văn Thắng', 'Phật tử Chúc An - Quảng Ninh', '2.000.000', '21/08/2026', 'Cúng dường đèn dầu'],
        ['Trịnh Thùy Linh', 'Số 45 Lê Lợi TP. Vinh', '1.500.000', '22/08/2026', 'Hộ trì Tam Bảo'],
        ['Phan Thanh Tùng', 'Khu đô thị Ecopark Hưng Yên', '3.500.000', '22/08/2026', 'Phát tâm làm đường'],
        ['Võ Thị Kim Oanh', 'Pháp danh Tịnh Nhã - Bình Dương', '2.000.000', '23/08/2026', 'Cúng dường hương hoa'],
        ['Lương Thế Vinh', 'Phật tử Quảng Tuệ - Thái Nguyên', '1.000.000', '23/08/2026', 'Tu tạo Tam Bảo'],
        ['Đoàn Hải Yến', 'Gia đình bác sĩ Hoàng Tuấn - Vũng Tàu', '5.000.000', '24/08/2026', 'Cúng dường tượng Phật'],
        ['Trương Văn Cường', 'Phố Cổ Hội An Quảng Nam', '1.800.000', '24/08/2026', 'Hộ trì tu viện'],
        ['Cao Thị Lan', 'Pháp danh Diệu Âm - Kiên Giang', '700.000', '25/08/2026', 'Cúng dường gạo chay'],
        ['Hồ Quốc Bảo', 'Số 88 Trần Hưng Đạo Quy Nhơn', '3.000.000', '25/08/2026', 'Xây cổng Tam Quan'],
        ['Đinh Thị Thu', 'Thôn Thượng Xã Ninh Hải Ninh Bình', '1.000.000', '26/08/2026', 'Cầu bình an'],
        ['Tạ Quang Minh', 'Phật tử Trí Đức - Lâm Đồng', '2.200.000', '26/08/2026', 'Hộ trì chư tăng'],
        ['Nguyễn Thị Ngọc Ánh', 'Pháp danh Huệ Tâm - Đồng Nai', '1.500.000', '26/08/2026', 'Cúng dường kinh sách'],
        ['Chùa Viên Giác', 'Hội Phật tử Đạo tràng Pháp Hoa', '15.000.000', '26/08/2026', 'Cúng dường đại lễ']
      ],
      tongSo: 25,
      rule: { trong: true, trung: false, dupCol: 'A', thutu: true, group: false },
      on: { dau: true, giua: true, cuoi: true },
      sauMoi: '20',
      T: {
        dau: 'Nam Mô Bổn Sư Thích Ca Mâu Ni Phật.\nBan Trị sự xin thành tâm tán thán công đức của quý Phật tử và các nhà hảo tâm đã phát tâm cúng dường Tam Bảo.',
        mau: '{ten}, {diachi}, phát tâm công đức số tiền {sotien}.',
        giua: 'Kính chúc quý Phật tử cùng gia quyến luôn thân tâm an lạc, vạn sự cát tường.',
        cuoi: 'Nguyện đem công đức này, hướng về khắp tất cả, đệ tử và chúng sanh, đều trọn thành Phật đạo.\nNam Mô A Di Đà Phật.'
      }
    },
    {
      id: 'hocphi',
      name: '🎓 Thu học phí & Họp phụ huynh',
      preset: 'hocphi',
      srcType: 0,
      srcVal: GOOGLE_SHEET_MAC_DINH,
      sheet: 'Thu học phí & Phụ huynh',
      sheetOpts: DANH_SACH_SHEET_MAU,
      headRow: 'Dòng 1',
      autoSync: true,
      cols: [
        { letter: 'A', head: 'Họ và tên học sinh', use: 'Tên người {ten}', varName: '{ten}', read: 'Tên riêng' },
        { letter: 'B', head: 'Lớp / Khóa học', use: 'Địa chỉ {diachi}', varName: '{diachi}', read: 'Tên riêng' },
        { letter: 'C', head: 'Số tiền cần nộp', use: 'Số tiền {sotien}', varName: '{sotien}', read: 'Số tiền' },
        { letter: 'D', head: 'Hạn nộp', use: 'Ngày tháng {ngay}', varName: '{ngay}', read: 'Ngày tháng' },
        { letter: 'E', head: 'Tình trạng', use: 'Bỏ qua', varName: '', read: 'Đọc thường' }
      ],
      rows: [
        ['Nguyễn Minh Quân', 'Lớp 9A1 - THCS Chu Văn An', '1.850.000', '05/09/2026', 'Chưa hoàn thành'],
        ['Trần Bảo Ngọc', 'Lớp 9A1 - THCS Chu Văn An', '1.850.000', '05/09/2026', 'Đã nộp 1.000.000'],
        ['Lê Tuấn Kiệt', 'Lớp 9A2 - THCS Chu Văn An', '2.100.000', '05/09/2026', 'Chưa hoàn thành'],
        ['Phạm Thảo Vy', 'Lớp 10 Chuyên Toán - THPT Amsterdam', '2.500.000', '10/09/2026', 'Chưa hoàn thành'],
        ['Hoàng Gia Bảo', 'Lớp 11A3 - THPT Lương Thế Vinh', '2.200.000', '10/09/2026', 'Chưa hoàn thành'],
        ['Vũ Phương Linh', 'Lớp 12A1 - THPT Kim Liên', '2.600.000', '12/09/2026', 'Chưa hoàn thành'],
        ['Đỗ Hoàng Nam', 'Lớp 6A4 - THCS Lê Quý Đôn', '1.650.000', '05/09/2026', 'Chưa hoàn thành'],
        ['Bùi Gia Hưng', 'Lớp 7A2 - THCS Trưng Vương', '1.750.000', '08/09/2026', 'Chưa hoàn thành'],
        ['Ngô Thanh Trúc', 'Lớp 8A1 - THCS Giảng Võ', '1.800.000', '08/09/2026', 'Chưa hoàn thành'],
        ['Dương Khánh Linh', 'Lớp 10A5 - THPT Thăng Long', '2.300.000', '10/09/2026', 'Chưa hoàn thành'],
        ['Lý Hải Đăng', 'Lớp 11A2 - THPT Trần Phú', '2.200.000', '10/09/2026', 'Chưa hoàn thành'],
        ['Đặng Ngọc Mai', 'Lớp 12 Chuyên Anh - THPT Chuyên Hà Nội', '2.800.000', '15/09/2026', 'Chưa hoàn thành'],
        ['Mai Quốc Tuấn', 'Lớp 8A3 - THCS Nghĩa Tân', '1.800.000', '08/09/2026', 'Chưa hoàn thành'],
        ['Trịnh Thùy Trang', 'Lớp 9A3 - THCS Cầu Giấy', '1.900.000', '05/09/2026', 'Chưa hoàn thành'],
        ['Phan Đức Anh', 'Lớp 11A1 - THPT Việt Đức', '2.250.000', '10/09/2026', 'Chưa hoàn thành'],
        ['Võ Tường Vy', 'Lớp 7A1 - THCS Đoàn Thị Điểm', '1.700.000', '08/09/2026', 'Chưa hoàn thành'],
        ['Lương Minh Triết', 'Lớp 10A2 - THPT Phan Đình Phùng', '2.400.000', '10/09/2026', 'Chưa hoàn thành'],
        ['Đoàn Yến Nhi', 'Lớp 12D1 - THPT Nhân Chính', '2.500.000', '12/09/2026', 'Chưa hoàn thành'],
        ['Trương Hữu Phước', 'Lớp 9A5 - THCS Tân Định', '1.850.000', '05/09/2026', 'Chưa hoàn thành'],
        ['Cao Thùy Dương', 'Lớp 8A2 - THCS Dịch Vọng Hậu', '1.800.000', '08/09/2026', 'Chưa hoàn thành'],
        ['Hồ Anh Dũng', 'Lớp 11A4 - THPT Quang Trung', '2.200.000', '10/09/2026', 'Chưa hoàn thành'],
        ['Đinh Mỹ Uyên', 'Lớp 10A1 - THPT Cầu Giấy', '2.350.000', '10/09/2026', 'Chưa hoàn thành'],
        ['Tạ Đình Phong', 'Lớp 12A3 - THPT Yên Hòa', '2.550.000', '12/09/2026', 'Chưa hoàn thành'],
        ['Nguyễn Khánh Huyền', 'Lớp 6A1 - THCS Marie Curie', '1.600.000', '05/09/2026', 'Chưa hoàn thành'],
        ['Trần Nhật Minh', 'Lớp 9A2 - THCS Archimedes', '2.000.000', '05/09/2026', 'Chưa hoàn thành']
      ],
      tongSo: 25,
      rule: { trong: true, trung: false, dupCol: 'A', thutu: true, group: false },
      on: { dau: true, giua: false, cuoi: true },
      sauMoi: '20',
      T: {
        dau: 'Kính gửi quý phụ huynh và các em học sinh thông báo thu các khoản đầu kỳ:',
        mau: 'Học sinh {ten}, lớp {diachi}, số tiền cần nộp là {sotien}, hạn hoàn thành trước {ngay}.',
        giua: '',
        cuoi: 'Nhà trường trân trọng cảm ơn sự phối hợp của quý phụ huynh.'
      }
    },
    {
      id: 'khenthuong',
      name: '🏢 Lương thưởng & Thi đua công ty',
      preset: 'khenthuong',
      srcType: 0,
      srcVal: GOOGLE_SHEET_MAC_DINH,
      sheet: 'Lương thưởng & Doanh nghiệp',
      sheetOpts: DANH_SACH_SHEET_MAU,
      headRow: 'Dòng 1',
      autoSync: true,
      cols: [
        { letter: 'A', head: 'Họ và tên', use: 'Tên người {ten}', varName: '{ten}', read: 'Tên riêng' },
        { letter: 'B', head: 'Đơn vị / Phòng ban', use: 'Địa chỉ {diachi}', varName: '{diachi}', read: 'Tên riêng' },
        { letter: 'C', head: 'Thành tích đạt được', use: 'Ghi chú {ghichu}', varName: '{ghichu}', read: 'Đọc thường' },
        { letter: 'D', head: 'Mức khen thưởng', use: 'Số tiền {sotien}', varName: '{sotien}', read: 'Số tiền' },
        { letter: 'E', head: 'Xếp loại', use: 'Bỏ qua', varName: '', read: 'Đọc thường' }
      ],
      rows: [
        ['Nguyễn Thành Long', 'Phòng Kỹ thuật & R&D', 'Xuất sắc hoàn thành dự án AI Core', '8.000.000', 'Loại A+'],
        ['Trần Thu Trang', 'Phòng Kinh doanh & Khách hàng', 'Vượt 150% chỉ tiêu doanh số tháng 8', '6.500.000', 'Loại A'],
        ['Lê Văn Hùng', 'Phòng Vận hành & Hệ thống', 'Đảm bảo hệ thống 99.99% uptime', '5.000.000', 'Loại A'],
        ['Phạm Ngọc Mai', 'Phòng Marketing & Truyền thông', 'Chiến dịch tiếp cận 500.000 người dùng', '5.500.000', 'Loại A'],
        ['Hoàng Quốc Tuấn', 'Bộ phận Chăm sóc Khách hàng', 'Tỉ lệ hài lòng khách hàng đạt 98.5%', '4.500.000', 'Loại A'],
        ['Vũ Thùy Dương', 'Phòng Kế toán & Tài chính', 'Báo cáo quyết toán chính xác trước hạn', '4.000.000', 'Loại B+'],
        ['Đỗ Minh Khoa', 'Phòng Kỹ thuật & R&D', 'Khắc phục hoàn toàn lỗi giao diện', '6.000.000', 'Loại A'],
        ['Bùi Thị Phương', 'Phòng Hành chính & Nhân sự', 'Tổ chức thành công hội nghị công ty', '3.500.000', 'Loại B+'],
        ['Ngô Đình Trọng', 'Phòng Kinh doanh 2', 'Mở rộng mạng lưới 12 đại lý mới', '5.000.000', 'Loại A'],
        ['Dương Văn Nam', 'Bộ phận Kho vận Logistics', 'Giao nhận chính xác không trễ hẹn', '3.800.000', 'Loại B+'],
        ['Lý Thị Thu Hương', 'Phòng Đảm bảo Chất lượng QA', 'Xử lý sớm 25 điểm tối ưu quan trọng', '5.000.000', 'Loại A'],
        ['Đặng Quốc Việt', 'Phòng Phát triển Đối tác', 'Ký kết 3 hợp đồng chiến lược lớn', '7.000.000', 'Loại A'],
        ['Mai Thị Quỳnh Chi', 'Phòng Thiết kế UI/UX', 'Hoàn thiện bộ giao diện người dùng mới', '4.800.000', 'Loại A'],
        ['Trịnh Văn Hưng', 'Phòng Hạ tầng Mạng', 'Tối ưu máy chủ tiết kiệm 30% chi phí', '6.000.000', 'Loại A'],
        ['Phan Thị Ngọc Hà', 'Phòng CSKH VIP', 'Xử lý 100% phản hồi trong 15 phút', '4.200.000', 'Loại B+'],
        ['Võ Minh Tâm', 'Phòng Kinh doanh Quốc tế', 'Đạt mốc 2.000 khách hàng quốc tế', '5.800.000', 'Loại A'],
        ['Lương Thu Uyên', 'Phòng Đào tạo Nội bộ', 'Xây dựng giáo trình đào tạo chuẩn mực', '3.500.000', 'Loại B+'],
        ['Đoàn Văn Thịnh', 'Bộ phận Xử lý Âm thanh DSP', 'Nâng cao chất lượng âm thanh trong trẻo', '6.500.000', 'Loại A'],
        ['Trương Thị Hạnh', 'Phòng Kế toán Tổng hợp', 'Quản lý tài chính minh bạch hiệu quả', '4.000.000', 'Loại B+'],
        ['Cao Đình Luật', 'Phòng Pháp chế Bản quyền', 'Hoàn tất đăng ký bản quyền phần mềm', '5.000.000', 'Loại A'],
        ['Hồ Văn Tiến', 'Phòng An toàn An ninh Mạng', 'Bảo vệ an toàn tuyệt đối cơ sở dữ liệu', '6.000.000', 'Loại A'],
        ['Đinh Thị Thảo', 'Phòng Biên tập Nội dung', 'Biên soạn trọn bộ mẫu văn bản chuẩn', '4.500.000', 'Loại A'],
        ['Tạ Minh Châu', 'Phòng Bán hàng Doanh nghiệp', 'Doanh thu quý vượt mức chỉ tiêu 130%', '6.200.000', 'Loại A'],
        ['Nguyễn Thị Thúy', 'Phòng Đời sống Nhân viên', 'Chăm sóc chu đáo phúc lợi tập thể', '3.500.000', 'Loại B+'],
        ['Tập thể Công ty', 'Toàn thể Cán bộ Nhân viên', 'Đoàn kết sáng tạo và đổi mới vượt bậc', '20.000.000', 'Tuyên dương']
      ],
      tongSo: 25,
      rule: { trong: true, trung: false, dupCol: 'A', thutu: true, group: false },
      on: { dau: true, giua: false, cuoi: true },
      sauMoi: '20',
      T: {
        dau: 'Ban Giám đốc biểu dương và chúc mừng các cá nhân có thành tích xuất sắc:',
        mau: 'Chúc mừng anh chị {ten}, phòng {diachi}, đạt thành tích {ghichu}, mức thưởng {sotien}.',
        giua: '',
        cuoi: 'Chúc toàn thể cán bộ nhân viên tiếp tục nỗ lực và gặt hái thêm nhiều thành công.'
      }
    },
    {
      id: 'donhang',
      name: '🛍️ Bán hàng & Chốt đơn Livestream',
      preset: 'donhang',
      srcType: 0,
      srcVal: GOOGLE_SHEET_MAC_DINH,
      sheet: 'Bán hàng & Chốt đơn',
      sheetOpts: DANH_SACH_SHEET_MAU,
      headRow: 'Dòng 1',
      autoSync: true,
      cols: [
        { letter: 'A', head: 'Tên khách hàng', use: 'Tên người {ten}', varName: '{ten}', read: 'Tên riêng' },
        { letter: 'B', head: 'Số điện thoại', use: 'Ghi chú {ghichu}', varName: '{ghichu}', read: 'Số điện thoại' },
        { letter: 'C', head: 'Sản phẩm đặt mua', use: 'Địa chỉ {diachi}', varName: '{diachi}', read: 'Đọc thường' },
        { letter: 'D', head: 'Tổng thanh toán', use: 'Số tiền {sotien}', varName: '{sotien}', read: 'Số tiền' },
        { letter: 'E', head: 'Địa chỉ giao hàng', use: 'Bỏ qua', varName: '', read: 'Đọc thường' }
      ],
      rows: [
        ['Chị Nguyễn Lan Anh', '0912.345.678', 'Bộ 2 hộp trà hoa vàng đặc sản', '1.250.000', 'Hàng Bạc Hoàn Kiếm Hà Nội'],
        ['Anh Trần Tuấn Đạt', '0988.765.432', 'Máy xông tinh dầu + 3 chai tinh dầu quế', '890.000', 'Vinhomes Central Park Bình Thạnh'],
        ['Chị Lê Thu Trang', '0903.112.233', 'Set 5 váy linen thiết kế cao cấp', '2.150.000', 'Lê Duẩn Quận 1 TP.HCM'],
        ['Anh Phạm Hùng Cường', '0977.889.900', 'Bộ dụng cụ cơ khí 120 chi tiết', '1.450.000', 'Trần Phú TP. Đà Nẵng'],
        ['Chị Hoàng Mai Ly', '0945.667.889', 'Nồi chiên không dầu điện tử 8 lít', '1.690.000', 'Văn Quán Hà Đông Hà Nội'],
        ['Anh Vũ Đình Trọng', '0932.445.566', 'Đôi giày thể thao running size 42', '980.000', 'Quang Trung TP. Hải Phòng'],
        ['Chị Đỗ Phương Thảo', '0966.123.789', 'Bộ dưỡng da thảo mộc cao cấp', '1.850.000', 'Hùng Vương TP. Huế'],
        ['Anh Bùi Quang Khải', '0915.778.899', 'Loa bluetooth công suất lớn chống nước', '1.100.000', 'Nguyễn Thị Minh Khai Cần Thơ'],
        ['Chị Ngô Thùy Tiên', '0983.556.677', 'Vòng tay phong thủy thạch anh tự nhiên', '650.000', 'Phan Bội Châu Nha Trang'],
        ['Anh Dương Gia Huy', '0909.223.344', 'Đồng hồ cơ lộ máy dây da thật', '2.800.000', 'Điện Biên Phủ Quận 3 TP.HCM'],
        ['Chị Lý Kim Oanh', '0972.990.011', 'Bộ chăn ga cotton lụa Hàn Quốc', '1.750.000', 'Phố Nối Hưng Yên'],
        ['Anh Đặng Văn Long', '0938.667.788', 'Bình giữ nhiệt inox 316 thể tích 1.5L', '420.000', 'TP. Bắc Ninh'],
        ['Chị Mai Thanh Vân', '0961.445.566', 'Set 3 son môi kem lì cao cấp', '790.000', 'TP. Vũng Tàu'],
        ['Anh Trịnh Quốc Bảo', '0942.112.233', 'Bộ cần câu máy carbon 3.6m', '1.350.000', 'TP. Nam Định'],
        ['Chị Phan Diệu Linh', '0987.334.455', 'Máy ép chậm hoa quả đa năng', '1.990.000', 'TP. Thái Nguyên'],
        ['Anh Võ Thành Đạt', '0918.556.677', 'Balo du lịch chống nước cổng sạc USB', '580.000', 'TP. Quy Nhơn'],
        ['Chị Lương Ngọc Bích', '0908.776.655', 'Thùng 12 hộp sữa hạt óc chó hạnh nhân', '620.000', 'TP. Biên Hòa Đồng Nai'],
        ['Anh Đoàn Thế Anh', '0975.223.344', 'Camera wifi thông minh 360 độ xoay tự động', '850.000', 'TP. Hạ Long Quảng Ninh'],
        ['Chị Trương Hải Yến', '0936.889.900', 'Máy massage cổ vai gáy hồng ngoại', '1.150.000', 'TP. Thanh Hóa'],
        ['Anh Cao Minh Đức', '0968.112.233', 'Bàn phím cơ không dây Bluetooth gaming', '1.490.000', 'TP. Thủ Đức TP.HCM'],
        ['Chị Hồ Thị Nga', '0949.556.677', 'Set 10 khăn mặt sợi tre kháng khuẩn', '290.000', 'TP. Rạch Giá Kiên Giang'],
        ['Anh Đinh Trọng Hiếu', '0982.778.899', 'Đèn bàn chống cận cảm ứng thông minh', '480.000', 'TP. Long Xuyên An Giang'],
        ['Chị Tạ Thúy Hằng', '0916.334.455', 'Bộ ấm chén gốm sứ men rạn mạ vàng', '1.600.000', 'TP. Buôn Ma Thuột Đắk Lắk'],
        ['Anh Nguyễn Văn Thái', '0906.990.011', 'Khóa cửa vân tay thông minh FaceID', '3.900.000', 'Quận Cầu Giấy Hà Nội'],
        ['Chị Trần Ngọc Diệp', '0971.223.344', 'Bộ 6 hộp yến sào chưng đường phèn', '1.550.000', 'Quận Phú Nhuận TP.HCM']
      ],
      tongSo: 25,
      rule: { trong: true, trung: false, dupCol: 'A', thutu: true, group: false },
      on: { dau: true, giua: false, cuoi: true },
      sauMoi: '20',
      T: {
        dau: 'Cảm ơn quý khách đã theo dõi và đặt hàng trong phiên livestream hôm nay:',
        mau: 'Khách hàng {ten}, số điện thoại {ghichu}, đặt mua {diachi}, tổng tiền {sotien}.',
        giua: '',
        cuoi: 'Đơn hàng của quý khách sẽ được đóng gói và giao sớm nhất.'
      }
    },
    {
      id: 'lichtruc',
      name: '📅 Lịch trực & Phân công công tác',
      preset: 'lichtruc',
      srcType: 0,
      srcVal: GOOGLE_SHEET_MAC_DINH,
      sheet: 'Lịch trực & Phân công',
      sheetOpts: DANH_SACH_SHEET_MAU,
      headRow: 'Dòng 1',
      autoSync: true,
      cols: [
        { letter: 'A', head: 'Họ tên cán bộ', use: 'Tên người {ten}', varName: '{ten}', read: 'Tên riêng' },
        { letter: 'B', head: 'Địa điểm / Phòng trực', use: 'Địa chỉ {diachi}', varName: '{diachi}', read: 'Tên riêng' },
        { letter: 'C', head: 'Thời gian trực', use: 'Ngày tháng {ngay}', varName: '{ngay}', read: 'Ngày tháng' },
        { letter: 'D', head: 'Ca trực', use: 'Ghi chú {ghichu}', varName: '{ghichu}', read: 'Đọc thường' },
        { letter: 'E', head: 'Ghi chú nhiệm vụ', use: 'Bỏ qua', varName: '', read: 'Đọc thường' }
      ],
      rows: [
        ['Bác sĩ Nguyễn Văn Hoàng', 'Phòng Cấp cứu Trung tâm', 'Thứ Hai ngày 01/09/2026', 'Ca trực đêm 24h', 'Chỉ huy cấp cứu ngoại viện'],
        ['Điều dưỡng Trần Thị Bích', 'Khu điều trị nội trú Tầng 3', 'Thứ Hai ngày 01/09/2026', 'Ca đêm 19h đến 7h', 'Theo dõi bệnh nhân hậu phẫu'],
        ['Dược sĩ Lê Minh Tâm', 'Kho Dược & Cấp phát thuốc', 'Thứ Hai ngày 01/09/2026', 'Ca ngày 7h đến 17h', 'Cung ứng thuốc vật tư y tế'],
        ['Bác sĩ Phạm Quỳnh Nga', 'Khoa Khám bệnh Ngoại trú', 'Thứ Ba ngày 02/09/2026', 'Ca ngày 7h đến 17h', 'Khám sàng lọc ban ngày'],
        ['Kỹ thuật viên Hoàng Tuấn', 'Phòng Chẩn đoán Hình ảnh X-Quang', 'Thứ Ba ngày 02/09/2026', 'Ca đêm 19h đến 7h', 'Chụp CT Scanner và X-quang'],
        ['Bác sĩ Vũ Hải Đăng', 'Phòng Mổ cấp cứu Trung tâm', 'Thứ Ba ngày 02/09/2026', 'Ca trực đêm 24h', 'Phẫu thuật viên chính thường trực'],
        ['Điều dưỡng Đỗ Thúy Hà', 'Khoa Hồi sức Sơ sinh Nhi', 'Thứ Tư ngày 03/09/2026', 'Ca ngày 7h đến 17h', 'Chăm sóc lồng ấp sơ sinh'],
        ['Bác sĩ Bùi Quốc Hùng', 'Khoa Tim mạch Can thiệp', 'Thứ Tư ngày 03/09/2026', 'Ca trực đêm 24h', 'Xử trí cấp cứu tim mạch'],
        ['Dược sĩ Ngô Phương Thảo', 'Quầy phát thuốc BHYT Tầng 1', 'Thứ Tư ngày 03/09/2026', 'Ca ngày 7h đến 17h', 'Kiểm tra và hướng dẫn dùng thuốc'],
        ['Kỹ thuật viên Dương Minh', 'Phòng Xét nghiệm Huyết học', 'Thứ Năm ngày 04/09/2026', 'Ca đêm 19h đến 7h', 'Xét nghiệm sinh hóa máu cấp cứu'],
        ['Bác sĩ Lý Gia Bảo', 'Khoa Chấn thương Chỉnh hình', 'Thứ Năm ngày 04/09/2026', 'Ca ngày 7h đến 17h', 'Xử trí bó bột nẹp cố định'],
        ['Điều dưỡng Đặng Mai Lan', 'Khoa Thận nhân tạo Lọc máu', 'Thứ Năm ngày 04/09/2026', 'Ca sáng 6h đến 14h', 'Vận hành máy lọc máu chu kỳ'],
        ['Bác sĩ Mai Thế Cường', 'Phòng Khám Răng Hàm Mặt', 'Thứ Sáu ngày 05/09/2026', 'Ca ngày 7h đến 17h', 'Điều trị nha khoa và tiểu phẫu'],
        ['Kỹ thuật viên Trịnh Văn Nam', 'Trung tâm Nội soi Tiêu hóa', 'Thứ Sáu ngày 05/09/2026', 'Ca ngày 7h đến 17h', 'Nội soi dạ dày đại tràng'],
        ['Bác sĩ Phan Thị Thu Thủy', 'Khoa Sản phụ khoa', 'Thứ Sáu ngày 05/09/2026', 'Ca trực đêm 24h', 'Đỡ đẻ và theo dõi chuyển dạ'],
        ['Điều dưỡng Võ Thị Kim Huệ', 'Phòng Tiêm chủng Vắc xin', 'Thứ Bảy ngày 06/09/2026', 'Ca sáng 7h đến 12h', 'Tư vấn tiêm chủng vắc xin'],
        ['Bác sĩ Lương Đình Dũng', 'Khoa Y học Cổ truyền', 'Thứ Bảy ngày 06/09/2026', 'Ca ngày 7h đến 17h', 'Châm cứu bấm huyệt trị liệu'],
        ['Kỹ thuật viên Đoàn Văn Hải', 'Phòng Đo Điện tim & Siêu âm', 'Thứ Bảy ngày 06/09/2026', 'Ca sáng 7h đến 12h', 'Siêu âm Doppler tim mạch'],
        ['Bác sĩ Trương Quốc Thắng', 'Khoa Truyền nhiễm & Nhiệt đới', 'Chủ Nhật ngày 07/09/2026', 'Ca trực đêm 24h', 'Giám sát cách ly phòng dịch'],
        ['Điều dưỡng Cao Thị Mỹ Linh', 'Khoa Cấp cứu Đa khoa', 'Chủ Nhật ngày 07/09/2026', 'Ca đêm 19h đến 7h', 'Tiếp nhận phân loại bệnh nhân'],
        ['Bác sĩ Hồ Đức Trọng', 'Trực Lãnh đạo Bệnh viện', 'Chủ Nhật ngày 07/09/2026', 'Ca trực 24h', 'Điều hành toàn diện công tác'],
        ['Dược sĩ Đinh Văn Hậu', 'Kho Dược Trung tâm', 'Chủ Nhật ngày 07/09/2026', 'Ca ngày 7h đến 17h', 'Kiểm kê xuất nhập kho dược phẩm'],
        ['Bảo vệ Tạ Văn Bình', 'Cổng chính & Khuôn viên', 'Hàng ngày 24/24', 'Ca 12h luân phiên', 'Đảm bảo an ninh trật tự bệnh viện'],
        ['Lái xe Nguyễn Văn Hùng', 'Đội Xe cấp cứu 115', 'Hàng ngày 24/24', 'Thường trực 24h', 'Sẵn sàng chuyển viện khẩn cấp'],
        ['Nhân viên Trần Thị Mùi', 'Sảnh đón tiếp & Hành lang', 'Hàng ngày', 'Ca sáng 6h đến 14h', 'Vệ sinh khử khuẩn môi trường']
      ],
      tongSo: 25,
      rule: { trong: true, trung: false, dupCol: 'A', thutu: true, group: false },
      on: { dau: true, giua: false, cuoi: true },
      sauMoi: '20',
      T: {
        dau: 'Thông báo phân công lịch trực công tác trong tuần:',
        mau: 'Đồng chí {ten}, phụ trách {ghichu}, thời gian {ngay} tại {diachi}.',
        giua: '',
        cuoi: 'Đề nghị các đồng chí nghiêm túc thực hiện nhiệm vụ được giao.'
      }
    },
    {
      id: 'phuongxa',
      name: '🏘️ Tổ dân phố & Thông báo Phường xã',
      preset: 'phuongxa',
      srcType: 0,
      srcVal: GOOGLE_SHEET_MAC_DINH,
      sheet: 'Tổ dân phố & Phường xã',
      sheetOpts: DANH_SACH_SHEET_MAU,
      headRow: 'Dòng 1',
      autoSync: true,
      cols: [
        { letter: 'A', head: 'Chủ hộ', use: 'Tên người {ten}', varName: '{ten}', read: 'Tên riêng' },
        { letter: 'B', head: 'Số nhà / Tổ dân phố', use: 'Địa chỉ {diachi}', varName: '{diachi}', read: 'Tên riêng' },
        { letter: 'C', head: 'Nội dung thông báo', use: 'Ghi chú {ghichu}', varName: '{ghichu}', read: 'Đọc thường' },
        { letter: 'D', head: 'Thời hạn', use: 'Ngày tháng {ngay}', varName: '{ngay}', read: 'Ngày tháng' },
        { letter: 'E', head: 'Ghi chú', use: 'Bỏ qua', varName: '', read: 'Đọc thường' }
      ],
      rows: [
        ['Ông Nguyễn Văn Hùng', 'Số nhà 12 Tổ dân phố 1', 'Nộp quỹ đền ơn đáp nghĩa và vì người nghèo', 'Trước ngày 05/09/2026', 'Mức 100.000đ/hộ'],
        ['Bà Trần Thị Loan', 'Số nhà 34 Tổ dân phố 1', 'Đăng ký khám sức khỏe người cao tuổi miễn phí', 'Trước ngày 08/09/2026', 'Tại Trạm y tế'],
        ['Ông Lê Đình Trọng', 'Số nhà 56 Tổ dân phố 2', 'Tổng vệ sinh môi trường phòng sốt xuất huyết', 'Sáng thứ Bảy 06/09/2026', 'Tại nhà văn hóa'],
        ['Bà Phạm Thị Thúy', 'Số nhà 78 Tổ dân phố 2', 'Kê khai biến động nhân khẩu tạm trú tạm vắng', 'Trước ngày 10/09/2026', 'Nộp công an phường'],
        ['Ông Hoàng Văn Minh', 'Số nhà 90 Tổ dân phố 3', 'Nhận quà thăm hỏi gia đình chính sách thương binh', 'Sáng ngày 02/09/2026', 'Tại trụ sở UBND'],
        ['Bà Vũ Thị Hằng', 'Số nhà 102 Tổ dân phố 3', 'Tham gia hội nghị tiếp xúc cử tri đại biểu HĐND', '14h00 ngày 04/09/2026', 'Nhà văn hóa'],
        ['Ông Đỗ Văn Nam', 'Số nhà 15 Tổ dân phố 4', 'Đăng ký học bổng khuyến học cho học sinh giỏi', 'Trước ngày 12/09/2026', 'Kèm bản sao học bạ'],
        ['Bà Bùi Thị Nga', 'Số nhà 27 Tổ dân phố 4', 'Đóng tiền thu gom rác thải sinh hoạt quý 3', 'Trước ngày 15/09/2026', 'Mức thu 30.000đ/tháng'],
        ['Ông Ngô Quốc Tuấn', 'Số nhà 39 Tổ dân phố 5', 'Cắt tỉa cành cây trước nhà phòng chống mưa bão', 'Trước ngày 07/09/2026', 'Đảm bảo an toàn lưới điện'],
        ['Bà Dương Thị Mai', 'Số nhà 41 Tổ dân phố 5', 'Đăng ký làm căn cước công dân gắn chip cho trẻ', 'Thứ Hai đến thứ Sáu', 'Tại Công an quận'],
        ['Ông Lý Văn Sơn', 'Số nhà 53 Tổ dân phố 6', 'Tham dự ngày hội Đại đoàn kết toàn dân tộc', '8h00 Chủ Nhật 15/11/2026', 'Tại sân thể thao'],
        ['Bà Đặng Thị Hòa', 'Số nhà 65 Tổ dân phố 6', 'Tiêm phòng dại định kỳ cho chó mèo nuôi', 'Sáng Chủ Nhật 07/09/2026', 'Trạm thú y phường'],
        ['Ông Mai Văn Đức', 'Số nhà 77 Tổ dân phố 7', 'Lắp đặt camera an ninh theo mô hình tự quản', 'Trước ngày 20/09/2026', 'Xã hội hóa khu dân cư'],
        ['Bà Trịnh Thị Lan', 'Số nhà 89 Tổ dân phố 7', 'Họp bình xét gia đình văn hóa năm 2026', '19h30 thứ Sáu 11/09/2026', 'Nhà sinh hoạt cộng đồng'],
        ['Ông Phan Văn Thái', 'Số nhà 101 Tổ dân phố 8', 'Kiểm tra an toàn PCCC và trang bị bình chữa cháy', '10/09 đến 20/09/2026', 'Từng hộ gia đình'],
        ['Bà Võ Thị Kim Oanh', 'Số nhà 113 Tổ dân phố 8', 'Đăng ký câu lạc bộ dưỡng sinh thể thao', 'Trước ngày 15/09/2026', 'Phụ nữ và NCT'],
        ['Ông Lương Văn Thành', 'Số nhà 125 Tổ dân phố 9', 'Vận động hiến máu nhân đạo đợt 2 năm 2026', 'Sáng thứ Bảy 12/09/2026', 'Tại Trạm y tế'],
        ['Bà Đoàn Thị Nhàn', 'Số nhà 137 Tổ dân phố 9', 'Thông báo lịch cắt điện phục vụ bảo dưỡng lưới điện', '8h00 đến 12h00 09/09/2026', 'Tổ dân phố 9'],
        ['Ông Trương Văn Long', 'Số nhà 149 Tổ dân phố 10', 'Đăng ký học nghề ngắn hạn miễn phí cho lao động', 'Trước ngày 25/09/2026', 'Trung tâm giáo dục nghề'],
        ['Bà Cao Thị Dung', 'Số nhà 161 Tổ dân phố 10', 'Nhận thông báo thuế đất phi nông nghiệp năm 2026', 'Trước ngày 30/09/2026', 'Tại bộ phận một cửa'],
        ['Ông Hồ Văn Tuấn', 'Số nhà 173 Tổ dân phố 11', 'Khen thưởng học sinh đỗ thủ khoa đại học năm 2026', 'Tối Trung thu 15/08 Âm lịch', 'Tại nhà văn hóa'],
        ['Bà Đinh Thị Thơm', 'Số nhà 185 Tổ dân phố 11', 'Đăng ký nhận cây hoa trang trí ngõ phố xanh sạch', 'Trước ngày 18/09/2026', 'Cảnh quan khu dân cư'],
        ['Ông Tạ Văn Hải', 'Số nhà 197 Tổ dân phố 12', 'Tham gia tổ liên gia an toàn phòng cháy chữa cháy', 'Trước ngày 22/09/2026', 'Tập huấn kỹ năng'],
        ['Bà Nguyễn Thị Huệ', 'Số nhà 209 Tổ dân phố 12', 'Đăng ký tặng quà thiếu nhi nhân dịp Tết Trung thu', 'Trước 10/08 Âm lịch', 'Ban công tác mặt trận'],
        ['Toàn thể nhân dân', '12 Tổ dân phố trên toàn phường', 'Treo cờ Tổ quốc chào mừng ngày Quốc khánh 2/9', '30/08 đến 03/09/2026', 'Treo cờ trang nghiêm']
      ],
      tongSo: 25,
      rule: { trong: true, trung: false, dupCol: 'A', thutu: true, group: false },
      on: { dau: true, giua: false, cuoi: true },
      sauMoi: '20',
      T: {
        dau: 'Ủy ban nhân dân phường kính gửi bà con nhân dân trong khu phố thông báo sau:',
        mau: 'Hộ gia đình ông bà {ten}, {diachi}, {ghichu}, hạn thực hiện {ngay}.',
        giua: '',
        cuoi: 'Kính mong bà con nhân dân phối hợp thực hiện.'
      }
    }
  ]
};

/* Khuôn chỉ có trong hộp "Tạo mẫu ghép mới". KHÔNG thêm vào bản mặc định ở trên:
   người đang dùng sẽ bỗng thấy ba mẫu lạ mọc trong danh sách của mình. */
const KHUON_THEM_VBG = [
  {
    id: 'quyengop', name: 'Danh sách quyên góp', preset: 'quyengop',
    cols: [
      { letter: 'A', head: 'Họ và tên', use: 'Tên người {ten}', varName: '{ten}', read: 'Tên riêng' },
      { letter: 'B', head: 'Đơn vị', use: 'Địa chỉ {diachi}', varName: '{diachi}', read: 'Tên riêng' },
      { letter: 'C', head: 'Số tiền', use: 'Số tiền {sotien}', varName: '{sotien}', read: 'Số tiền' },
      { letter: 'D', head: 'Ngày góp', use: 'Bỏ qua', varName: '', read: 'Ngày tháng' }
    ],
    rows: [['Nguyễn Văn An', 'Tổ dân phố số 3', '500.000', '01/09/2026'],
           ['Trần Thị Bích', 'Trường Trung học cơ sở Lê Lợi', '1.200.000', '02/09/2026']],
    T: {
      dau: 'Ban tổ chức xin trân trọng cảm ơn các cá nhân và đơn vị đã tham gia quyên góp.',
      mau: '{ten}, {diachi}, ủng hộ {sotien}.',
      giua: 'Xin trân trọng cảm ơn tấm lòng của quý vị.',
      cuoi: 'Ban tổ chức xin chân thành cảm ơn.'
    }
  },
  {
    id: 'ketqua', name: 'Khen thưởng học sinh', preset: 'ketqua',
    cols: [
      { letter: 'A', head: 'Họ và tên', use: 'Tên người {ten}', varName: '{ten}', read: 'Tên riêng' },
      { letter: 'B', head: 'Lớp', use: 'Địa chỉ {diachi}', varName: '{diachi}', read: 'Tên riêng' },
      { letter: 'C', head: 'Điểm trung bình', use: 'Dùng trong câu {diem}', varName: '{diem}', read: 'Thập phân' },
      { letter: 'D', head: 'Danh hiệu', use: 'Ghi chú {ghichu}', varName: '{ghichu}', read: 'Đọc thường' }
    ],
    rows: [['Lê Hoàng Long', '9A', '9,25', 'học sinh xuất sắc'],
           ['Phạm Thị Dung', '9B', '8,5', 'học sinh giỏi']],
    T: {
      dau: 'Nhà trường xin công bố danh sách học sinh được khen thưởng.',
      mau: 'Em {ten}, lớp {diachi}, điểm trung bình {diem}, đạt danh hiệu {ghichu}.',
      giua: '',
      cuoi: 'Xin chúc mừng các em.'
    }
  },
  {
    id: 'thongbao', name: 'Thông báo theo danh sách', preset: 'thongbao',
    cols: [
      { letter: 'A', head: 'Thời gian', use: 'Ngày tháng {ngay}', varName: '{ngay}', read: 'Ngày tháng' },
      { letter: 'B', head: 'Nội dung', use: 'Ghi chú {ghichu}', varName: '{ghichu}', read: 'Đọc thường' },
      { letter: 'C', head: 'Địa điểm', use: 'Địa chỉ {diachi}', varName: '{diachi}', read: 'Tên riêng' }
    ],
    rows: [['05/09/2026', 'khai giảng năm học mới', 'sân trường'],
           ['10/09/2026', 'họp phụ huynh đầu năm', 'hội trường lớn']],
    T: {
      dau: 'Xin thông báo các hoạt động sắp tới.',
      mau: '{ngay}, {ghichu}, tại {diachi}.',
      giua: '',
      cuoi: 'Xin cảm ơn quý vị đã lắng nghe.'
    }
  }
];

let duLieuVBG = JSON.parse(JSON.stringify(MAU_VAN_BAN_GHEP_MAC_DINH));

/* ---------------------------------------------------------- nhớ mẫu ghép

   Trước đây duLieuVBG là MỘT biến toàn cục duy nhất và không nơi nào lưu nó
   xuống đĩa. Hai hậu quả:

   · Đóng chương trình là mất link Sheet, mất khớp cột, mất bốn khối văn bản
     vừa gõ. Mở lại, bấm "Đồng bộ Live" thì nó kéo về GOOGLE_SHEET_MAC_DINH —
     đúng buổi lễ, máy đọc to danh sách người mẫu.
   · Chân dải trái vẫn in tên hồ sơ đang dùng, nhưng đổi hồ sơ thì mẫu ghép y
     nguyên. Chữ nói một đằng, máy làm một nẻo.

   Nay mỗi hồ sơ giữ mẫu ghép RIÊNG (đúng thiết kế VG-15). Lưu theo hồ sơ là
   tập cha của lưu dùng chung, nên sau này không phải viết bộ chuyển đổi ngược.

   KHÔNG lưu `rows`: một bảng tính 2.000 dòng mà nhét vào hoso-v2.json thì tệp
   phình theo, và henLuuHoSo() JSON.stringify nó mỗi lần dat() — máy yếu đứng
   hình. Dữ liệu tải lại được từ nguồn; cấu hình thì không. `sheetOpts` cũng bỏ
   vì đó là danh sách tab lấy về từ Sheet.

   Không lưu rows thì cũng KHÔNG được lưu `daTaiThat` và `tongSo`: mở lại là đèn
   xanh "Đã tải 120 dòng" trong khi thứ đang nằm trong máy là dòng mẫu.       */

const _VBG_BO_KHI_LUU = ['rows', 'sheetOpts', 'daTaiThat', 'tongSo', 'lucTai',
                         'loiTai', 'anBang', 'phienTai', 'dangTai', 'lucThu'];
const _VBG_BO_O_GOC = ['menuMauOpen', 'modalTaoMoi', 'stale', 'doiTen'];

let vbgTheoHoSo = {};

const _vbgBanSao = (x) => JSON.parse(JSON.stringify(x));

function vbgCanLuu(d) {
  if (!d || !Array.isArray(d.maus)) return null;
  const goc = {};
  Object.keys(d).forEach((k) => {
    if (k !== 'maus' && !_VBG_BO_O_GOC.includes(k)) goc[k] = d[k];
  });
  goc.maus = d.maus.map((m) => {
    const r = {};
    Object.keys(m).forEach((k) => { if (!_VBG_BO_KHI_LUU.includes(k)) r[k] = m[k]; });
    return r;
  });
  /* Nhớ mẫu đang mở theo ID: bản sau thêm hay bỏ một khuôn có sẵn thì chỉ số
     lệch đi một nấc, mở lên lại là mẫu khác. */
  const dangMo = d.maus[d.mauHienTai];
  if (dangMo) goc.mauDangMo = dangMo.id;
  return goc;
}

/* Khuôn theo mã, tìm trong cả bản mặc định lẫn khuôn chỉ dùng để tạo mới. */
function vbgKhuon(ma) {
  return MAU_VAN_BAN_GHEP_MAC_DINH.maus.find((m) => m.preset === ma)
      || KHUON_THEM_VBG.find((m) => m.preset === ma) || null;
}

/* Dòng mẫu chỉ vẽ được khi cột còn đúng là cột của khuôn. Cột đã là của bảng
   tính người dùng mà vẽ dòng mẫu vào thì tên người rơi sang ô số tiền. */
function _vbgDongMau(m) {
  const k = vbgKhuon(m.preset);
  const dau = (ds) => (ds || []).map((c) => `${c.letter}:${c.head}`).join('|');
  return k && dau(k.cols) === dau(m.cols) ? _vbgBanSao(k.rows) : [];
}

/* Bù những chỗ thiếu, để màn hình không vỡ vì một bản lưu cũ hay cụt. */
function _vbgBu(m) {
  m.T = { dau: '', mau: '', giua: '', cuoi: '', ...(m.T || {}) };
  m.on = { dau: true, giua: true, cuoi: true, ...(m.on || {}) };
  m.rule = { trong: true, trung: false, dupCol: 'A', thutu: true, group: false, ...(m.rule || {}) };
  m.cols = Array.isArray(m.cols) ? m.cols : [];
  m.rows = Array.isArray(m.rows) ? m.rows : [];
  m.sauMoi = m.sauMoi || '20';
  m.srcType = m.srcType === 2 ? 2 : 0;
  m.srcVal = m.srcVal == null ? '' : m.srcVal;
  if (!m.name) m.name = 'Mẫu ghép';
  return m;
}

function vbgTuDaLuu(daLuu) {
  const moi = _vbgBanSao(MAU_VAN_BAN_GHEP_MAC_DINH);
  if (!daLuu || !Array.isArray(daLuu.maus)) return moi;
  Object.keys(daLuu).forEach((k) => {
    if (k !== 'maus' && !_VBG_BO_O_GOC.includes(k)) moi[k] = daLuu[k];
  });
  /* Ghép theo ID chứ không theo thứ tự: bản sau có thể thêm khuôn mẫu mới,
     lấy theo chỉ số là gán nhầm cấu hình của khuôn này sang khuôn kia. Khuôn
     nào đã lưu thì dùng bản lưu và mượn lại rows/sheetOpts của bản mặc định
     để màn hình có cái mà vẽ trước khi tải lại. */
  moi.maus = moi.maus.map((mm) => {
    const cu = daLuu.maus.find((x) => x && x.id === mm.id);
    if (!cu) return mm;
    const gop = { ...mm, ...cu };
    _VBG_BO_KHI_LUU.forEach((k) => { if (k in mm) gop[k] = mm[k]; else delete gop[k]; });
    gop.rows = _vbgDongMau(gop);
    gop.tongSo = gop.rows.length;
    return _vbgBu(gop);
  });
  // Khuôn người dùng tự tạo (không có trong bản mặc định) thì giữ nguyên.
  daLuu.maus.forEach((cu) => {
    if (cu && cu.id && !moi.maus.some((x) => x.id === cu.id)) {
      const m = { ...cu };
      _VBG_BO_KHI_LUU.forEach((k) => { delete m[k]; });
      moi.maus.push(_vbgBu({ ...m, rows: _vbgDongMau(m), sheetOpts: [] }));
    }
  });
  /* Mẫu có sẵn mà người dùng đã xoá thì đừng cho mọc lại. Riêng khi danh sách
     xoá lỡ phủ hết thì bỏ qua nó: màn hình luôn cần ít nhất một mẫu. */
  const xoa = Array.isArray(daLuu.daXoa) ? daLuu.daXoa : [];
  const con = moi.maus.filter((m) => !xoa.includes(m.id));
  if (con.length) moi.maus = con;
  const theoMa = moi.maus.findIndex((m) => m.id === daLuu.mauDangMo);
  if (theoMa >= 0) moi.mauHienTai = theoMa;
  if (!(moi.mauHienTai >= 0 && moi.mauHienTai < moi.maus.length)) moi.mauHienTai = 0;
  return moi;
}

/* Cất mẫu ghép của hồ sơ đang mở trước khi chuyển sang hồ sơ khác. */
function vbgGhiNho(iHoSo) {
  if (iHoSo == null) return;
  vbgTheoHoSo[iHoSo] = duLieuVBG;
}

/* Lấy mẫu ghép của hồ sơ vừa chuyển sang. Hồ sơ chưa có thì cho bản mặc định. */
function vbgDoiSang(iHoSo) {
  if (iHoSo == null) return;
  duLieuVBG = vbgTheoHoSo[iHoSo] || _vbgBanSao(MAU_VAN_BAN_GHEP_MAC_DINH);
  vbgTheoHoSo[iHoSo] = duLieuVBG;
}

/* Hồ sơ bị xoá thì các hồ sơ phía sau tụt một số. Không dồn theo là mẫu ghép
   của hồ sơ này hiện sang hồ sơ khác. `iMoi` là hồ sơ được mở sau khi xoá. */
function vbgXoaHoSo(iXoa, iDangMo, iMoi) {
  vbgTheoHoSo[iDangMo] = duLieuVBG;
  const moi = {};
  Object.keys(vbgTheoHoSo).forEach((k) => {
    const i = +k;
    if (i !== iXoa) moi[i > iXoa ? i - 1 : i] = vbgTheoHoSo[k];
  });
  vbgTheoHoSo = moi;
  vbgDoiSang(iMoi);
}

/* Cửa sổ nhỏ để bài kiểm nhìn được duLieuVBG đang trỏ vào đâu. Mã chạy thật
   không dùng hàm này — nó tồn tại chỉ để kiểm chứng việc TRÁO cấu hình khi
   đổi hồ sơ có thật sự đổi được biến dùng chung hay không. */
function vbgHienTai() {
  return duLieuVBG;
}

/* Gọi lúc lưu hồ sơ: trả về mẫu ghép đã bỏ rows, của đúng một hồ sơ. */
function vbgDeLuu(iHoSo, iDangMo) {
  const d = (iHoSo === iDangMo) ? duLieuVBG : vbgTheoHoSo[iHoSo];
  return vbgCanLuu(d);
}

/* Gọi lúc khởi động: dựng lại kho từ danh sách hồ sơ đã lưu. */
function vbgNapTuHoSo(dsHoSo, iDangMo) {
  vbgTheoHoSo = {};
  (dsHoSo || []).forEach((h, i) => {
    if (h && h.vanBanGhep) vbgTheoHoSo[i] = vbgTuDaLuu(h.vanBanGhep);
  });
  if (vbgTheoHoSo[iDangMo]) duLieuVBG = vbgTheoHoSo[iDangMo];
}

/* --------------------------------------------------------- thư viện mẫu ghép */

function vbgMauDangMo() {
  return duLieuVBG.maus[duLieuVBG.mauHienTai] || duLieuVBG.maus[0];
}

/* "Thu học phí", đã có rồi thì "Thu học phí (2)", "(3)"… Trùng tên là trùng luôn
   tệp "(Ghép).txt", mở mẫu này đè mất bài của mẫu kia. */
function vbgTenKhongTrung(ten, boQua) {
  const co = (t) => duLieuVBG.maus.some((m, i) => i !== boQua && m.name === t);
  if (!co(ten)) return ten;
  const goc = ten.replace(/ \(\d+\)$/, '');
  let k = 2;
  while (co(`${goc} (${k})`)) k++;
  return `${goc} (${k})`;
}

function vbgTaoMau(maKhuon) {
  const k = vbgKhuon(maKhuon);
  if (!k) return null;
  const m = _vbgBu(_vbgBanSao(k));
  let so = duLieuVBG.maus.length + 1;
  while (duLieuVBG.maus.some((x) => x.id === `rieng-${so}`)) so++;
  m.id = `rieng-${so}`;
  m.name = vbgTenKhongTrung(k.name);
  /* Nguồn để TRỐNG: mượn luôn link bảng mẫu thì người dùng bấm nghe là máy đọc
     danh sách mẫu như thể đó là danh sách của họ. */
  m.srcType = 0;
  m.srcVal = '';
  m.srcVals = { 0: '', 2: '' };
  m.sheet = '';
  m.sheetOpts = [];
  m.headRow = m.headRow || 'Dòng 1';
  m.autoSync = true;
  m.tongSo = m.rows.length;
  duLieuVBG.maus.push(m);
  duLieuVBG.mauHienTai = duLieuVBG.maus.length - 1;
  duLieuVBG.nav = 0;
  return m;
}

function vbgDoiTenMau(i, ten) {
  const m = duLieuVBG.maus[i];
  const sach = String(ten || '').replace(/[\\/:*?"<>|]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 80);
  if (!m || !sach || sach === m.name) return false;
  m.name = vbgTenKhongTrung(sach, i);
  return true;
}

function vbgXoaMau(i) {
  const m = duLieuVBG.maus[i];
  if (!m || duLieuVBG.maus.length <= 1) return false;
  duLieuVBG.maus.splice(i, 1);
  if (MAU_VAN_BAN_GHEP_MAC_DINH.maus.some((x) => x.id === m.id)) {
    duLieuVBG.daXoa = [...(duLieuVBG.daXoa || []), m.id];
  }
  if (duLieuVBG.mauHienTai > i || duLieuVBG.mauHienTai >= duLieuVBG.maus.length) {
    duLieuVBG.mauHienTai = Math.max(0, duLieuVBG.mauHienTai - 1);
  }
  return true;
}

/* Mẫu nào sinh ra tệp ghép đang mở. Đổi tên mẫu xong thì tên tệp cũ không còn
   khớp tên mẫu nữa, nên mẫu tự nhớ tên tệp nó đã mở. */
function vbgMauCuaTep(tenTep) {
  return duLieuVBG.maus.find((m) => m.tenTep === tenTep)
      || duLieuVBG.maus.find((m) => `${m.name} (Ghép).txt` === tenTep) || null;
}

/* -------------------------------------------------------- nhận dữ liệu tải về */

function vbgTenBien(tieuDe) {
  const s = String(tieuDe || '').toLowerCase().normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/[^a-z0-9]/g, '');
  return `{${s || 'cot'}}`;
}

/* Ghép cột vừa tải về với cột người dùng đã chỉnh. Bản trước gán thẳng
   `cur.cols = kq.cols` nên cứ năm phút một lần, mọi lựa chọn "Dùng làm" và
   "Cách đọc" người dùng đã đặt bị xoá sạch về phần máy tự đoán. */
function vbgTronCot(cu, moi) {
  const con = (cu || []).slice();
  const lay = (dk) => {
    const i = con.findIndex(dk);
    return i >= 0 ? con.splice(i, 1)[0] : null;
  };
  const khop = moi.map((c) => lay((x) => x.head === c.head && x.letter === c.letter));
  moi.forEach((c, i) => { if (!khop[i]) khop[i] = lay((x) => x.head === c.head); });
  const dung = new Set(khop.filter((x) => x && x.varName).map((x) => x.varName));
  return moi.map((c, i) => {
    const x = khop[i];
    if (x) return { ...c, use: x.use, varName: x.varName, read: x.read };
    const r = { ...c };
    if (r.varName) {
      const goc = dung.has(r.varName) ? vbgTenBien(r.head) : r.varName;
      let ten = goc, k = 2;
      while (dung.has(ten)) ten = `${goc.slice(0, -1)}${k++}}`;
      if (ten !== r.varName) { r.varName = ten; r.use = `Dùng trong câu ${ten}`; }
      dung.add(ten);
    }
    return r;
  });
}

function vbgNhanDuLieu(cur, kq) {
  const cu = cur.cols || [];
  cur.cols = vbgTronCot(cu, kq.cols || []);
  // Chèn thêm một cột vào bảng tính là chữ cái của mọi cột phía sau đổi theo.
  ['dupCol', 'nhomCol', 'ngayCol'].forEach((k) => {
    const c = cur.rule && cur.rule[k] && cu.find((x) => x.letter === cur.rule[k]);
    if (!c) return;
    const m = cur.cols.find((x) => x.head === c.head && x.letter === c.letter)
           || cur.cols.find((x) => x.head === c.head);
    if (m) cur.rule[k] = m.letter;
  });
  cur.rows = kq.rows || [];
  cur.tongSo = cur.rows.length;
  cur.daTaiThat = true;   /* hết là dữ liệu mẫu — chấm trạng thái dựa vào cờ này */
  cur.lucTai = Date.now();
  cur.loiTai = '';
  cur.anBang = false;
  if (kq.currentSheet) cur.sheet = kq.currentSheet;
  if (kq.sheets && kq.sheets.length) cur.sheetOpts = kq.sheets;
  cur.isSingleSheet = !!kq.isSingleSheet;
  if (kq.headRow) cur.headRow = kq.headRow;
  if (kq.nguon) {
    cur.srcVal = kq.nguon;
    if (!cur.srcVals) cur.srcVals = { 0: '', 2: '' };
    cur.srcVals[cur.srcType] = kq.nguon;
  }
}

/* Đổi sang nguồn khác thì dòng của nguồn cũ phải đi theo. Giữ lại mà lần tải mới
   hỏng thì máy đọc danh sách của bảng tính kia dưới tên bảng tính này. */
function vbgBoDuLieu(cur) {
  cur.rows = [];
  cur.tongSo = 0;
  cur.daTaiThat = false;
  cur.lucTai = 0;
  cur.phienTai = 0;      // kết quả đang trên đường về là của nguồn cũ, bỏ
  cur.dangTai = false;
  cur.loiTai = '';
  cur.anBang = false;
}

/* -------------------------------------------------- «Cách đọc» của từng ô

   Python đổi ô thành lời (src/app/cach_doc.py), màn hình giữ kết quả ở đây để
   khung xem trước vẽ lại từng phím gõ mà không phải hỏi lại. Chưa có kết quả
   thì trả nguyên văn. */
const _vbgKhoDoc = new Map();
const _vbgKhoa = (cach, gt) => `${cach} ${gt}`;

function vbgDocO(cach, gt) {
  const k = _vbgKhoDoc.get(_vbgKhoa(cach || 'Đọc thường', gt));
  return k ? k.noi : gt;
}

function vbgSoTien(gt) {
  const k = _vbgKhoDoc.get(_vbgKhoa('Số tiền', gt));
  if (k) return k.so;
  const s = String(gt).trim();
  return /^(\d+|\d{1,3}([.,]\d{3})+)$/.test(s) ? parseInt(s.replace(/\D/g, ''), 10) : null;
}

function vbgNgay(gt) {
  const k = _vbgKhoDoc.get(_vbgKhoa('Ngày tháng', gt));
  if (k) return k.ngay;
  const m = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})/.exec(String(gt).trim());
  return m ? `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}` : '';
}

/* Hỏi Python lời đọc của mọi ô sắp dùng. `goi(ds)` trả mảng kết quả cùng thứ tự. */
async function vbgNapLoiDoc(cur, dsDong, goi) {
  const can = new Map(), dangDung = new Set();
  const them = (cach, gt) => {
    const k = _vbgKhoa(cach, gt);
    if (gt === '') return;
    dangDung.add(k);
    const co = _vbgKhoDoc.get(k);
    if (!co) can.set(k, [cach, gt]);
    else { _vbgKhoDoc.delete(k); _vbgKhoDoc.set(k, co); }   // vừa dùng: dời xuống cuối
  };
  const quy = cur.rule || {};
  (cur.cols || []).forEach((c, i) => {
    if (!c.varName && c.letter !== quy.nhomCol && c.letter !== quy.ngayCol) return;
    const cach = c.read || 'Đọc thường';
    (dsDong || []).forEach((r) => {
      const gt = _vbgO(cur, r, c, i);
      them(cach, gt);
      if (c.letter === quy.ngayCol) them('Ngày tháng', gt);
    });
  });
  const ds = [...can.entries()];
  for (let i = 0; i < ds.length; i += 2000) {
    const khuc = ds.slice(i, i + 2000);
    const ra = await goi(khuc.map((x) => x[1]));
    if (!Array.isArray(ra) || ra.length !== khuc.length) return false;
    khuc.forEach((x, j) => _vbgKhoDoc.set(x[0], ra[j]));
  }
  /* Chặn kho phình khi chương trình mở suốt nhiều ngày: chỉ bỏ ô lâu không dùng
     ở đầu kho. Xoá sạch cả kho là mất luôn lời đọc của chính bảng đang mở. */
  let thua = _vbgKhoDoc.size - Math.max(60000, dangDung.size);
  for (const k of _vbgKhoDoc.keys()) {
    if (thua <= 0) break;
    if (!dangDung.has(k)) { _vbgKhoDoc.delete(k); thua -= 1; }
  }
  return true;
}

function _vbgO(cur, r, c, i) {
  const v = r && (r[c.letter] != null ? r[c.letter] : (Array.isArray(r) ? r[i] : ''));
  return String(v == null ? '' : v).trim();
}

/* ------------------------------------------------------------- dựng bản ghép */

/* MỘT quy tắc chia đoạn cho cả bộ đếm, khung xem trước lẫn bài đọc: mỗi dòng có
   chữ là một đoạn. Trước đây bộ đếm đòi hai lần xuống dòng còn bài đọc chỉ một,
   nên ô soạn ghi "1 đoạn" mà máy đọc ra bốn. */
function vbgTachDoan(chu) {
  return String(chu || '').split(/\n+/).map((s) => s.trim()).filter(Boolean);
}

function vbgDemGiua(cur, soDong) {
  const moi = parseInt(cur.sauMoi || '20', 10) || 20;
  return moi > 0 && soDong > 0 ? Math.floor((soDong - 1) / moi) : 0;
}

function _vbgCotNhom(cur) {
  const quy = cur.rule || {};
  return quy.group && quy.nhomCol ? (cur.cols || []).find((c) => c.letter === quy.nhomCol) : null;
}

/* Dòng đã lọc, xếp theo nhóm. Nhóm nào gặp trước đọc trước; dòng bỏ trống ô
   nhóm thì đọc đầu tiên, không kèm tên nhóm nào. */
function vbgChiaNhom(cur, dsDong) {
  const cot = _vbgCotNhom(cur);
  if (!cot) return [{ ten: '', dong: dsDong }];
  const i = cur.cols.indexOf(cot);
  const kho = new Map([['', { ten: '', dong: [] }]]);
  dsDong.forEach((r) => {
    const gt = _vbgO(cur, r, cot, i);
    const k = gt.toLowerCase();
    if (!kho.has(k)) kho.set(k, { ten: gt, dong: [] });
    kho.get(k).dong.push(r);
  });
  return [...kho.values()].filter((n) => n.dong.length);
}

function vbgTenNhom(cur, gt) {
  const cot = _vbgCotNhom(cur);
  const doc = vbgDocO(cot.read, gt);
  // Ô ghi sẵn "Tổ 5" dưới cột "Tổ" thì đừng thành "Tổ Tổ 5".
  return doc.toLowerCase().startsWith(cot.head.toLowerCase()) ? `${doc}.` : `${cot.head} ${doc}.`;
}

/* Phần danh sách: [{ chu, loai: 'dong' | 'giua' | 'nhom' }]. */
function vbgDoanDanhSach(cur, dsDong) {
  const moi = parseInt(cur.sauMoi || '20', 10) || 20;
  const giua = cur.on && cur.on.giua ? vbgTachDoan(cur.T && cur.T.giua) : [];
  const ghep = typeof ghepMotCauVBG === 'function' ? ghepMotCauVBG
    : (c, r) => formatRowSentence(c.T.mau, r, c.cols);
  const ra = [];
  let so = 0;
  vbgChiaNhom(cur, dsDong).forEach((n) => {
    if (n.ten && cur.rule.tenNhom !== false) ra.push({ chu: vbgTenNhom(cur, n.ten), loai: 'nhom' });
    n.dong.forEach((r) => {
      so += 1;
      ra.push({ chu: `${so}. ${ghep(cur, r)}`, loai: 'dong' });
      if (giua.length && moi > 0 && so % moi === 0 && so < dsDong.length) {
        giua.forEach((chu) => ra.push({ chu, loai: 'giua' }));
      }
    });
  });
  return ra;
}

/* Cả bản ghép. Nút "Mở bản ghép để nghe", nút "Đồng bộ Live", khung xem trước và
   con số ở thanh dưới đều lấy từ ĐÂY — hai nơi ghép riêng thì sớm muộn lệch. */
function vbgDungBanGhep(cur) {
  const dem = {};
  const ds = typeof locDongTheoQuyTacVBG === 'function'
    ? locDongTheoQuyTacVBG(cur, dem) : (cur.rows || []);
  const khoi = (k) => (cur.on && cur.on[k] ? vbgTachDoan(cur.T && cur.T[k]) : [])
    .map((chu) => ({ chu, loai: k }));
  const than = vbgDoanDanhSach(cur, ds);
  return { doan: [...khoi('dau'), ...than, ...khoi('cuoi')], ds, dem };
}

/* Dạng mà vùng đọc của màn chính nhận. `dong: true` đánh dấu đoạn sinh ra từ
   bảng tính (kể cả câu xen giữa và tên nhóm); lời đầu, lời cuối thì không. */
function vbgThanhTaiLieu(ban) {
  return {
    doan: ban.doan.map((d) => (d.loai === 'dau' || d.loai === 'cuoi'
      ? { chu: d.chu, goc: d.chu } : { chu: d.chu, goc: d.chu, dong: true })),
    doc: ban.doan.map((d) => d.chu).join('\n\n')
  };
}

/* "32 đoạn · khoảng 5 phút". Số giây tính bằng đúng công thức của màn chính. */
function vbgTongKet(ban) {
  const n = ban.doan.length;
  if (!n) return 'Chưa có đoạn nào';
  const giay = typeof soGiay === 'function' ? soGiay(ban.doan)
    : ban.doan.reduce((t, d) => t + d.chu.length, 0) / 14;
  return `${n} đoạn · ${giay < 60 ? 'chưa tới 1 phút' : `khoảng ${Math.round(giay / 60)} phút`}`;
}

/* ------------------------------------------------------------ chỗ cần xem lại */

/* [{ nav, chu }] — thứ khiến bản ghép đọc ra sai hoặc thiếu. Chỉ nêu điều người
   dùng sửa được, kèm mục để mở tới. */
function vbgVanDe(cur, ban) {
  const ra = [];
  const bao = (nav, chu) => ra.push({ nav, chu });
  const quy = cur.rule || {};
  const mau = (cur.T && cur.T.mau) || '';
  if (!cur.srcVal) bao(0, 'Chưa chọn nguồn dữ liệu. Hãy dán đường link hoặc chọn tệp.');
  else if (cur.srcType !== 2 && !/\/spreadsheets\/d\//.test(cur.srcVal)) {
    bao(0, 'Đường link chưa đúng dạng Google Sheet.');
  }
  const theoBien = {};
  (cur.cols || []).forEach((c) => {
    if (!c.varName) return;
    if (theoBien[c.varName]) {
      bao(1, `Cột ${theoBien[c.varName]} và cột ${c.letter} cùng dùng ${c.varName}. Máy chỉ đọc cột ${theoBien[c.varName]}.`);
    } else theoBien[c.varName] = c.letter;
  });
  if (!mau.trim()) bao(4, 'Mẫu câu đang trống nên mỗi dòng không có gì để đọc.');
  else {
    const bien = mau.match(/\{[a-z0-9]+\}/gi) || [];
    [...new Set(bien)].filter((b) => !theoBien[b]).forEach((b) => {
      bao(1, `Mẫu câu có ${b} nhưng chưa cột nào được gán vào đó.`);
    });
    if (!bien.length) bao(4, 'Mẫu câu chưa chèn cột nào nên dòng nào cũng đọc giống nhau.');
  }
  if (quy.group && !_vbgCotNhom(cur)) bao(2, 'Đang bật nhóm theo cột nhưng chưa chọn cột để nhóm.');
  if ((quy.tuNgay || quy.denNgay) && !(cur.cols || []).some((c) => c.letter === quy.ngayCol)) {
    bao(2, 'Đã đặt khoảng ngày nhưng chưa chọn cột ngày để lọc.');
  }
  if (quy.tuNgay && quy.denNgay && quy.tuNgay > quy.denNgay) bao(2, '“Từ ngày” đang sau “Đến ngày”.');
  else if (cur.daTaiThat && cur.rows.length && ban && !ban.ds.length) {
    bao(2, 'Lọc xong không còn dòng nào để đọc.');
  }
  if (cur.daTaiThat && !cur.rows.length) bao(0, 'Bảng tính không có dòng dữ liệu nào.');
  [['dau', 3], ['giua', 5], ['cuoi', 6]].forEach(([k, nav]) => {
    if (cur.on[k] && !(cur.T[k] || '').trim()) bao(nav, 'Phần này đang bật nhưng chưa có chữ nào.');
  });
  return ra;
}

const VBG_TEN_MUC = ['Nguồn dữ liệu', 'Khớp cột', 'Lọc & nhóm', 'Đầu danh sách',
                     'Mẫu câu mỗi dòng', 'Câu xen giữa', 'Cuối danh sách'];

function vbgGioTai(luc, bayGio) {
  if (!luc) return '';
  const d = new Date(luc), n = new Date(bayGio || Date.now());
  const hai = (x) => String(x).padStart(2, '0');
  const gio = `${hai(d.getHours())}:${hai(d.getMinutes())}`;
  return d.toDateString() === n.toDateString() ? gio
    : `${gio} ngày ${hai(d.getDate())}/${hai(d.getMonth() + 1)}`;
}

/* Hai băng ở đầu thân giữa: không lấy được dữ liệu mới, và chỗ cần xem lại. */
function veBangVBG(cur, vanDe) {
  let ra = '';
  if (cur.loiTai && !cur.anBang) {
    ra += `<div class="vanbanghep__bang" role="status">
      <div class="vanbanghep__bang-chu"><strong>${cur.daTaiThat
        ? `Không lấy được dữ liệu mới. Đang dùng bản lấy lúc ${vbgGioTai(cur.lucTai)}.`
        : 'Chưa lấy được dữ liệu. Thứ đang hiện chưa phải danh sách của bạn.'}</strong>
        <div>${esc(cur.loiTai)}</div></div>
      ${cur.daTaiThat ? '<button class="nut nut--vien" data-vbg="dung_ban_cu">Vẫn dùng bản cũ</button>' : ''}
      <button class="nut nut--vien" data-vbg="lay_moi">Thử lấy lại</button>
    </div>`;
  }
  if (vanDe.length) {
    const v = vanDe[0];
    ra += `<div class="vanbanghep__bang" role="status">
      <div class="vanbanghep__bang-chu">${esc(v.chu)}${vanDe.length > 1
        ? ` <span>Còn ${vanDe.length - 1} chỗ nữa cần xem lại.</span>` : ''}</div>
      ${v.nav !== duLieuVBG.nav
        ? `<button class="nut nut--vien" data-vbgnav="${v.nav}">Mở ${esc(VBG_TEN_MUC[v.nav])}</button>` : ''}
    </div>`;
  }
  return ra;
}

/* ------------------------------------------------------------------ vẽ màn */

function _vbgPhuMuc(cur) {
  const quy = cur.rule;
  const bien = cur.cols.filter((c) => c.varName).length;
  const loc = [quy.trong && 'bỏ dòng trống', quy.trung && 'gộp trùng',
               quy.group && quy.nhomCol && 'nhóm', (quy.tuNgay || quy.denNgay) && 'theo ngày']
    .filter(Boolean).join(' · ');
  return [cur.srcType === 0 ? 'Google Sheet' : 'Tệp máy', `${bien} cột đang dùng`,
          loc || 'Không lọc', cur.on.dau ? 'Đang đọc' : 'Đang bỏ qua',
          `Luôn đọc · ${bien} biến`,
          cur.on.giua ? `Sau mỗi ${cur.sauMoi} dòng` : 'Đang bỏ qua',
          cur.on.cuoi ? 'Đang đọc' : 'Đang bỏ qua'];
}

function _vbgTrangThai(cur) {
  /* Chấm này trước đây LUÔN xanh và chữ LUÔN là "Đã đồng bộ", kể cả khi
     chưa tải gì và bảng còn nguyên 25 dòng dữ liệu mẫu, hoặc khi người
     dùng đã tắt tự đồng bộ. Nhìn chấm xanh, người dùng tưởng đây là
     danh sách thật rồi bấm "Mở bản ghép để nghe" — máy đọc to tên người
     mẫu kèm số tiền. */
  const n = cur.rows.length;
  if (cur.dangTai) return ['canhbao', 'Đang lấy dữ liệu…'];
  if (!cur.daTaiThat) {
    return ['canhbao', n ? `Dữ liệu mẫu · ${n} dòng · chưa phải danh sách của bạn`
                         : 'Chưa có dữ liệu'];
  }
  const luc = `lấy lúc ${vbgGioTai(cur.lucTai)}`;
  if (cur.loiTai) return ['canhbao', `Dữ liệu cũ · ${n} dòng · ${luc}`];
  return [cur.autoSync ? '' : 'tat',
          `Đã tải · ${n} dòng · ${luc} · ${cur.autoSync ? 'tự lấy lại sau mỗi 5 phút' : 'không tự lấy lại'}`];
}

function veManVanBanGhep(S, duLieu) {
  const cur = _vbgBu(vbgMauDangMo());
  const nav = duLieuVBG.nav || 0;
  const ban = vbgDungBanGhep(cur);
  const vanDe = vbgVanDe(cur, ban);
  const phu = _vbgPhuMuc(cur);
  const KHOA = [null, null, null, 'dau', null, 'giua', 'cuoi'];
  const khoa = KHOA[nav];
  const tt = _vbgTrangThai(cur);

  return `<div class="vanbanghep">
    <!-- KHUNG 3 CỘT THÂN CHÍNH -->
    <div class="vanbanghep__than-chinh">
      <!-- CỘT TRÁI (240px) -->
      <div class="vanbanghep__trai">
        <div class="vanbanghep__chonmau">
          <button class="vanbanghep__nutquaylai" data-vbg="quay_ve_chinh" title="Quay lại màn hình chính" aria-label="Quay lại màn hình chính">
            ${svgIcon('chevron_left', 14)}
          </button>
          <button class="vanbanghep__nutmau" data-vbg="menu_mau" aria-expanded="${!!duLieuVBG.menuMauOpen}" title="Chọn, tạo, đổi tên hoặc xóa mẫu ghép">
            <span style="flex:1;text-align:left;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(cur.name)}</span>
            ${svgIcon('chevron_down', 12)}
          </button>
          ${duLieuVBG.menuMauOpen ? veMenuMauVBG() : ''}
        </div>

        <div class="vanbanghep__nav">
          ${VBG_TEN_MUC.map((label, i) => {
            const sel = nav === i;
            const off = KHOA[i] && !cur.on[KHOA[i]];
            const vd = vanDe.find((v) => v.nav === i);
            return `<button class="vanbanghep__nav-muc${sel ? ' chon' : ''}" data-vbgnav="${i}"
                title="${esc(vd ? `Cần xem lại: ${vd.chu}` : layGoiYNav(i))}"${sel ? ' aria-current="true"' : ''}>
              <span class="vanbanghep__nav-vach"></span>
              <span class="vanbanghep__dot${vd ? ' canhbao' : off ? ' tat' : ''}"></span>
              <span style="flex:1;min-width:0">
                <span class="vanbanghep__nav-ten">${esc(label)}</span>
                <span class="vanbanghep__nav-phu">${vd ? 'Cần xem lại' : esc(phu[i])}</span>
              </span>
            </button>`;
          }).join('')}
        </div>

        <div class="vanbanghep__chan-trai">
          <div>Mẫu này thuộc hồ sơ <strong style="color:var(--txt2);font-weight:600">${esc(hoSoDangDung(S).ten)}</strong>. Các hồ sơ khác không bị ảnh hưởng.</div>
          <button class="vanbanghep__nut-reset" data-vbg="tra_ve_dau" title="Bỏ mọi thay đổi bạn đã nhập, trả các mẫu về nội dung ban đầu">
            ${svgIcon('refresh', 12)} Trả mẫu về ban đầu
          </button>
        </div>
      </div>

      <!-- CỘT GIỮA (Trình biên tập mục) -->
      <div class="vanbanghep__giua">
        <div class="vanbanghep__dau">
          <span style="font-size:16px;font-weight:600;color:var(--txt);white-space:nowrap">${esc(VBG_TEN_MUC[nav])}</span>
          <span style="font-size:14px;color:var(--txt2);flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(layGoiYNav(nav))}</span>
          ${khoa ? `
            <button class="soat__chip${cur.on[khoa] ? ' mo' : ''}" style="margin-left:auto;flex:none"
                    role="switch" aria-checked="${!!cur.on[khoa]}" data-vbgcongtac="${khoa}">
              ${cur.on[khoa] ? '✓ Đang đọc phần này' : '× Đang bỏ qua phần này'}
            </button>
          ` : ''}
        </div>

        <div class="vanbanghep__than">
          <div id="vbgBang">${veBangVBG(cur, vanDe)}</div>
          ${veNoiDungNav(nav, cur, ban)}
        </div>
      </div>

      <!-- CỘT PHẢI (Bản ghép hoàn chỉnh) -->
      <div class="vanbanghep__phai">
        ${vePreviewGhep(cur, ban)}
      </div>
    </div>

    <!-- THANH DƯỚI CÙNG -->
    <div class="vanbanghep__duoi">
      <span class="vanbanghep__dot ${tt[0]}"></span>
      <span class="vanbanghep__duoi-chu">${esc(tt[1])}</span>
      <button class="nut nut--vien" data-vbg="lay_moi" ${cur.dangTai ? 'disabled' : ''} title="Tải lại danh sách từ bảng tính">
        ${svgIcon('refresh', 14)} ${cur.dangTai ? 'Đang lấy…' : 'Lấy dữ liệu mới'}
      </button>
      <span id="vbgTongKet" class="vanbanghep__duoi-tong">${esc(vbgTongKet(ban))}</span>
      <button class="nut nut--acc" data-vbg="apdung" style="font-weight:600">
        ${svgIcon('check', 13)} Mở bản ghép để nghe
      </button>
    </div>

    <!-- MODAL TẠO MẪU GHÉP MỚI -->
    ${duLieuVBG.modalTaoMoi ? veModalTaoMoi() : ''}
  </div>`;
}

function veMenuMauVBG() {
  const nhieu = duLieuVBG.maus.length > 1;
  return `<div class="vanbanghep__che" data-vbg="dong_menu"></div>
  <div class="vanbanghep__menumau">
    <div class="vanbanghep__menu-dau">Mẫu ghép trong hồ sơ này</div>
    <div class="vanbanghep__menu-ds">
    ${duLieuVBG.maus.map((m, idx) => (duLieuVBG.doiTen === idx ? `
      <label class="vanbanghep__doiten"><span>Tên mới của mẫu</span>
        <input id="vbgTenMau" value="${esc(m.name)}" maxlength="80" autocomplete="off">
        <span>Enter để giữ tên mới, Esc để thôi.</span></label>` : `
      <button class="vanbanghep__nav-muc${idx === duLieuVBG.mauHienTai ? ' chon' : ''}" data-vbgpreset="${idx}">
        <span style="flex:1;min-width:0">
          <span class="vanbanghep__nav-ten">${esc(m.name)}</span>
          <span class="vanbanghep__nav-phu">${m.daTaiThat ? `${m.rows.length} dòng` : 'chưa tải dữ liệu'} · ${
            m.srcType === 2 ? 'tệp máy' : 'Google Sheet'}</span>
        </span>
        ${idx === duLieuVBG.mauHienTai ? svgIcon('check', 13) : ''}
      </button>`)).join('')}
    </div>
    <div class="vanbanghep__menu-ke"></div>
    <button class="vanbanghep__nav-muc" data-vbg="doi_ten_mau"><span class="vanbanghep__nav-ten">Đổi tên mẫu này…</span></button>
    ${nhieu ? `<button class="vanbanghep__nav-muc" data-vbg="xoa_mau"><span class="vanbanghep__nav-ten">Xóa mẫu này…</span></button>` : ''}
    <button class="vanbanghep__nav-muc" data-vbg="mo_tao_moi" style="color:var(--acc)">
      ${svgIcon('plus', 12)} <span class="vanbanghep__nav-ten" style="color:var(--acc)">Tạo mẫu ghép mới…</span>
    </button>
  </div>`;
}

function layGoiYNav(nav) {
  switch (nav) {
    case 0: return 'Nơi lấy danh sách và lúc nào lấy lại';
    case 1: return 'Gán các cột trong bảng tính vào các biến để đọc';
    case 2: return 'Điều kiện lọc dòng và thứ tự đọc danh sách';
    case 3: return 'Lời mở đầu cố định trước khi đọc danh sách';
    case 4: return 'Mẫu câu áp dụng cho từng dòng trong bảng tính';
    case 5: return 'Câu đọc nhắc lại sau mỗi N dòng danh sách';
    case 6: return 'Lời cảm ơn và kết thúc sau khi đọc hết danh sách';
    default: return '';
  }
}

function _vbgCongTac(thuocTinh, bat, ten, moTa, nhan) {
  return `<button class="vanbanghep__the" role="switch" aria-checked="${!!bat}" ${thuocTinh}>
    <span style="flex:1;min-width:0">
      <span class="vanbanghep__the-ten">${esc(ten)}</span>
      <span class="vanbanghep__the-phu">${esc(moTa)}</span>
    </span>
    <span class="vanbanghep__the-nhan">${esc(nhan)}</span>
    <span class="vanbanghep__gat${bat ? ' bat' : ''}"><span></span></span>
  </button>`;
}

function _vbgChon(thuocTinh, muc, dangChon, nhan) {
  return `<span class="vanbanghep__select-wrap"><select ${thuocTinh} aria-label="${esc(nhan)}">
    ${muc.map(([v, t]) => `<option value="${esc(v)}"${v === dangChon ? ' selected' : ''}>${esc(t)}</option>`).join('')}
  </select><span class="vanbanghep__select-icon">${svgIcon('chevron_down', 11)}</span></span>`;
}

const _vbgDsCot = (cur) => cur.cols.map((c) => [c.letter, `Cột ${c.letter} · ${c.head}`]);

/* "Cách đọc" nào bày ra đây đều có một hàm thật trong src/app/cach_doc.py. Cách
   "đọc đầy đủ chữ viết tắt" của thiết kế KHÔNG có mặt: máy đọc đã tự làm việc ấy
   với mọi câu, bày thêm một lựa chọn là một nút bấm không đổi gì. */
const VBG_CACH_DOC = [['Tên riêng', 'Tên riêng'], ['Số tiền', 'Số tiền'],
  ['Ngày tháng', 'Ngày tháng'], ['Số đếm', 'Số đếm'], ['Số điện thoại', 'Từng chữ số'],
  ['Thập phân', 'Điểm, số lẻ'], ['Đọc thường', 'Nguyên văn']];

const VBG_BIEN = [['{ten}', 'Tên người'], ['{diachi}', 'Địa chỉ'], ['{sotien}', 'Số tiền'],
  ['{ngay}', 'Ngày tháng'], ['{so}', 'Số thứ tự'], ['{ghichu}', 'Ghi chú']];

/* Cột đang được dùng vào việc gì. '@nhom' và '@ngay' là hai vai không nằm trong
   câu: chia nhóm và lọc ngày. */
function vbgVaiTro(cur, c) {
  if (c.varName) return c.varName;
  if (cur.rule.group && cur.rule.nhomCol === c.letter) return '@nhom';
  if (cur.rule.ngayCol === c.letter) return '@ngay';
  return '';
}

function vbgCacVaiTro(cur, c) {
  const rieng = c.varName && !VBG_BIEN.some((b) => b[0] === c.varName) ? c.varName : vbgTenBien(c.head);
  const ds = VBG_BIEN.map(([v, t]) => [v, `${t} ${v}`]);
  if (!VBG_BIEN.some((b) => b[0] === rieng)) ds.push([rieng, `Dùng trong câu ${rieng}`]);
  return [...ds, ['@nhom', 'Nhóm theo cột này'], ['@ngay', 'Lọc theo ngày'], ['', 'Bỏ qua (không đọc)']];
}

function vbgDatVaiTro(cur, i, vai) {
  const c = cur.cols[i];
  if (!c) return;
  const cu = vbgVaiTro(cur, c);
  if (cu === '@nhom') { cur.rule.group = false; cur.rule.nhomCol = ''; }
  if (cu === '@ngay') cur.rule.ngayCol = '';
  if (vai === '@nhom') { cur.rule.group = true; cur.rule.nhomCol = c.letter; }
  if (vai === '@ngay') cur.rule.ngayCol = c.letter;
  const muc = vbgCacVaiTro(cur, c).find((x) => x[0] === vai);
  c.use = muc ? muc[1] : 'Bỏ qua';
  c.varName = vai.startsWith('{') ? vai : '';
}

function _vbgViDu(cur, c, i) {
  const r = cur.rows.find((x) => _vbgO(cur, x, c, i) !== '');
  if (!r) return '';
  const goc = _vbgO(cur, r, c, i);
  const doc = vbgDocO(c.read, goc);
  return doc === goc ? `Ví dụ: ${goc}` : `Ví dụ: ${goc} → ${doc}`;
}

function vbgChuNgay(cur, ban) {
  const quy = cur.rule, dem = (ban && ban.dem) || {};
  if (!quy.tuNgay && !quy.denNgay) return 'Để trống cả hai ô ngày là đọc mọi dòng.';
  return `${dem.ngoaiNgay || 0} dòng ngoài khoảng ngày${dem.khongNgay
    ? ` và ${dem.khongNgay} dòng không có ngày` : ''} không được đọc.`;
}

function veNoiDungNav(nav, cur, ban) {
  if (nav === 0) {
    const SOURCES = [
      {
        type: 0,
        label: 'Google Sheet (Dán link chia sẻ công khai)',
        hint: 'Bảng tính trực tuyến — chỉ cần bật quyền “Bất kỳ ai có đường liên kết đều xem được”. Không cần đăng nhập, dán link là dùng ngay.',
        fieldLabel: 'Đường link Google Sheet:',
        placeholder: 'Dán link https://docs.google.com/spreadsheets/…'
      },
      {
        type: 2,
        label: 'File trên máy (.xlsx, .csv, .tsv, .txt)',
        hint: 'Chọn tệp bảng tính đã lưu trên máy tính. Hoạt động ngoại tuyến 100%, không cần mạng Internet.',
        fieldLabel: 'Tệp bảng tính trên máy:',
        placeholder: 'Dán đường dẫn tệp hoặc bấm Chọn tệp…'
      }
    ];

    if (!cur.srcVals) {
      cur.srcVals = {
        0: cur.srcType === 0 ? cur.srcVal : GOOGLE_SHEET_MAC_DINH,
        2: cur.srcType === 2 ? cur.srcVal : EXCEL_MAC_DINH_LOCAL
      };
    }
    const activeSource = SOURCES.find(s => s.type === cur.srcType) || SOURCES[0];
    const dsBang = [...new Set([...(cur.sheetOpts || []), cur.sheet].filter(Boolean))];

    return `<div style="display:flex;flex-direction:column;gap:8px">
      <!-- 2 THẺ NGUỒN CHUẨN MỰC (BAO QUANH CẢ TIÊU ĐỀ VÀ MÔ TẢ) -->
      ${SOURCES.map(o => {
        const isSelected = cur.srcType === o.type;
        return `<button data-vbgsrc="${o.type}" class="vanbanghep__the${isSelected ? ' chon' : ''}" aria-pressed="${isSelected}">
          <span class="vanbanghep__radio-vong"><span class="vanbanghep__radio-cham"></span></span>
          <span style="flex:1;min-width:0">
            <span class="vanbanghep__the-ten">${esc(o.label)}</span>
            <span class="vanbanghep__the-phu">${esc(o.hint)}</span>
          </span>
          <span class="vanbanghep__badge${isSelected ? ' dung' : ''}">${isSelected ? 'Đang dùng' : 'Có sẵn'}</span>
        </button>`;
      }).join('')}

      <!-- HỘP NHẬP ĐƯỜNG DẪN / URL VÀ CHỌN BẢNG / TIÊU ĐỀ -->
      <div class="vanbanghep__hop">
        <label for="vbgSrcVal" class="vanbanghep__nhan">${esc(activeSource.fieldLabel)}</label>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <input class="giongkho__tim vanbanghep__o-nhap-acc" style="flex:1 1 220px;min-width:0;box-sizing:border-box;padding:0 10px" id="vbgSrcVal" value="${esc(cur.srcVal)}"
                 placeholder="${esc(activeSource.placeholder)}">
          ${cur.srcType === 2 ? `
            <button class="nut nut--vien" data-vbg="chon_tep">${svgIcon('plus', 12)} Chọn tệp…</button>
          ` : ''}
          <button class="nut nut--vien" data-vbg="kiem_tra_ket_noi">${svgIcon('refresh', 14)} Kiểm tra kết nối</button>
        </div>

        <div style="display:flex;gap:12px;margin-top:12px;flex-wrap:wrap">
          <div style="flex:1 1 180px;min-width:0">
            <div class="vanbanghep__nhan">Bảng trong tệp</div>
            ${_vbgChon(`id="vbgSheet"${cur.isSingleSheet || !dsBang.length ? ' disabled' : ''}`,
                       dsBang.length ? dsBang.map(s => [s, s]) : [['', 'Chưa tải bảng nào']], cur.sheet || '', 'Bảng trong tệp')}
            ${cur.isSingleSheet ? '<div class="vanbanghep__phu">Tệp này chỉ có 1 bảng dữ liệu duy nhất</div>' : ''}
          </div>
          <div style="flex:1 1 180px;min-width:0">
            <div class="vanbanghep__nhan">Dòng tiêu đề</div>
            ${_vbgChon('id="vbgHeadRow"', ['Dòng 1', 'Dòng 2', 'Dòng 3', 'Không có dòng tiêu đề'].map(x => [x, x]),
                       cur.headRow || 'Dòng 1', 'Dòng tiêu đề')}
          </div>
        </div>
      </div>

      <!-- KHỐI 3 THẺ TÙY CHỌN LẤY DỮ LIỆU MỚI -->
      <div class="vanbanghep__tieude-nho">Lấy dữ liệu mới</div>
      <div class="vanbanghep__the tinh">
        <span style="flex:1;min-width:0">
          <span class="vanbanghep__the-ten">Bấm nút để lấy dữ liệu mới</span>
          <span class="vanbanghep__the-phu">Nút “Lấy dữ liệu mới” nằm ở thanh dưới của màn này. Ở màn hình chính là nút “Đồng bộ Live”.</span>
        </span>
        <span class="vanbanghep__badge">Luôn bật</span>
      </div>
      ${_vbgCongTac('data-vbgfield="autoSync"', cur.autoSync, 'Tự lấy lại định kỳ',
        'Chỉ lấy dữ liệu mới về màn này, không đổi bài đang đọc. Muốn đọc bản mới thì bấm “Mở bản ghép để nghe”.',
        cur.autoSync ? '5 phút một lần' : 'Đang tắt')}
      <div class="vanbanghep__the tinh">
        <span style="flex:1;min-width:0">
          <span class="vanbanghep__the-ten">Khi không lấy được</span>
          <span class="vanbanghep__the-phu">Dùng bản đã tải trước đó và báo rõ lấy lúc nào. Không dừng buổi đọc.</span>
        </span>
        <span class="vanbanghep__badge soft">Luôn bật</span>
      </div>
    </div>`;
  }

  if (nav === 1) {
    return `<div style="display:flex;flex-direction:column;gap:10px">
      <!-- BĂNG GIẢI THÍCH MỤC KHỚP CỘT -->
      <div class="vanbanghep__ghichu">Phần mềm đọc dòng tiêu đề và tự đoán cách dùng từng cột. Cột nào cũng chèn được vào mẫu câu, trừ cột đặt “Bỏ qua”. <strong>Cách đọc</strong> quyết định máy đọc ô đó thành gì: cùng một ô <code>2.500.000</code> có thể đọc thành “hai triệu năm trăm nghìn đồng” hoặc đọc từng chữ số. Ô không hợp kiểu đã chọn thì đọc nguyên văn.</div>

      <div class="vanbanghep__cot-bang">
        <div class="vanbanghep__cot-dau"><span>Cột trong bảng tính</span><span>Dùng làm</span><span>Cách đọc</span></div>
        ${cur.cols.map((c, i) => {
          const trung = c.varName && cur.cols.findIndex((x) => x.varName === c.varName) !== i;
          const vd = _vbgViDu(cur, c, i);
          return `
          <div class="vanbanghep__cot-hang">
            <div style="min-width:0">
              <div style="font-weight:600"><span style="color:var(--acc)">${esc(c.letter)}</span> · ${esc(c.head)}</div>
              ${vd ? `<div class="vanbanghep__phu">${esc(vd)}</div>` : ''}
              ${trung ? `<div class="vanbanghep__phu canhbao">⚠ Trùng ${esc(c.varName)} với cột khác nên cột này không được đọc</div>` : ''}
            </div>
            ${_vbgChon(`data-vbgcolmap="${i}"`, vbgCacVaiTro(cur, c), vbgVaiTro(cur, c), `Cột ${c.letter} dùng làm`)}
            ${_vbgChon(`data-vbgcolread="${i}"`, VBG_CACH_DOC,
                       VBG_CACH_DOC.some((x) => x[0] === c.read) ? c.read : 'Đọc thường', `Cột ${c.letter} đọc theo cách`)}
          </div>`;
        }).join('')}
      </div>
      <div class="vanbanghep__phu">Cột đặt “Bỏ qua” vẫn nằm trong bảng tính, chỉ là không đọc tới.</div>
    </div>`;
  }

  if (nav === 2) {
    const quy = cur.rule;
    const dem = (ban && ban.dem) || {};
    const nhom = _vbgCotNhom(cur);
    const cotTien = cur.cols.find((c) => c.varName && c.read === 'Số tiền');
    const cotTrung = cur.cols.find((c) => c.letter === (quy.dupCol || 'A')) || cur.cols[0];
    const dsCot = _vbgDsCot(cur);
    return `<div style="display:flex;flex-direction:column;gap:8px">
      ${_vbgCongTac('data-vbgrule="trong"', quy.trong, 'Bỏ dòng trống',
        'Chỉ bỏ dòng mà mọi ô dùng trong câu đều trống. Dòng thiếu một vài ô vẫn được đọc.',
        quy.trong ? (dem.thieu ? `${dem.thieu} dòng bị bỏ` : 'Không bỏ dòng nào') : 'Tắt')}

      ${_vbgCongTac('data-vbgrule="trung"', quy.trung, 'Gộp các dòng trùng nhau',
        `Các dòng giống nhau ở cột “${cotTrung ? cotTrung.head : ''}” đọc thành một câu.${cotTien
          ? ' Số tiền được cộng dồn; dòng có ô tiền không phải con số thì để riêng.' : ''}`,
        quy.trung ? (dem.trung ? `${dem.trung} dòng gộp lại` : 'Không có dòng trùng') : 'Tắt')}
      ${quy.trung ? `<div class="vanbanghep__hop"><div class="vanbanghep__nhan">Coi là trùng khi giống nhau ở</div>
        ${_vbgChon('data-vbgquy="dupCol"', dsCot, cotTrung ? cotTrung.letter : '', 'Cột so trùng')}</div>` : ''}

      ${_vbgCongTac('data-vbgrule="thutu"', quy.thutu !== false, 'Giữ đúng thứ tự trong bảng tính',
        `Đọc từ trên xuống như trong bảng tính. Tắt thì xếp theo ${cotTien
          ? `“${cotTien.head}” từ lớn đến nhỏ.` : `thứ tự chữ cái của “${cur.cols[0] ? cur.cols[0].head : 'cột đầu'}”.`}`,
        quy.thutu !== false ? 'Theo bảng tính' : 'Sắp xếp')}

      ${_vbgCongTac('data-vbgrule="group"', quy.group, 'Nhóm theo cột',
        nhom ? `Đọc gọn từng nhóm theo “${nhom.head}”, nhóm nào gặp trước đọc trước.`
             : 'Gom các dòng giống nhau ở một cột để đọc liền nhau, ví dụ từng tổ, từng lớp.',
        quy.group ? (nhom && ban ? `${vbgChiaNhom(cur, ban.ds).length} nhóm` : 'Chưa chọn cột') : 'Tắt')}
      ${quy.group ? `<div class="vanbanghep__hop"><div class="vanbanghep__nhan">Nhóm theo</div>
        ${_vbgChon('data-vbgquy="nhomCol"', [['', 'Chọn một cột…'], ...dsCot], quy.nhomCol || '', 'Cột để nhóm')}</div>
        ${_vbgCongTac('data-vbgrule="tenNhom"', quy.tenNhom !== false, 'Đọc tên nhóm',
          'Đọc tên nhóm một lần trước các dòng của nhóm đó.', quy.tenNhom !== false ? 'Đang đọc' : 'Không đọc')}` : ''}

      <div class="vanbanghep__hop">
        <div class="vanbanghep__the-ten">Khoảng ngày</div>
        <div class="vanbanghep__the-phu" id="vbgNgayDem" style="margin-bottom:8px">${esc(vbgChuNgay(cur, ban))}</div>
        <div style="display:flex;gap:10px;flex-wrap:wrap">
          <label style="flex:1 1 180px"><span class="vanbanghep__nhan">Cột ngày</span>
            ${_vbgChon('data-vbgquy="ngayCol"', [['', 'Chọn một cột…'], ...dsCot], quy.ngayCol || '', 'Cột ngày')}</label>
          <label style="flex:1 1 150px"><span class="vanbanghep__nhan">Từ ngày</span>
            <input type="date" class="vanbanghep__ngay" data-vbgquy="tuNgay" value="${esc(quy.tuNgay || '')}"></label>
          <label style="flex:1 1 150px"><span class="vanbanghep__nhan">Đến ngày</span>
            <input type="date" class="vanbanghep__ngay" data-vbgquy="denNgay" value="${esc(quy.denNgay || '')}"></label>
        </div>
        <button class="nut nut--vien" id="vbgBoNgay" data-vbg="bo_ngay" style="margin-top:10px"${quy.tuNgay || quy.denNgay ? '' : ' hidden'}>Bỏ khoảng ngày</button>
      </div>
    </div>`;
  }

  if (nav === 4) {
    const len = (cur.T.mau || '').length;
    const cotTien = cur.cols.find((c) => c.varName && c.read === 'Số tiền');
    const vdTien = cotTien ? _vbgViDu(cur, cotTien, cur.cols.indexOf(cotTien)) : '';
    return `<div style="display:flex;flex-direction:column;gap:10px">
      <div style="display:flex;align-items:baseline;justify-content:space-between;gap:10px">
        <span class="vanbanghep__phu">Mỗi dòng trong bảng tính sẽ được đọc theo mẫu này</span>
        <span id="vbgDoanDem" class="vanbanghep__phu">${len} ký tự</span>
      </div>

      <div>
        <div class="vanbanghep__tieude-nho">Chèn dữ liệu từ bảng tính</div>
        <div>
          ${cur.cols.filter(c => c.varName).map(c => {
            const inUse = (cur.T.mau || '').includes(c.varName);
            return `<button class="vanbanghep__chip-bien${inUse ? ' dung' : ''}" data-vbginsert="${esc(c.varName)}" title="Bấm để chèn ${esc(c.varName)}">
              ${svgIcon('plus', 11)} ${esc(c.varName)} <span style="opacity:.8">(${esc(c.head)})</span>
            </button>`;
          }).join('') || '<span class="vanbanghep__phu">Chưa cột nào được dùng. Hãy mở “Khớp cột” để chọn.</span>'}
        </div>
      </div>

      <textarea id="vbgMauText" class="soat__hop-sua vanbanghep__o-nhap-acc" spellcheck="false" autocomplete="off" aria-label="Mẫu câu mỗi dòng" style="min-height:120px;font-size:16px;line-height:1.6"
                placeholder="Ví dụ: {ten}, {diachi}, phát tâm công đức số tiền {sotien}.">${esc(cur.T.mau)}</textarea>

      <div class="vanbanghep__hop">
        ${vdTien ? `${esc(vdTien)}. ` : ''}Muốn đổi cách đọc một cột, mở
        <button class="vanbanghep__lienket" data-vbgnav="1">Khớp cột</button>. Muốn dạy máy đọc một từ, mở
        <button class="vanbanghep__lienket" data-lenh="Từ điển phát âm">Từ điển phát âm</button>.
      </div>
    </div>`;
  }

  const key = nav === 3 ? 'dau' : nav === 5 ? 'giua' : 'cuoi';
  const val = cur.T[key] || '';

  return `<div style="display:flex;flex-direction:column;gap:10px">
    <div style="display:flex;align-items:baseline;justify-content:space-between;gap:10px">
      <span class="vanbanghep__phu">Nội dung đọc. Xuống dòng là sang đoạn mới</span>
      <span id="vbgDoanDem" class="vanbanghep__phu">${vbgTachDoan(val).length} đoạn · ${val.length} ký tự</span>
    </div>

    ${nav === 5 ? `
      <div class="vanbanghep__hop" style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">
        <label for="vbgSauMoi" style="font-weight:600;color:var(--txt)">Đọc nhắc lại sau mỗi:</label>
        <span style="width:130px">${_vbgChon('id="vbgSauMoi"',
          [...new Set(['10', '20', '30', '40', '50', '100', String(cur.sauMoi)])]
            .sort((a, b) => a - b).map((n) => [n, `${n} dòng`]), String(cur.sauMoi), 'Đọc nhắc lại sau mỗi')}</span>
        <span class="vanbanghep__phu">${cur.on.giua
          ? `Sẽ đọc ${vbgDemGiua(cur, ban ? ban.ds.length : 0)} lần trong ${ban ? ban.ds.length : 0} dòng` : 'Đang bỏ qua phần này'}</span>
      </div>
    ` : ''}

    <textarea id="vbgText_${key}" class="soat__hop-sua vanbanghep__o-nhap-acc" spellcheck="false" autocomplete="off" aria-label="${esc(VBG_TEN_MUC[nav])}" style="min-height:220px;font-size:16px;line-height:1.65"
              placeholder="Nhập nội dung cố định…">${esc(val)}</textarea>

    <div class="vanbanghep__hop">
      Mỗi lần xuống dòng là một đoạn, phần mềm nghỉ một nhịp ở đó. Dòng trống không tính là đoạn.
    </div>
  </div>`;
}

function formatRowSentence(template, row, cols) {
  let s = template;
  cols.forEach((c, cIdx) => {
    const val = row && (row[c.letter] != null ? row[c.letter] : (Array.isArray(row) ? row[cIdx] : ''));
    if (c.varName && val != null && val !== '') {
      s = s.split(c.varName).join(val);
    }
  });
  return s.replace(/\{[a-z0-9]+\}/g, '').replace(/\s+([.,])/g, '$1').replace(/\s{2,}/g, ' ').trim();
}

function vePreviewGhep(cur, banSan) {
  /* Dựng bằng ĐÚNG bản mà máy sẽ đọc. Trước đây khung này ghép câu theo một bản
     riêng và tự bịa bốn người khi chưa có dòng nào — người dùng soát một đằng,
     máy đọc một nẻo. */
  const ban = banSan || vbgDungBanGhep(cur);
  const tong = ban.ds.length;
  const khoi = [];
  const tinh = (ten, loai) => {
    const ds = ban.doan.filter((d) => d.loai === loai);
    if (ds.length) khoi.push({ ten, dong: false, html: ds.map((d) => `<div>${esc(d.chu)}</div>`).join('') });
  };
  const nhom = ban.doan.filter((d) => d.loai === 'nhom');
  tinh('Đầu danh sách (cố định)', 'dau');
  if (nhom.length) {
    khoi.push({ ten: `Tên nhóm (${nhom.length} nhóm)`, dong: true,
                html: `${nhom.slice(0, 4).map((d) => `<div>${esc(d.chu)}</div>`).join('')}${
                  nhom.length > 4 ? `<div class="vanbanghep__phu">… và ${nhom.length - 4} nhóm nữa</div>` : ''}` });
  }
  const cau = ban.doan.filter((d) => d.loai === 'dong');
  khoi.push({ ten: `${cur.daTaiThat ? 'Danh sách từ bảng tính' : 'Dữ liệu mẫu'} (${tong} dòng)`, dong: true,
              html: cau.length ? `${cau.slice(0, 4).map((d) => `<div style="margin-bottom:6px">${esc(d.chu)}</div>`).join('')}${
                cau.length > 4 ? `<div class="vanbanghep__phu">… và ${cau.length - 4} dòng tiếp theo trong bảng tính</div>` : ''}`
                : '<div class="vanbanghep__phu">Chưa có dòng nào để đọc.</div>' });
  const giua = cur.on.giua ? vbgTachDoan(cur.T.giua) : [];
  if (giua.length) {
    khoi.push({ ten: `Câu xen giữa (lặp mỗi ${cur.sauMoi} dòng)`, dong: false,
                html: giua.map((x) => `<div>${esc(x)}</div>`).join('') });
  }
  tinh('Cuối danh sách (cố định)', 'cuoi');

  return `<div class="vanbanghep__hop-preview">
    <div class="vanbanghep__preview-dau">
      <span style="font-size:15px;font-weight:600;color:var(--txt);white-space:nowrap">Bản ghép hoàn chỉnh</span>
      <span class="vanbanghep__phu" style="margin-left:auto;white-space:nowrap">${khoi.length} khối · ${ban.doan.length} đoạn</span>
    </div>

    <div class="vanbanghep__preview-than">
      ${khoi.map((k) => `
        <div class="vanbanghep__khoi${k.dong ? ' dong' : ''}">
          <div class="vanbanghep__khoi-dau"><span class="vanbanghep__khoi-ten">${esc(k.ten)}</span></div>
          <div class="vanbanghep__khoi-chu">${k.html}</div>
        </div>`).join('')}
    </div>

    <div class="vanbanghep__preview-chan">
      Khối viền xanh là phần lấy từ bảng tính. Khối viền xám là phần bạn viết.
    </div>
  </div>`;
}

/* Làm tươi các phần phụ thuộc chữ đang gõ mà KHÔNG vẽ lại màn: vẽ lại là con
   trỏ nhảy về đầu ô và bộ gõ tiếng Việt mất dấu đang chờ. */
function vbgLamTuoi(cur) {
  const ban = vbgDungBanGhep(cur);
  const dat = (sel, html) => {
    const el = document.querySelector(sel);
    if (el) el.innerHTML = html;
  };
  dat('.vanbanghep__phai', vePreviewGhep(cur, ban));
  dat('#vbgTongKet', esc(vbgTongKet(ban)));
  dat('#vbgBang', veBangVBG(cur, vbgVanDe(cur, ban)));
  dat('#vbgNgayDem', esc(vbgChuNgay(cur, ban)));
  const bo = document.querySelector('#vbgBoNgay');
  if (bo) bo.hidden = !cur.rule.tuNgay && !cur.rule.denNgay;
}

/* Mô tả một dòng cho mỗi mẫu, tra theo mã khuôn. */
const MO_TA_MAU = {
  congduc: 'Đọc lời tán thán đầu/cuối, câu ghép tên + địa chỉ + số tiền công đức.',
  hocphi: 'Đọc danh sách học sinh, lớp, số tiền học phí và hạn nộp.',
  khenthuong: 'Đọc tuyên dương cá nhân, phòng ban, thành tích và mức thưởng.',
  donhang: 'Đọc tên khách, mặt hàng, số lượng và tiền phải trả.',
  lichtruc: 'Đọc lịch trực, người phụ trách, thời gian và nơi làm việc.',
  phuongxa: 'Đọc thông báo tổ dân phố: hộ gia đình, nội dung, thời hạn.',
  quyengop: 'Đọc người và đơn vị ủng hộ kèm số tiền, không gắn với nơi thờ tự nào.',
  ketqua: 'Đọc tên, lớp, điểm trung bình và danh hiệu của từng học sinh.',
  thongbao: 'Đọc từng mốc thời gian, nội dung và địa điểm.',
};

function veModalTaoMoi() {
  // Gắn theo mã khuôn, KHÔNG theo thứ tự trong mảng: hai danh sách xếp khác
  // nhau thì bấm thẻ này lại ra mẫu kia.
  const khuon = [...MAU_VAN_BAN_GHEP_MAC_DINH.maus, ...KHUON_THEM_VBG];
  return `<div class="man" style="z-index:90">
    <div class="hop" style="width:660px;max-width:calc(100vw - 32px);max-height:calc(100vh - 32px);display:flex;flex-direction:column" role="dialog" aria-label="Tạo mẫu ghép mới">
      <div class="hop__dau" style="display:flex;align-items:flex-start;justify-content:space-between">
        <div style="flex:1;min-width:0">
          <div class="hop__ten">Tạo mẫu ghép mới</div>
          <div class="hop__phu">Chọn khuôn gần giống danh sách của bạn nhất</div>
        </div>
        <button class="nut nut--icon" data-vbg="dong_tao_moi" title="Đóng" aria-label="Đóng" style="font-size:20px;width:44px;height:44px;justify-content:center">×</button>
      </div>
      <div class="hop__than" style="padding:16px 22px;display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:10px;overflow-y:auto">
        ${khuon.map((k) => `
          <button class="vanbanghep__the" data-vbgtaomau="${esc(k.preset)}" style="margin:0">
            <span style="min-width:0">
              <span class="vanbanghep__the-ten">${esc(k.name)}</span>
              <span class="vanbanghep__the-phu">${esc(MO_TA_MAU[k.preset] || '')}</span>
            </span>
          </button>
        `).join('')}
      </div>
      <div class="hop__chan" style="gap:12px">
        <span class="vanbanghep__phu" style="flex:1">Mẫu mới nằm trong hồ sơ này. Các mẫu bạn đang có giữ nguyên.</span>
        <button class="nut nut--vien" data-vbg="dong_tao_moi">Huỷ</button>
      </div>
    </div>
  </div>`;
}

if (typeof module !== 'undefined') {
  module.exports = { veManVanBanGhep, MAU_VAN_BAN_GHEP_MAC_DINH, formatRowSentence,
                     vbgCanLuu, vbgTuDaLuu, vbgGhiNho, vbgDoiSang, vbgDeLuu,
                     vbgNapTuHoSo, vbgHienTai, vbgXoaHoSo, vbgTaoMau, vbgDoiTenMau,
                     vbgXoaMau, vbgMauCuaTep, vbgTronCot, vbgNhanDuLieu, vbgBoDuLieu,
                     vbgDocO, vbgNapLoiDoc, vbgTachDoan, vbgDemGiua, vbgDungBanGhep,
                     vbgThanhTaiLieu, vbgTongKet, vbgVanDe, vbgGioTai, veBangVBG,
                     vbgVaiTro, vbgDatVaiTro, vePreviewGhep, veNoiDungNav, VBG_CACH_DOC };
}
