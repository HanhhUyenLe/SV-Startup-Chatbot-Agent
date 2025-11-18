/**
 * Seed Admission Data
 * Dữ liệu tuyển sinh: phương thức, lịch tuyển sinh và điểm chuẩn
 */

const { Sequelize } = require('sequelize');
require('dotenv').config();

// Khởi tạo Sequelize
const sequelize = new Sequelize(
  process.env.DB_NAME || 'ntt_student_support',
  process.env.DB_USER || 'root',
  process.env.DB_PASSWORD || '',
  {
    host: process.env.DB_HOST || 'localhost',
    dialect: 'mysql',
    logging: false
  }
);

// 1. Phương thức tuyển sinh
const admissionMethodsData = [
  {
    title: 'Xét tuyển kết quả thi THPT Quốc gia',
    icon: 'school',
    description: 'Xét tuyển dựa trên điểm thi THPT Quốc gia, tổ hợp môn theo từng ngành học. Đây là phương thức tuyển sinh chính, chiếm 60% chỉ tiêu.',
    requirements: JSON.stringify({
      min_score: 15.0,
      required_docs: [
        'Bằng tốt nghiệp THPT hoặc giấy chứng nhận tốt nghiệp tạm thời',
        'Học bạ THPT (bản sao công chứng)',
        'Giấy khai sinh (bản sao)',
        'Chứng minh nhân dân/Căn cước công dân (bản sao)',
        '4 ảnh 3x4 (chụp trong 6 tháng gần nhất)'
      ]
    }),
    subjects: JSON.stringify({
      combinations: [
        { code: 'A00', subjects: ['Toán', 'Lý', 'Hóa'], majors: ['Công nghệ Thông tin', 'Điện tử Viễn thông', 'Cơ khí'] },
        { code: 'A01', subjects: ['Toán', 'Lý', 'Anh'], majors: ['Công nghệ Thông tin', 'Quản trị Kinh doanh'] },
        { code: 'D01', subjects: ['Toán', 'Văn', 'Anh'], majors: ['Quản trị Kinh doanh', 'Kế toán', 'Tài chính'] },
        { code: 'C00', subjects: ['Văn', 'Sử', 'Địa'], majors: ['Du lịch', 'Quản trị Khách sạn'] }
      ]
    }),
    display_order: 1,
    status: 'active'
  },
  {
    title: 'Xét tuyển học bạ THPT',
    icon: 'assignment',
    description: 'Xét tuyển dựa trên điểm trung bình học bạ 3 năm THPT (hoặc 5 học kỳ), không cần thi thêm. Chiếm 30% chỉ tiêu.',
    requirements: JSON.stringify({
      min_gpa: 6.5,
      required_docs: [
        'Học bạ THPT (bản chính hoặc bản sao công chứng)',
        'Giấy chứng nhận tốt nghiệp THPT tạm thời (nếu có)',
        'Giấy khai sinh (bản sao)',
        'Chứng minh nhân dân/Căn cước công dân (bản sao)',
        '4 ảnh 3x4'
      ]
    }),
    subjects: JSON.stringify({
      note: 'Xét điểm trung bình 3 môn theo tổ hợp ngành học',
      min_each_subject: 5.0
    }),
    display_order: 2,
    status: 'active'
  },
  {
    title: 'Xét tuyển kết quả thi Đánh giá năng lực',
    icon: 'psychology',
    description: 'Xét tuyển dựa trên kết quả thi Đánh giá năng lực do ĐHQG TP.HCM hoặc ĐHQG Hà Nội tổ chức. Chiếm 5% chỉ tiêu.',
    requirements: JSON.stringify({
      min_score: 600,
      accepted_tests: [
        'Kỳ thi Đánh giá năng lực ĐHQG TP.HCM',
        'Kỳ thi Đánh giá năng lực ĐHQG Hà Nội'
      ],
      required_docs: [
        'Giấy chứng nhận kết quả thi Đánh giá năng lực',
        'Bằng tốt nghiệp THPT',
        'Học bạ THPT',
        'Giấy khai sinh',
        'CMND/CCCD',
        '4 ảnh 3x4'
      ]
    }),
    subjects: JSON.stringify({
      note: 'Không yêu cầu tổ hợp môn cụ thể',
      validity: 'Kết quả có hiệu lực trong năm tuyển sinh'
    }),
    display_order: 3,
    status: 'active'
  },
  {
    title: 'Xét tuyển thẳng và ưu tiên',
    icon: 'emoji_events',
    description: 'Xét tuyển thẳng học sinh giỏi, sinh viên có thành tích xuất sắc trong học tập và các kỳ thi quốc gia/quốc tế. Chiếm 5% chỉ tiêu.',
    requirements: JSON.stringify({
      priority_categories: [
        'Học sinh giỏi quốc gia các môn văn hóa',
        'Giải nhất, nhì, ba trong các kỳ thi học sinh giỏi cấp tỉnh',
        'Giải trong các cuộc thi Khoa học kỹ thuật cấp quốc gia',
        'Thủ khoa tốt nghiệp THPT các tỉnh/thành phố',
        'Con em gia đình chính sách, thương binh liệt sĩ'
      ],
      required_docs: [
        'Giấy chứng nhận giải thưởng (bản sao công chứng)',
        'Bằng tốt nghiệp THPT',
        'Học bạ THPT',
        'Giấy khai sinh',
        'CMND/CCCD',
        'Giấy chứng nhận ưu tiên (nếu có)',
        '4 ảnh 3x4'
      ]
    }),
    subjects: JSON.stringify({
      note: 'Không yêu cầu điểm thi hoặc điểm học bạ tối thiểu',
      validity: 'Giải thưởng trong vòng 3 năm trở lại đây'
    }),
    display_order: 4,
    status: 'active'
  }
];

