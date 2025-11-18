/**
 * Seed Testimonials Data
 * Dữ liệu lời chứng thực từ sinh viên trường Đại học Nguyễn Tất Thành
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

// Dữ liệu lời chứng thực
const testimonialsData = [
  {
    student_name: 'Nguyễn Minh Tuấn',
    avatar_url: '/images/testimonials/student-1.jpg',
    quote: 'Trường Đại học Nguyễn Tất Thành đã giúp tôi phát triển toàn diện cả kiến thức chuyên môn và kỹ năng mềm. Các thầy cô rất tận tâm, chương trình học cập nhật và gần gũi với thực tế doanh nghiệp. Sau khi tốt nghiệp, tôi dễ dàng tìm được công việc mơ ước tại FPT Software.',
    major: 'Công nghệ Thông tin',
    graduation_year: 2023,
    current_position: 'Software Engineer tại FPT Software',
    display_order: 1,
    status: 'active'
  },
  {
    student_name: 'Trần Thị Hương Giang',
    avatar_url: '/images/testimonials/student-2.jpg',
    quote: 'Môi trường học tập tại NTT rất năng động và sáng tạo. Tôi đã tham gia nhiều dự án thực tế, cuộc thi khởi nghiệp và có cơ hội thực tập tại các công ty lớn. Điều tôi ấn tượng nhất là sự hỗ trợ nhiệt tình từ Ban Sinh viên và các chương trình mentoring từ doanh nghiệp.',
    major: 'Quản trị Kinh doanh',
    graduation_year: 2022,
    current_position: 'Marketing Manager tại Shopee Vietnam',
    display_order: 2,
    status: 'active'
  },
  {
    student_name: 'Lê Văn Đức',
    avatar_url: '/images/testimonials/student-3.jpg',
    quote: 'Chương trình học tại khoa Kế toán - Kiểm toán rất thực tiễn, giúp tôi tự tin khi đi làm. Các thầy cô không chỉ dạy lý thuyết mà còn chia sẻ kinh nghiệm thực tế từ doanh nghiệp. Tôi đã pass được nhiều chứng chỉ quốc tế và hiện đang làm việc tại Big4.',
    major: 'Kế toán - Kiểm toán',
    graduation_year: 2023,
    current_position: 'Senior Auditor tại Deloitte Vietnam',
    display_order: 3,
    status: 'active'
  },
  {
    student_name: 'Phạm Thị Mai Anh',
    avatar_url: '/images/testimonials/student-4.jpg',
    quote: 'NTT là ngôi trường thứ hai của tôi. Tôi đã có 4 năm đại học tuyệt vời với nhiều kỷ niệm đẹp. Thư viện hiện đại, phòng lab đầy đủ thiết bị, và các hoạt động ngoại khóa đa dạng giúp tôi phát triển toàn diện. Tôi rất tự hào khi được là cựu sinh viên NTT.',
    major: 'Thiết kế Đồ họa',
    graduation_year: 2024,
    current_position: 'UI/UX Designer tại VNG Corporation',
    display_order: 4,
    status: 'active'
  },
  {
    student_name: 'Hoàng Văn Nam',
    avatar_url: '/images/testimonials/student-5.jpg',
    quote: 'Điều tôi thích nhất ở NTT là sự linh hoạt trong chương trình học và cơ hội được thực tập sớm. Tôi đã thực tập tại Viettel từ năm 3 và được tuyển dụng chính thức sau khi tốt nghiệp. Nhà trường luôn kết nối sinh viên với doanh nghiệp, tạo cơ hội việc làm thực sự tốt.',
    major: 'Điện tử Viễn thông',
    graduation_year: 2023,
    current_position: 'Network Engineer tại Viettel Group',
    display_order: 5,
    status: 'active'
  },
  {
    student_name: 'Võ Thị Bích Ngọc',
    avatar_url: '/images/testimonials/student-6.jpg',
    quote: 'Là sinh viên năm cuối, tôi rất biết ơn các thầy cô đã hỗ trợ tận tình trong suốt quá trình học. Hệ thống chatbot hỗ trợ sinh viên của trường rất tiện lợi, giúp tôi tra cứu thông tin nhanh chóng. Tôi tin tưởng rằng với nền tảng kiến thức được đào tạo tại NTT, tôi sẽ thành công trong sự nghiệp.',
    major: 'Tài chính - Ngân hàng',
    graduation_year: 2024,
    current_position: 'Thực tập sinh tại Vietcombank',
    display_order: 6,
    status: 'active'
  }
];

// Hàm seed
async function seedTestimonials() {
  try {
    await sequelize.authenticate();
    console.log('✅ Đã kết nối database thành công!');

    console.log('🌱 Đang seed dữ liệu Testimonials...');

    const query = `
      INSERT INTO testimonials (student_name, avatar_url, quote, major, graduation_year, current_position, display_order, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        avatar_url = VALUES(avatar_url),
        quote = VALUES(quote),
        major = VALUES(major),
        graduation_year = VALUES(graduation_year),
        current_position = VALUES(current_position),
        display_order = VALUES(display_order),
        status = VALUES(status)
    `;

    for (const testimonial of testimonialsData) {
      await sequelize.query(query, {
        replacements: [
          testimonial.student_name,
          testimonial.avatar_url,
          testimonial.quote,
          testimonial.major,
          testimonial.graduation_year,
          testimonial.current_position,
          testimonial.display_order,
          testimonial.status
        ]
      });
      console.log(`  ✓ Đã seed: ${testimonial.student_name} - ${testimonial.major} (${testimonial.graduation_year})`);
    }

    console.log('\n✅ Seed Testimonials hoàn thành!');
    console.log(`📊 Tổng số: ${testimonialsData.length} testimonials\n`);
  } catch (error) {
    console.error('❌ Lỗi khi seed Testimonials:', error.message);
    throw error;
  } finally {
    await sequelize.close();
  }
}

// Chạy nếu gọi trực tiếp
if (require.main === module) {
  seedTestimonials()
    .then(() => process.exit(0))
    .catch(() => process.exit(1));
}

module.exports = seedTestimonials;
