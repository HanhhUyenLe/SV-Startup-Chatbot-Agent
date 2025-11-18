/**
 * Seed Resources Data
 * Dữ liệu tài nguyên học tập cho sinh viên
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

// Dữ liệu tài nguyên học tập
const resourcesData = [
  // Documents - Tài liệu học tập
  {
    title: 'Giáo trình Lập trình C++ cơ bản',
    description: 'Tài liệu học tập môn Lập trình hướng đối tượng với C++, bao gồm lý thuyết và bài tập thực hành.',
    type: 'document',
    category: 'programming',
    url: '/documents/cpp-basic.pdf',
    thumbnail_url: '/images/resources/cpp-book.jpg',
    file_size: '5.2 MB',
    downloads: 1250,
    major_id: 1, // Công nghệ Thông tin
    status: 'active'
  },
  {
    title: 'Slide bài giảng Cấu trúc dữ liệu và Giải thuật',
    description: 'Bộ slide đầy đủ cho môn Cấu trúc dữ liệu và Giải thuật, bao gồm các thuật toán sắp xếp, tìm kiếm, đồ thị.',
    type: 'document',
    category: 'algorithms',
    url: '/documents/data-structures.pdf',
    thumbnail_url: '/images/resources/ds-slide.jpg',
    file_size: '8.7 MB',
    downloads: 980,
    major_id: 1,
    status: 'active'
  },
  {
    title: 'Tài liệu Quản trị Học - Philip Kotler',
    description: 'Giáo trình Marketing Management của Philip Kotler, phiên bản tiếng Việt, dành cho sinh viên ngành Quản trị.',
    type: 'document',
    category: 'marketing',
    url: '/documents/marketing-kotler.pdf',
    thumbnail_url: '/images/resources/kotler.jpg',
    file_size: '12.4 MB',
    downloads: 1540,
    major_id: 2, // Quản trị Kinh doanh
    status: 'active'
  },
  {
    title: 'Bài giảng Kế toán Tài chính',
    description: 'Tài liệu chi tiết về Kế toán Tài chính, bao gồm nguyên tắc kế toán, báo cáo tài chính và phân tích.',
    type: 'document',
    category: 'accounting',
    url: '/documents/accounting-financial.pdf',
    thumbnail_url: '/images/resources/accounting.jpg',
    file_size: '6.8 MB',
    downloads: 870,
    major_id: 3, // Kế toán
    status: 'active'
  },
  {
    title: 'Đề cương ôn tập Luật Dân sự',
    description: 'Đề cương tổng hợp kiến thức Luật Dân sự, bao gồm các tình huống thực tế và đáp án chi tiết.',
    type: 'document',
    category: 'law',
    url: '/documents/civil-law-review.pdf',
    thumbnail_url: '/images/resources/law.jpg',
    file_size: '4.2 MB',
    downloads: 650,
    major_id: 8, // Luật Kinh tế
    status: 'active'
  },

  // Videos - Video học tập
  {
    title: 'Video hướng dẫn lập trình Java Swing',
    description: 'Series video hướng dẫn xây dựng giao diện desktop với Java Swing, từ cơ bản đến nâng cao.',
    type: 'video',
    category: 'programming',
    url: 'https://www.youtube.com/playlist?list=PLxxxxxx',
    thumbnail_url: '/images/resources/java-swing.jpg',
    file_size: null,
    downloads: 2340,
    major_id: 1,
    status: 'active'
  },
  {
    title: 'Khóa học thiết kế đồ họa với Adobe Photoshop',
    description: 'Video series hướng dẫn sử dụng Photoshop cho người mới bắt đầu, các kỹ thuật chỉnh sửa ảnh chuyên nghiệp.',
    type: 'video',
    category: 'design',
    url: 'https://www.youtube.com/playlist?list=PLyyyyyy',
    thumbnail_url: '/images/resources/photoshop.jpg',
    file_size: null,
    downloads: 1890,
    major_id: 4, // Thiết kế Đồ họa
    status: 'active'
  },
  {
    title: 'Video phân tích báo cáo tài chính doanh nghiệp',
    description: 'Hướng dẫn phân tích các chỉ số tài chính, đọc báo cáo tài chính và đánh giá hiệu quả hoạt động doanh nghiệp.',
    type: 'video',
    category: 'finance',
    url: 'https://www.youtube.com/watch?v=zzzzzzz',
    thumbnail_url: '/images/resources/financial-analysis.jpg',
    file_size: null,
    downloads: 1120,
    major_id: 6, // Tài chính - Ngân hàng
    status: 'active'
  },

  // Links - Tài nguyên trực tuyến
  {
    title: 'W3Schools - Học HTML, CSS, JavaScript',
    description: 'Nền tảng học lập trình web miễn phí, bao gồm hướng dẫn chi tiết và bài tập thực hành.',
    type: 'link',
    category: 'web-development',
    url: 'https://www.w3schools.com',
    thumbnail_url: '/images/resources/w3schools.jpg',
    file_size: null,
    downloads: 3200,
    major_id: 1,
    status: 'active'
  },
  {
    title: 'GitHub Student Developer Pack',
    description: 'Gói công cụ phát triển miễn phí cho sinh viên, bao gồm GitHub Pro, Heroku, DigitalOcean và nhiều hơn nữa.',
    type: 'link',
    category: 'tools',
    url: 'https://education.github.com/pack',
    thumbnail_url: '/images/resources/github-student.jpg',
    file_size: null,
    downloads: 2890,
    major_id: 1,
    status: 'active'
  },
  {
    title: 'Coursera - Khóa học trực tuyến miễn phí',
    description: 'Nền tảng học trực tuyến với hàng nghìn khóa học từ các trường đại học hàng đầu thế giới.',
    type: 'link',
    category: 'online-courses',
    url: 'https://www.coursera.org',
    thumbnail_url: '/images/resources/coursera.jpg',
    file_size: null,
    downloads: 2150,
    major_id: null, // Tất cả ngành
    status: 'active'
  },
  {
    title: 'Thư viện số EBSCO',
    description: 'Truy cập miễn phí cơ sở dữ liệu học thuật EBSCO với hàng triệu bài báo khoa học và sách điện tử.',
    type: 'link',
    category: 'research',
    url: 'https://search.ebscohost.com',
    thumbnail_url: '/images/resources/ebsco.jpg',
    file_size: null,
    downloads: 1650,
    major_id: null,
    status: 'active'
  },

  // Tools - Công cụ học tập
  {
    title: 'Visual Studio Code - IDE miễn phí',
    description: 'Môi trường phát triển mã nguồn mở mạnh mẽ, hỗ trợ nhiều ngôn ngữ lập trình và extensions.',
    type: 'tool',
    category: 'development',
    url: 'https://code.visualstudio.com/download',
    thumbnail_url: '/images/resources/vscode.jpg',
    file_size: '95 MB',
    downloads: 4200,
    major_id: 1,
    status: 'active'
  },
  {
    title: 'Microsoft Office 365 cho sinh viên',
    description: 'Bộ công cụ văn phòng miễn phí cho sinh viên, bao gồm Word, Excel, PowerPoint, Teams.',
    type: 'tool',
    category: 'productivity',
    url: 'https://www.microsoft.com/en-us/education/products/office',
    thumbnail_url: '/images/resources/office365.jpg',
    file_size: '2.5 GB',
    downloads: 5800,
    major_id: null,
    status: 'active'
  },
  {
    title: 'Grammarly - Kiểm tra ngữ pháp tiếng Anh',
    description: 'Công cụ kiểm tra và sửa lỗi ngữ pháp, chính tả tiếng Anh tự động, hỗ trợ viết báo cáo chuyên nghiệp.',
    type: 'tool',
    category: 'writing',
    url: 'https://www.grammarly.com',
    thumbnail_url: '/images/resources/grammarly.jpg',
    file_size: null,
    downloads: 3100,
    major_id: null,
    status: 'active'
  },
  {
    title: 'Notion - Quản lý ghi chú và dự án',
    description: 'Ứng dụng quản lý ghi chú, lịch học, dự án nhóm và tổ chức công việc hiệu quả cho sinh viên.',
    type: 'tool',
    category: 'productivity',
    url: 'https://www.notion.so/students',
    thumbnail_url: '/images/resources/notion.jpg',
    file_size: null,
    downloads: 2780,
    major_id: null,
    status: 'active'
  },
  {
    title: 'Canva - Thiết kế đồ họa online',
    description: 'Công cụ thiết kế đồ họa trực tuyến với hàng nghìn template, miễn phí cho sinh viên.',
    type: 'tool',
    category: 'design',
    url: 'https://www.canva.com/education',
    thumbnail_url: '/images/resources/canva.jpg',
    file_size: null,
    downloads: 3450,
    major_id: 4,
    status: 'active'
  },
  {
    title: 'Trello - Quản lý công việc theo Kanban',
    description: 'Ứng dụng quản lý task, dự án nhóm theo phương pháp Kanban, dễ sử dụng và trực quan.',
    type: 'tool',
    category: 'productivity',
    url: 'https://trello.com',
    thumbnail_url: '/images/resources/trello.jpg',
    file_size: null,
    downloads: 2540,
    major_id: null,
    status: 'active'
  },
  {
    title: 'Figma - Thiết kế giao diện UI/UX',
    description: 'Công cụ thiết kế giao diện chuyên nghiệp, làm việc nhóm real-time, miễn phí cho sinh viên.',
    type: 'tool',
    category: 'design',
    url: 'https://www.figma.com/education',
    thumbnail_url: '/images/resources/figma.jpg',
    file_size: null,
    downloads: 1980,
    major_id: 4,
    status: 'active'
  },
  {
    title: 'Postman - Test API',
    description: 'Công cụ test và phát triển API, hỗ trợ các phương thức HTTP, authentication và automation.',
    type: 'tool',
    category: 'development',
    url: 'https://www.postman.com/downloads',
    thumbnail_url: '/images/resources/postman.jpg',
    file_size: '150 MB',
    downloads: 1670,
    major_id: 1,
    status: 'active'
  },
  {
    title: 'Excel Templates - Mẫu báo cáo tài chính',
    description: 'Bộ template Excel cho báo cáo tài chính, kế toán, phân tích kinh doanh và quản lý ngân sách.',
    type: 'document',
    category: 'templates',
    url: '/documents/excel-templates.zip',
    thumbnail_url: '/images/resources/excel-templates.jpg',
    file_size: '8.5 MB',
    downloads: 2340,
    major_id: 3,
    status: 'active'
  },
  {
    title: 'Đề thi mẫu các môn chuyên ngành',
    description: 'Bộ sưu tập đề thi mẫu và đáp án chi tiết các môn chuyên ngành, giúp sinh viên ôn tập hiệu quả.',
    type: 'document',
    category: 'exam-prep',
    url: '/documents/sample-exams.pdf',
    thumbnail_url: '/images/resources/exam-prep.jpg',
    file_size: '15.2 MB',
    downloads: 3890,
    major_id: null,
    status: 'active'
  },
  {
    title: 'Hướng dẫn viết Luận văn Tốt nghiệp',
    description: 'Tài liệu hướng dẫn chi tiết cách viết luận văn tốt nghiệp, bao gồm format, trích dẫn và cấu trúc.',
    type: 'document',
    category: 'thesis',
    url: '/documents/thesis-guide.pdf',
    thumbnail_url: '/images/resources/thesis.jpg',
    file_size: '3.8 MB',
    downloads: 2670,
    major_id: null,
    status: 'active'
  }
];

// Hàm seed
async function seedResources() {
  try {
    await sequelize.authenticate();
    console.log('✅ Đã kết nối database thành công!');

    console.log('🌱 Đang seed dữ liệu Resources...');

    const query = `
      INSERT INTO resources (title, description, type, category, url, thumbnail_url, file_size, downloads, major_id, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        description = VALUES(description),
        type = VALUES(type),
        category = VALUES(category),
        url = VALUES(url),
        thumbnail_url = VALUES(thumbnail_url),
        file_size = VALUES(file_size),
        downloads = VALUES(downloads),
        major_id = VALUES(major_id),
        status = VALUES(status)
    `;

    let documentCount = 0;
    let videoCount = 0;
    let linkCount = 0;
    let toolCount = 0;

    for (const resource of resourcesData) {
      await sequelize.query(query, {
        replacements: [
          resource.title,
          resource.description,
          resource.type,
          resource.category,
          resource.url,
          resource.thumbnail_url,
          resource.file_size,
          resource.downloads,
          resource.major_id,
          resource.status
        ]
      });
      
      if (resource.type === 'document') documentCount++;
      else if (resource.type === 'video') videoCount++;
      else if (resource.type === 'link') linkCount++;
      else if (resource.type === 'tool') toolCount++;
      
      console.log(`  ✓ Đã seed: [${resource.type.toUpperCase()}] ${resource.title}`);
    }

    console.log('\n✅ Seed Resources hoàn thành!');
    console.log(`📊 Tổng số: ${resourcesData.length} tài nguyên`);
    console.log(`  - Documents: ${documentCount}`);
    console.log(`  - Videos: ${videoCount}`);
    console.log(`  - Links: ${linkCount}`);
    console.log(`  - Tools: ${toolCount}\n`);
  } catch (error) {
    console.error('❌ Lỗi khi seed Resources:', error.message);
    throw error;
  } finally {
    await sequelize.close();
  }
}

// Chạy nếu gọi trực tiếp
if (require.main === module) {
  seedResources()
    .then(() => process.exit(0))
    .catch(() => process.exit(1));
}

module.exports = seedResources;