// 2. Lịch tuyển sinh năm 2025
const admissionTimelineData = [
  {
    year: 2025,
    month: 3,
    title: 'Công bố phương thức tuyển sinh',
    description: 'Công bố các phương thức tuyển sinh, chỉ tiêu, ngành học và thông tin tuyển sinh năm 2025. Mở cổng thông tin tuyển sinh online.',
    status: 'completed',
    event_order: 1
  },
  {
    year: 2025,
    month: 5,
    title: 'Nhận hồ sơ xét tuyển học bạ (đợt 1)',
    description: 'Tiếp nhận hồ sơ xét tuyển học bạ THPT đợt 1. Ưu tiên xét tuyển sớm, công bố kết quả trong tháng 6. Hạn chót: 31/05/2025.',
    status: 'upcoming',
    event_order: 2
  },
  {
    year: 2025,
    month: 7,
    title: 'Nhận hồ sơ xét tuyển kết quả THPT Quốc gia',
    description: 'Tiếp nhận hồ sơ xét tuyển dựa trên kết quả thi THPT Quốc gia. Thí sinh đăng ký nguyện vọng online từ 15/07 - 31/07/2025.',
    status: 'upcoming',
    event_order: 3
  },
  {
    year: 2025,
    month: 8,
    title: 'Công bố danh sách trúng tuyển',
    description: 'Công bố danh sách trúng tuyển đợt chính. Thí sinh trúng tuyển xác nhận nhập học và nộp học phí online hoặc trực tiếp tại trường.',
    status: 'upcoming',
    event_order: 4
  },
  {
    year: 2025,
    month: 8,
    title: 'Nhận hồ sơ xét tuyển bổ sung',
    description: 'Xét tuyển bổ sung đối với các ngành chưa đủ chỉ tiêu. Thí sinh có thể nộp hồ sơ trực tiếp tại phòng Đào tạo từ 20/08 - 28/08/2025.',
    status: 'upcoming',
    event_order: 5
  },
  {
    year: 2025,
    month: 9,
    title: 'Nhập học và khai giảng năm học mới',
    description: 'Sinh viên mới nhập học, đăng ký môn học, làm thủ tục, tham gia Tuần sinh hoạt công dân và Lễ khai giảng năm học 2025-2026.',
    status: 'upcoming',
    event_order: 6
  }
];

