/**
 * Seed Partners Data
 * Dữ liệu đối tác doanh nghiệp của trường Đại học Nguyễn Tất Thành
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

// Dữ liệu đối tác
const partnersData = [
  {
    name: 'FPT Software',
    type: 'technology',
    logo_url: '/images/partners/fpt.png',
    website: 'https://www.fpt-software.com',
    description: 'Đối tác chiến lược trong đào tạo công nghệ thông tin, cung cấp cơ hội thực tập và việc làm cho sinh viên ngành CNTT. FPT hỗ trợ chương trình học bổng, workshop và đào tạo kỹ năng thực tế.',
    display_order: 1,
    status: 'active'
  },
  {
    name: 'Viettel Group',
    type: 'technology',
    logo_url: '/images/partners/viettel.png',
    website: 'https://vietteltelecom.vn',
    description: 'Hợp tác trong nghiên cứu viễn thông, an ninh mạng và IoT. Viettel tài trợ phòng lab, thiết bị và tuyển dụng sinh viên xuất sắc vào làm việc sau tốt nghiệp.',
    display_order: 2,
    status: 'active'
  },
  {
    name: 'VNG Corporation',
    type: 'technology',
    logo_url: '/images/partners/vng.png',
    website: 'https://www.vng.com.vn',
    description: 'Đối tác về game development, AI và digital entertainment. VNG cung cấp dự án thực tế cho sinh viên, tổ chức hackathon và tuyển dụng nhân tài trẻ.',
    display_order: 3,
    status: 'active'
  },
  {
    name: 'Samsung Vietnam',
    type: 'technology',
    logo_url: '/images/partners/samsung.png',
    website: 'https://www.samsung.com/vn',
    description: 'Hợp tác đào tạo về điện tử, phần cứng và công nghệ di động. Samsung tài trợ học bổng, thiết bị nghiên cứu và tuyển dụng kỹ sư.',
    display_order: 4,
    status: 'active'
  },
  {
    name: 'Microsoft Vietnam',
    type: 'technology',
    logo_url: '/images/partners/microsoft.png',
    website: 'https://www.microsoft.com/vi-vn',
    description: 'Đối tác cung cấp phần mềm, đào tạo chứng chỉ Microsoft và hỗ trợ nghiên cứu về cloud computing, AI. Sinh viên được truy cập miễn phí Azure, Office 365.',
    display_order: 5,
    status: 'active'
  },
  {
    name: 'Google Vietnam',
    type: 'technology',
    logo_url: '/images/partners/google.png',
    website: 'https://about.google',
    description: 'Hợp tác về machine learning, data science và digital marketing. Google tổ chức workshop, cung cấp cloud credits và tuyển dụng thực tập sinh.',
    display_order: 6,
    status: 'active'
  },
  {
    name: 'Grab Vietnam',
    type: 'startup',
    logo_url: '/images/partners/grab.png',
    website: 'https://www.grab.com/vn',
    description: 'Đối tác về logistics, fintech và digital transformation. Grab hỗ trợ startup, cung cấp case study thực tế và cơ hội việc làm cho sinh viên kinh tế.',
    display_order: 7,
    status: 'active'
  },
  {
    name: 'Shopee Vietnam',
    type: 'ecommerce',
    logo_url: '/images/partners/shopee.png',
    website: 'https://shopee.vn',
    description: 'Hợp tác về e-commerce, marketing và supply chain. Shopee tổ chức cuộc thi ý tưởng kinh doanh, tuyển dụng và đào tạo kỹ năng bán hàng online.',
    display_order: 8,
    status: 'active'
  },
  {
    name: 'Vietcombank',
    type: 'finance',
    logo_url: '/images/partners/vietcombank.png',
    website: 'https://www.vietcombank.com.vn',
    description: 'Đối tác về tài chính ngân hàng, fintech và quản trị rủi ro. Vietcombank tài trợ học bổng, tuyển dụng thực tập sinh và hỗ trợ nghiên cứu về blockchain.',
    display_order: 9,
    status: 'active'
  },
  {
    name: 'Vingroup',
    type: 'conglomerate',
    logo_url: '/images/partners/vingroup.png',
    website: 'https://www.vingroup.net',
    description: 'Hợp tác đa lĩnh vực: công nghệ, bất động sản, du lịch, giáo dục. Vingroup tuyển dụng sinh viên xuất sắc vào các công ty thành viên như VinFast, VinSmart, VinHomes.',
    display_order: 10,
    status: 'active'
  },
  {
    name: 'Momo E-Wallet',
    type: 'fintech',
    logo_url: '/images/partners/momo.png',
    website: 'https://www.momo.vn',
    description: 'Đối tác về ví điện tử, payment gateway và digital finance. Momo hỗ trợ nghiên cứu fintech, tổ chức hackathon và tuyển dụng developer.',
    display_order: 11,
    status: 'active'
  },
  {
    name: 'Tiki Corporation',
    type: 'ecommerce',
    logo_url: '/images/partners/tiki.png',
    website: 'https://tiki.vn',
    description: 'Hợp tác về e-commerce, data analytics và customer experience. Tiki cung cấp dự án thực tế, đào tạo kỹ năng và tuyển dụng nhân sự trẻ.',
    display_order: 12,
    status: 'active'
  }
];

// Hàm seed
async function seedPartners() {
  try {
    await sequelize.authenticate();
    console.log('✅ Đã kết nối database thành công!');

    console.log('🌱 Đang seed dữ liệu Partners...');

    const query = `
      INSERT INTO partners (name, type, logo_url, website, description, display_order, status)
      VALUES (?, ?, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        type = VALUES(type),
        logo_url = VALUES(logo_url),
        website = VALUES(website),
        description = VALUES(description),
        display_order = VALUES(display_order),
        status = VALUES(status)
    `;

    for (const partner of partnersData) {
      await sequelize.query(query, {
        replacements: [
          partner.name,
          partner.type,
          partner.logo_url,
          partner.website,
          partner.description,
          partner.display_order,
          partner.status
        ]
      });
      console.log(`  ✓ Đã seed: ${partner.name} (${partner.type})`);
    }

    console.log('\n✅ Seed Partners hoàn thành!');
    console.log(`📊 Tổng số: ${partnersData.length} đối tác\n`);
  } catch (error) {
    console.error('❌ Lỗi khi seed Partners:', error.message);
    throw error;
  } finally {
    await sequelize.close();
  }
}

// Chạy nếu gọi trực tiếp
if (require.main === module) {
  seedPartners()
    .then(() => process.exit(0))
    .catch(() => process.exit(1));
}

module.exports = seedPartners;
