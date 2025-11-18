/**
 * Seed Platform Features Data
 * Dữ liệu các tính năng của nền tảng hỗ trợ sinh viên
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

// Dữ liệu tính năng nền tảng
const featuresData = [
  {
    icon: 'chat',
    title: 'Chatbot AI Hỗ trợ 24/7',
    description: 'Trợ lý ảo thông minh, trả lời mọi thắc mắc về tuyển sinh, chương trình học, lịch học, điểm thi và các thủ tục hành chính. Chatbot được đào tạo với dữ liệu của trường, cung cấp câu trả lời chính xác và nhanh chóng.',
    demo_link: '/chatbot',
    display_order: 1,
    status: 'active'
  },
  {
    icon: 'home_work',
    title: 'Tìm Phòng Trọ Gần Trường',
    description: 'Tìm kiếm phòng trọ, nhà ở gần trường với thông tin chi tiết về giá cả, tiện nghi, khoảng cách. Tích hợp bản đồ, hình ảnh thực tế và đánh giá từ sinh viên khác. Cập nhật liên tục các phòng mới, giá cả hợp lý.',
    demo_link: '/rental-search',
    display_order: 2,
    status: 'active'
  },
  {
    icon: 'directions_bus',
    title: 'Tra Cứu Tuyến Xe Bus',
    description: 'Tìm tuyến xe bus nhanh nhất từ vị trí hiện tại đến trường. Hiển thị lộ trình chi tiết, số xe, thời gian di chuyển ước tính và giá vé. Tích hợp GPS và cập nhật real-time về tình trạng giao thông.',
    demo_link: '/bus-routes',
    display_order: 3,
    status: 'active'
  },
  {
    icon: 'assignment',
    title: 'Tra Cứu Điểm Thi Online',
    description: 'Xem điểm thi các môn học, điểm trung bình học kỳ và tích lũy. Theo dõi kết quả học tập theo từng học kỳ, biểu đồ phân tích điểm số. Nhận thông báo khi có điểm mới được cập nhật.',
    demo_link: '/student-portal/scores',
    display_order: 4,
    status: 'active'
  },
  {
    icon: 'calendar_today',
    title: 'Lịch Học Cá Nhân',
    description: 'Quản lý lịch học cá nhân, xem thời khóa biểu theo tuần/tháng. Nhận thông báo nhắc nhở về lịch học, lịch thi. Đồng bộ với Google Calendar, export sang file PDF hoặc iCal.',
    demo_link: '/student-portal/schedule',
    display_order: 5,
    status: 'active'
  },
  {
    icon: 'person',
    title: 'Quản Lý Hồ Sơ Sinh Viên',
    description: 'Cập nhật thông tin cá nhân, xem học bạ, chứng chỉ, quyết định khen thưởng. Upload và lưu trữ các tài liệu quan trọng. Quản lý ảnh thẻ, thông tin liên hệ và địa chỉ.',
    demo_link: '/student-portal/profile',
    display_order: 6,
    status: 'active'
  },
  {
    icon: 'library_books',
    title: 'Thư Viện Tài Nguyên Học Tập',
    description: 'Kho tài liệu học tập phong phú với hàng nghìn giáo trình, slide bài giảng, đề thi mẫu và video hướng dẫn. Tìm kiếm theo môn học, ngành, từ khóa. Download miễn phí cho sinh viên.',
    demo_link: '/resources',
    display_order: 7,
    status: 'active'
  },
  {
    icon: 'school',
    title: 'Đăng Ký Môn Học Online',
    description: 'Đăng ký môn học trực tuyến, xem danh sách môn học khả dụng, lịch học và giảng viên. Kiểm tra điều kiện tiên quyết tự động. Xử lý nhanh chóng và xác nhận ngay lập tức.',
    demo_link: '/student-portal/course-registration',
    display_order: 8,
    status: 'coming_soon'
  },
  {
    icon: 'payment',
    title: 'Thanh Toán Học Phí Online',
    description: 'Thanh toán học phí trực tuyến qua thẻ ATM, ví điện tử (Momo, VNPay, ZaloPay). Xem lịch sử thanh toán, hóa đơn điện tử. Nhận thông báo khi đến hạn đóng học phí.',
    demo_link: null,
    display_order: 9,
    status: 'coming_soon'
  },
  {
    icon: 'forum',
    title: 'Diễn Đàn Sinh Viên',
    description: 'Không gian giao lưu, trao đổi kinh nghiệm học tập giữa sinh viên. Hỏi đáp về bài tập, chia sẻ tài liệu, tìm bạn học nhóm. Kết nối với senior, alumni và tìm mentor.',
    demo_link: null,
    display_order: 10,
    status: 'coming_soon'
  },
  {
    icon: 'work',
    title: 'Tìm Việc Làm Part-time',
    description: 'Tìm kiếm công việc part-time, thực tập phù hợp với sinh viên. Đăng CV, ứng tuyển trực tuyến. Kết nối với các doanh nghiệp đối tác của trường.',
    demo_link: null,
    display_order: 11,
    status: 'coming_soon'
  },
  {
    icon: 'notification_important',
    title: 'Thông Báo Quan Trọng',
    description: 'Nhận thông báo tức thì về lịch thi, thay đổi lịch học, sự kiện của trường. Đẩy thông báo qua app, email và SMS. Tùy chỉnh loại thông báo muốn nhận.',
    demo_link: '/student-portal/notifications',
    display_order: 12,
    status: 'active'
  }
];

// Hàm seed
async function seedFeatures() {
  try {
    await sequelize.authenticate();
    console.log('✅ Đã kết nối database thành công!');

    console.log('🌱 Đang seed dữ liệu Platform Features...');

    const query = `
      INSERT INTO platform_features (icon, title, description, demo_link, display_order, status)
      VALUES (?, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        description = VALUES(description),
        demo_link = VALUES(demo_link),
        display_order = VALUES(display_order),
        status = VALUES(status)
    `;

    let activeCount = 0;
    let comingSoonCount = 0;

    for (const feature of featuresData) {
      await sequelize.query(query, {
        replacements: [
          feature.icon,
          feature.title,
          feature.description,
          feature.demo_link,
          feature.display_order,
          feature.status
        ]
      });
      
      if (feature.status === 'active') activeCount++;
      else if (feature.status === 'coming_soon') comingSoonCount++;
      
      const statusLabel = feature.status === 'active' ? '✅' : '🔜';
      console.log(`  ${statusLabel} Đã seed: ${feature.title}`);
    }

    console.log('\n✅ Seed Platform Features hoàn thành!');
    console.log(`📊 Tổng số: ${featuresData.length} tính năng`);
    console.log(`  - Đang hoạt động: ${activeCount}`);
    console.log(`  - Sắp ra mắt: ${comingSoonCount}\n`);
  } catch (error) {
    console.error('❌ Lỗi khi seed Platform Features:', error.message);
    throw error;
  } finally {
    await sequelize.close();
  }
}

// Chạy nếu gọi trực tiếp
if (require.main === module) {
  seedFeatures()
    .then(() => process.exit(0))
    .catch(() => process.exit(1));
}

module.exports = seedFeatures;