// 3. Điểm chuẩn 3 năm gần nhất (2022, 2023, 2024)
// Lưu ý: Cần có major_id từ bảng majors - đây là dữ liệu mẫu
const admissionScoresData = [
  // Công nghệ Thông tin (major_id = 1)
  { major_id: 1, year: 2024, min_score: 22.5, combination_code: 'A00', notes: 'Tăng 0.5 điểm so với năm 2023' },
  { major_id: 1, year: 2024, min_score: 23.0, combination_code: 'A01', notes: 'Tổ hợp có điểm Anh cao' },
  { major_id: 1, year: 2023, min_score: 22.0, combination_code: 'A00', notes: 'Điểm chuẩn ổn định' },
  { major_id: 1, year: 2023, min_score: 22.5, combination_code: 'A01', notes: null },
  { major_id: 1, year: 2022, min_score: 21.0, combination_code: 'A00', notes: 'Năm đầu tuyển sinh ngành mới' },
  { major_id: 1, year: 2022, min_score: 21.5, combination_code: 'A01', notes: null },

  // Quản trị Kinh doanh (major_id = 2)
  { major_id: 2, year: 2024, min_score: 20.5, combination_code: 'D01', notes: 'Ngành hot, điểm chuẩn tăng' },
  { major_id: 2, year: 2024, min_score: 21.0, combination_code: 'A01', notes: null },
  { major_id: 2, year: 2023, min_score: 19.5, combination_code: 'D01', notes: null },
  { major_id: 2, year: 2023, min_score: 20.0, combination_code: 'A01', notes: null },
  { major_id: 2, year: 2022, min_score: 18.5, combination_code: 'D01', notes: 'Điểm chuẩn thấp do mới mở ngành' },
  { major_id: 2, year: 2022, min_score: 19.0, combination_code: 'A01', notes: null },

  // Kế toán - Kiểm toán (major_id = 3)
  { major_id: 3, year: 2024, min_score: 21.0, combination_code: 'D01', notes: 'Điểm chuẩn cao do nhu cầu lớn' },
  { major_id: 3, year: 2023, min_score: 20.0, combination_code: 'D01', notes: null },
  { major_id: 3, year: 2022, min_score: 19.5, combination_code: 'D01', notes: null },

  // Thiết kế Đồ họa (major_id = 4)
  { major_id: 4, year: 2024, min_score: 19.0, combination_code: 'V00', notes: 'Có thi thực hành vẽ' },
  { major_id: 4, year: 2023, min_score: 18.5, combination_code: 'V00', notes: null },
  { major_id: 4, year: 2022, min_score: 18.0, combination_code: 'V00', notes: 'Ngành mới, chỉ tiêu ít' },

  // Điện tử Viễn thông (major_id = 5)
  { major_id: 5, year: 2024, min_score: 20.0, combination_code: 'A00', notes: 'Hợp tác với Viettel' },
  { major_id: 5, year: 2023, min_score: 19.5, combination_code: 'A00', notes: null },
  { major_id: 5, year: 2022, min_score: 19.0, combination_code: 'A00', notes: null },

  // Tài chính - Ngân hàng (major_id = 6)
  { major_id: 6, year: 2024, min_score: 21.5, combination_code: 'D01', notes: 'Top 3 ngành điểm cao' },
  { major_id: 6, year: 2023, min_score: 20.5, combination_code: 'D01', notes: null },
  { major_id: 6, year: 2022, min_score: 20.0, combination_code: 'D01', notes: null },

  // Du lịch (major_id = 7)
  { major_id: 7, year: 2024, min_score: 17.5, combination_code: 'C00', notes: 'Ngành phục hồi sau Covid' },
  { major_id: 7, year: 2024, min_score: 18.0, combination_code: 'D01', notes: null },
  { major_id: 7, year: 2023, min_score: 16.5, combination_code: 'C00', notes: 'Điểm chuẩn thấp do ảnh hưởng Covid' },
  { major_id: 7, year: 2022, min_score: 16.0, combination_code: 'C00', notes: null },

  // Luật Kinh tế (major_id = 8)
  { major_id: 8, year: 2024, min_score: 22.0, combination_code: 'C00', notes: 'Ngành hot, điểm cao' },
  { major_id: 8, year: 2024, min_score: 22.5, combination_code: 'D01', notes: null },
  { major_id: 8, year: 2023, min_score: 21.0, combination_code: 'C00', notes: null },
  { major_id: 8, year: 2022, min_score: 20.5, combination_code: 'C00', notes: null }
];

