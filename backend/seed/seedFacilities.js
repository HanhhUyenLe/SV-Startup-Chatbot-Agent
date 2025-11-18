/**
 * Seed Facilities Data
 * Dữ liệu cơ sở vật chất trường Đại học Nguyễn Tất Thành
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

// Dữ liệu cơ sở vật chất
const facilitiesData = [
  {
    name: 'Thư viện hiện đại',
    icon: 'library_books',
    description: 'Thư viện với hơn 100,000 đầu sách và tài liệu điện tử, phục vụ nhu cầu học tập và nghiên cứu của sinh viên. Trang bị hệ thống quản lý thư viện tự động, phòng đọc yên tĩnh, khu vực làm việc nhóm và truy cập miễn phí các cơ sở dữ liệu học thuật quốc tế.',
    photo_url: '/images/facilities/library.jpg',
    display_order: 1,
    status: 'active'
  },
  {
    name: 'Phòng Lab Công nghệ Thông tin',
    icon: 'computer',
    description: 'Hệ thống phòng lab với hơn 500 máy tính cấu hình cao, phục vụ thực hành lập trình, thiết kế đồ họa, và phát triển phần mềm. Trang bị phần mềm chuyên dụng, hệ thống mạng tốc độ cao và không gian làm việc thoải mái cho sinh viên.',
    photo_url: '/images/facilities/computer-lab.jpg',
    display_order: 2,
    status: 'active'
  },
  {
    name: 'Phòng thí nghiệm Khoa học',
    icon: 'science',
    description: 'Phòng thí nghiệm được trang bị đầy đủ thiết bị hiện đại cho các ngành Hóa học, Sinh học, Vật lý. Đáp ứng nhu cầu thực hành và nghiên cứu khoa học của sinh viên và giảng viên. Tuân thủ nghiêm ngặt các tiêu chuẩn an toàn phòng thí nghiệm.',
    photo_url: '/images/facilities/science-lab.jpg',
    display_order: 3,
    status: 'active'
  },
  {
    name: 'Căng tin và Khu ẩm thực',
    icon: 'restaurant',
    description: 'Căng tin rộng rãi phục vụ đa dạng món ăn với giá sinh viên. Khu vực ẩm thực sạch sẽ, thoáng mát với nhiều lựa chọn từ món Việt truyền thống đến đồ ăn nhanh. Đảm bảo vệ sinh an toàn thực phẩm và giá cả hợp lý.',
    photo_url: '/images/facilities/canteen.jpg',
    display_order: 4,
    status: 'active'
  },
  {
    name: 'Sân thể thao đa năng',
    icon: 'sports_soccer',
    description: 'Sân bóng đá, bóng rổ, bóng chuyền, cầu lông và khu tập gym hiện đại. Tổ chức các giải thể thao, hoạt động ngoại khóa và rèn luyện sức khỏe cho sinh viên. Không gian mở, thoáng đãng, phục vụ miễn phí cho sinh viên trong trường.',
    photo_url: '/images/facilities/sports-field.jpg',
    display_order: 5,
    status: 'active'
  },
  {
    name: 'Ký túc xá sinh viên',
    icon: 'apartment',
    description: 'Ký túc xá hiện đại với phòng ở 4-6 người, đầy đủ tiện nghi: giường, tủ, bàn học, điều hòa, wifi miễn phí. An ninh 24/7, khu vực giặt là, phòng sinh hoạt chung. Giá thuê hợp lý, ưu tiên sinh viên xa nhà và hoàn cảnh khó khăn.',
    photo_url: '/images/facilities/dormitory.jpg',
    display_order: 6,
    status: 'active'
  }
];

// Hàm seed
async function seedFacilities() {
  try {
    await sequelize.authenticate();
    console.log('✅ Đã kết nối database thành công!');

    console.log('🌱 Đang seed dữ liệu Facilities...');

    const query = `
      INSERT INTO facilities (name, icon, description, photo_url, display_order, status)
      VALUES (?, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        icon = VALUES(icon),
        description = VALUES(description),
        photo_url = VALUES(photo_url),
        display_order = VALUES(display_order),
        status = VALUES(status)
    `;

    for (const facility of facilitiesData) {
      await sequelize.query(query, {
        replacements: [
          facility.name,
          facility.icon,
          facility.description,
          facility.photo_url,
          facility.display_order,
          facility.status
        ]
      });
      console.log(`  ✓ Đã seed: ${facility.name}`);
    }

    console.log('\n✅ Seed Facilities hoàn thành!');
    console.log(`📊 Tổng số: ${facilitiesData.length} cơ sở vật chất\n`);
  } catch (error) {
    console.error('❌ Lỗi khi seed Facilities:', error.message);
    throw error;
  } finally {
    await sequelize.close();
  }
}

// Chạy nếu gọi trực tiếp
if (require.main === module) {
  seedFacilities()
    .then(() => process.exit(0))
    .catch(() => process.exit(1));
}

module.exports = seedFacilities;
