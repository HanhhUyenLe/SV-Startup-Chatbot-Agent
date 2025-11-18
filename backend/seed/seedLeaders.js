/**
 * Seed Leaders Data
 * Dữ liệu ban lãnh đạo trường Đại học Nguyễn Tất Thành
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

// Dữ liệu lãnh đạo
const leadersData = [
  {
    name: 'PGS.TS Nguyễn Văn Anh',
    position: 'Hiệu trưởng',
    bio: 'PGS.TS Nguyễn Văn Anh tốt nghiệp Tiến sĩ chuyên ngành Quản trị Kinh doanh tại Đại học Kinh tế TP.HCM. Ông có hơn 25 năm kinh nghiệm trong lĩnh vực giáo dục đại học và đã giữ nhiều vị trí lãnh đạo quan trọng. Dưới sự lãnh đạo của PGS.TS Nguyễn Văn Anh, trường đã đạt được nhiều thành tựu trong công tác đào tạo và nghiên cứu khoa học.',
    photo_url: '/images/leaders/hieu-truong.jpg',
    display_order: 1,
    status: 'active'
  },
  {
    name: 'TS. Trần Thị Bích Ngọc',
    position: 'Phó Hiệu trưởng phụ trách Đào tạo',
    bio: 'TS. Trần Thị Bích Ngọc tốt nghiệp Tiến sĩ chuyên ngành Giáo dục học tại Đại học Sư phạm TP.HCM. Bà có kinh nghiệm sâu rộng về phát triển chương trình đào tạo, đảm bảo chất lượng và hợp tác quốc tế. Bà đã chủ trì nhiều dự án cải tiến chương trình học, ứng dụng công nghệ vào giảng dạy.',
    photo_url: '/images/leaders/pho-hieu-truong-dao-tao.jpg',
    display_order: 2,
    status: 'active'
  },
  {
    name: 'PGS.TS Lê Văn Cường',
    position: 'Phó Hiệu trưởng phụ trách Nghiên cứu Khoa học',
    bio: 'PGS.TS Lê Văn Cường tốt nghiệp Tiến sĩ chuyên ngành Công nghệ Thông tin tại Đại học Bách Khoa TP.HCM. Ông đã công bố hơn 50 bài báo quốc tế và chủ nhiệm nhiều đề tài nghiên cứu cấp nhà nước. Ông là chuyên gia hàng đầu về trí tuệ nhân tạo và học máy, góp phần thúc đẩy hoạt động nghiên cứu của trường.',
    photo_url: '/images/leaders/pho-hieu-truong-nghien-cuu.jpg',
    display_order: 3,
    status: 'active'
  }
];

// Hàm seed
async function seedLeaders() {
  try {
    await sequelize.authenticate();
    console.log('✅ Đã kết nối database thành công!');

    console.log('🌱 Đang seed dữ liệu Leaders...');

    const query = `
      INSERT INTO leaders (name, position, bio, photo_url, display_order, status)
      VALUES (?, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        position = VALUES(position),
        bio = VALUES(bio),
        photo_url = VALUES(photo_url),
        display_order = VALUES(display_order),
        status = VALUES(status)
    `;

    for (const leader of leadersData) {
      await sequelize.query(query, {
        replacements: [
          leader.name,
          leader.position,
          leader.bio,
          leader.photo_url,
          leader.display_order,
          leader.status
        ]
      });
      console.log(`  ✓ Đã seed: ${leader.name} - ${leader.position}`);
    }

    console.log('\n✅ Seed Leaders hoàn thành!');
    console.log(`📊 Tổng số: ${leadersData.length} lãnh đạo\n`);
  } catch (error) {
    console.error('❌ Lỗi khi seed Leaders:', error.message);
    throw error;
  } finally {
    await sequelize.close();
  }
}

// Chạy nếu gọi trực tiếp
if (require.main === module) {
  seedLeaders()
    .then(() => process.exit(0))
    .catch(() => process.exit(1));
}

module.exports = seedLeaders;