// Hàm seed
async function seedAdmission() {
  try {
    await sequelize.authenticate();
    console.log('✅ Đã kết nối database thành công!');

    // 1. Seed Admission Methods
    console.log('\n🌱 Đang seed dữ liệu Admission Methods...');
    const methodQuery = `
      INSERT INTO admission_methods (title, icon, description, requirements, subjects, display_order, status)
      VALUES (?, ?, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        icon = VALUES(icon),
        description = VALUES(description),
        requirements = VALUES(requirements),
        subjects = VALUES(subjects),
        display_order = VALUES(display_order),
        status = VALUES(status)
    `;

    for (const method of admissionMethodsData) {
      await sequelize.query(methodQuery, {
        replacements: [
          method.title,
          method.icon,
          method.description,
          method.requirements,
          method.subjects,
          method.display_order,
          method.status
        ]
      });
      console.log(`  ✓ Đã seed: ${method.title}`);
    }

    // 2. Seed Admission Timeline
    console.log('\n🌱 Đang seed dữ liệu Admission Timeline...');
    const timelineQuery = `
      INSERT INTO admission_timeline (year, month, title, description, status, event_order)
      VALUES (?, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        description = VALUES(description),
        status = VALUES(status),
        event_order = VALUES(event_order)
    `;

    for (const event of admissionTimelineData) {
      await sequelize.query(timelineQuery, {
        replacements: [
          event.year,
          event.month,
          event.title,
          event.description,
          event.status,
          event.event_order
        ]
      });
      console.log(`  ✓ Đã seed: Tháng ${event.month}/2025 - ${event.title}`);
    }

    // 3. Seed Admission Scores
    console.log('\n🌱 Đang seed dữ liệu Admission Scores...');
    const scoreQuery = `
      INSERT INTO admission_scores (major_id, year, min_score, combination_code, notes)
      VALUES (?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        min_score = VALUES(min_score),
        notes = VALUES(notes)
    `;

    for (const score of admissionScoresData) {
      await sequelize.query(scoreQuery, {
        replacements: [
          score.major_id,
          score.year,
          score.min_score,
          score.combination_code,
          score.notes
        ]
      });
      console.log(`  ✓ Đã seed: Major ${score.major_id} - ${score.year} - ${score.combination_code}: ${score.min_score}`);
    }

    console.log('\n✅ Seed Admission hoàn thành!');
    console.log(`📊 Tổng số:`);
    console.log(`  - ${admissionMethodsData.length} phương thức tuyển sinh`);
    console.log(`  - ${admissionTimelineData.length} sự kiện lịch tuyển sinh`);
    console.log(`  - ${admissionScoresData.length} điểm chuẩn (3 năm)\n`);
  } catch (error) {
    console.error('❌ Lỗi khi seed Admission:', error.message);
    throw error;
  } finally {
    await sequelize.close();
  }
}

// Chạy nếu gọi trực tiếp
if (require.main === module) {
  seedAdmission()
    .then(() => process.exit(0))
    .catch(() => process.exit(1));
}

module.exports = seedAdmission;
