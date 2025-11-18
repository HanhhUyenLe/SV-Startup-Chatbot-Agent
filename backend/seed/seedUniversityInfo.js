/**
 * Seed University Info
 * Dữ liệu thông tin trường đại học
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

const seedUniversityInfo = async () => {
  try {
    await sequelize.authenticate();
    console.log('✅ Đã kết nối database thành công!');

    console.log('🌱 Đang seed dữ liệu University Info...');

  const universityData = [
    {
      key_name: 'about_description',
      value: 'Trường Đại học Nguyễn Tất Thành được thành lập năm 1995, là một trong những trường đại học tư thục hàng đầu tại TP.HCM. Với phương châm "Đào tạo nguồn nhân lực chất lượng cao, đáp ứng nhu cầu xã hội", nhà trường không ngừng nâng cao chất lượng giảng dạy và nghiên cứu khoa học.',
      data_type: 'text'
    },
    {
      key_name: 'mission',
      value: 'Đào tạo nguồn nhân lực chất lượng cao, đáp ứng nhu cầu phát triển kinh tế - xã hội; Nghiên cứu khoa học và chuyển giao công nghệ; Phục vụ cộng đồng và đóng góp vào sự phát triển bền vững của đất nước.',
      data_type: 'text'
    },
    {
      key_name: 'vision',
      value: 'Trở thành trường đại học đa ngành, đa lĩnh vực, có chất lượng đào tạo và nghiên cứu khoa học đạt tiêu chuẩn quốc tế, góp phần quan trọng vào sự phát triển kinh tế - xã hội của khu vực và đất nước.',
      data_type: 'text'
    },
    {
      key_name: 'history',
      value: 'Trường Đại học Nguyễn Tất Thành được thành lập theo Quyết định số 998/QĐ-TTg ngày 24/08/1995 của Thủ tướng Chính phủ. Từ một trường quy mô nhỏ với vài trăm sinh viên, đến nay nhà trường đã phát triển mạnh mẽ với hơn 50,000 sinh viên đang theo học tại 8 khoa, 30+ chương trình đào tạo.',
      data_type: 'text'
    },
    {
      key_name: 'founded_year',
      value: '1995',
      data_type: 'number'
    },
    {
      key_name: 'total_graduates',
      value: '50000',
      data_type: 'number'
    },
    {
      key_name: 'contact_address',
      value: '300A Nguyễn Tất Thành, Phường 13, Quận 4, TP. Hồ Chí Minh',
      data_type: 'text'
    },
    {
      key_name: 'contact_phone',
      value: '028 3940 1234',
      data_type: 'text'
    },
    {
      key_name: 'contact_email',
      value: 'info@ntt.edu.vn',
      data_type: 'text'
    },
    {
      key_name: 'total_students',
      value: '50000',
      data_type: 'number'
    },
    {
      key_name: 'total_programs',
      value: '30',
      data_type: 'number'
    },
    {
      key_name: 'total_faculties',
      value: '8',
      data_type: 'number'
    },
    {
      key_name: 'employment_rate',
      value: '95',
      data_type: 'number'
    },
    {
      key_name: 'international_partners',
      value: '25',
      data_type: 'number'
    }
  ];

  const query = `
    INSERT INTO university_info (key_name, value, data_type)
    VALUES (?, ?, ?)
    ON DUPLICATE KEY UPDATE value = VALUES(value), data_type = VALUES(data_type)
  `;

  for (const item of universityData) {
    await sequelize.query(query, {
      replacements: [item.key_name, item.value, item.data_type]
    });
    console.log(`  ✓ Đã seed: ${item.key_name}`);
  }

  console.log('\n✅ Seed University Info hoàn thành!');
  console.log(`📊 Tổng số: ${universityData.length} items\n`);
  } catch (error) {
    console.error('❌ Lỗi khi seed University Info:', error.message);
    throw error;
  } finally {
    await sequelize.close();
  }
};

// Run if called directly
if (require.main === module) {
  seedUniversityInfo()
    .then(() => process.exit(0))
    .catch(() => process.exit(1));
}

module.exports = seedUniversityInfo;
