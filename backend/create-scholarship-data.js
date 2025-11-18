/**
 * ========================================
 * SCHOLARSHIP DATA SEEDER
 * Tạo học bổng mẫu
 * ========================================
 */

const { sequelize } = require('./src/config/database');
const { Scholarship } = require('./src/models');

const addDays = (date, days) => {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
};

const TODAY = new Date();

async function seedScholarships() {
  console.log('🌱 Starting Scholarship Data Seeder...\n');

  try {
    await sequelize.authenticate();
    console.log('✅ Database connected\n');

    // Clear existing
    console.log('▶ Clearing old scholarships...');
    await Scholarship.destroy({ where: {} });
    console.log('✓ Cleared\n');

    const scholarships = [
      // OPEN - Merit scholarship
      {
        name: 'Học bổng khuyến khích học tập HK1/2024',
        description: 'Dành cho sinh viên có kết quả học tập xuất sắc trong học kỳ. GPA từ 3.5 trở lên.',
        amount: 5000000,
        type: 'merit',
        provider: 'Trường ĐH Nguyễn Tất Thành',
        eligibility: JSON.stringify({
          min_gpa: 3.5,
          no_failed_courses: true,
          good_conduct: true
        }),
        min_gpa: 3.50,
        max_recipients: 50,
        current_recipients: 32,
        semester: 'HK1',
        academic_year: 2024,
        start_date: addDays(TODAY, -10),
        end_date: addDays(TODAY, 20), // 20 days left
        announcement_date: addDays(TODAY, 30),
        status: 'open',
        required_documents: JSON.stringify([
          'Bảng điểm học kỳ gần nhất',
          'Đơn xin học bổng',
          'Thư giới thiệu từ giảng viên'
        ]),
        contact_email: 'scholarship@ntt.edu.vn',
        contact_phone: '0283 1234567'
      },

      // URGENT - Deadline 5 days
      {
        name: 'Học bổng tài năng công nghệ 2024',
        description: 'Học bổng dành cho sinh viên có thành tích xuất sắc trong lĩnh vực công nghệ, lập trình, AI.',
        amount: 10000000,
        type: 'talent',
        provider: 'Tập đoàn FPT',
        eligibility: JSON.stringify({
          major: ['CNTT', 'KTPM', 'KHMT'],
          projects: 'Có dự án công nghệ nổi bật',
          competitions: 'Tham gia cuộc thi lập trình'
        }),
        min_gpa: 3.00,
        max_recipients: 10,
        current_recipients: 7,
        semester: 'HK1',
        academic_year: 2024,
        start_date: addDays(TODAY, -25),
        end_date: addDays(TODAY, 5), // URGENT - 5 days left
        announcement_date: addDays(TODAY, 15),
        status: 'open',
        required_documents: JSON.stringify([
          'Portfolio dự án',
          'Bằng chứng tham gia cuộc thi',
          'Thư động cơ (tiếng Anh)',
          'CV cá nhân'
        ]),
        contact_email: 'fptscholarship@fpt.com.vn',
        contact_phone: '1900 636688'
      },

      // FULL - No slots left
      {
        name: 'Học bổng Thể thao 2024',
        description: 'Dành cho vận động viên thể thao có thành tích xuất sắc ở các giải thi đấu.',
        amount: 7000000,
        type: 'sports',
        provider: 'Phòng Công tác sinh viên',
        eligibility: JSON.stringify({
          achievements: 'Huy chương cấp thành phố trở lên',
          training_commitment: true
        }),
        min_gpa: 2.50,
        max_recipients: 5,
        current_recipients: 5, // FULL
        semester: 'HK1',
        academic_year: 2024,
        start_date: addDays(TODAY, -15),
        end_date: addDays(TODAY, 10),
        announcement_date: addDays(TODAY, 20),
        status: 'open',
        required_documents: JSON.stringify([
          'Giấy chứng nhận thành tích',
          'Đơn xin học bổng',
          'Cam kết tham gia đại diện trường'
        ]),
        contact_email: 'sports@ntt.edu.vn'
      },

      // NEED-BASED
      {
        name: 'Học bổng chính sách xã hội 2024',
        description: 'Hỗ trợ sinh viên có hoàn cảnh khó khăn, con em gia đình chính sách, vùng sâu vùng xa.',
        amount: 3000000,
        type: 'need_based',
        provider: 'Nhà nước & Nhà trường',
        eligibility: JSON.stringify({
          family_income: '<= 15 triệu/tháng',
          household_certificate: true,
          local_authority_confirmation: true
        }),
        min_gpa: 2.00,
        max_recipients: 100,
        current_recipients: 45,
        semester: 'HK1',
        academic_year: 2024,
        start_date: addDays(TODAY, -5),
        end_date: addDays(TODAY, 25),
        announcement_date: addDays(TODAY, 35),
        status: 'open',
        required_documents: JSON.stringify([
          'Giấy xác nhận thu nhập gia đình',
          'Sổ hộ khẩu',
          'Giấy xác nhận của UBND xã/phường',
          'Đơn xin học bổng'
        ]),
        contact_email: 'csvc@ntt.edu.vn',
        contact_phone: '0283 7654321'
      },

      // UPCOMING
      {
        name: 'Học bổng toàn phần năm 2025',
        description: 'Học bổng toàn phần dành cho sinh viên xuất sắc nhất. Miễn 100% học phí + hỗ trợ sinh hoạt.',
        amount: 50000000,
        type: 'full',
        provider: 'Hội đồng trường',
        eligibility: JSON.stringify({
          min_gpa: 3.80,
          top_student: true,
          leadership: 'Tham gia BCH Đoàn/Hội',
          community_service: true
        }),
        min_gpa: 3.80,
        max_recipients: 3,
        current_recipients: 0,
        semester: 'HK2',
        academic_year: 2024,
        start_date: addDays(TODAY, 30),
        end_date: addDays(TODAY, 60),
        announcement_date: addDays(TODAY, 80),
        status: 'upcoming',
        required_documents: JSON.stringify([
          'Hồ sơ thành tích toàn diện',
          'Bảng điểm tích lũy',
          '3 thư giới thiệu',
          'Kế hoạch phát triển bản thân',
          'Video phỏng vấn (3 phút)'
        ]),
        contact_email: 'fullscholarship@ntt.edu.vn'
      },

      // RESEARCH
      {
        name: 'Học bổng nghiên cứu khoa học 2024',
        description: 'Hỗ trợ sinh viên có đề tài nghiên cứu khoa học chất lượng.',
        amount: 8000000,
        type: 'research',
        provider: 'Phòng NCKH',
        eligibility: JSON.stringify({
          research_proposal: true,
          advisor_approval: true,
          publication_potential: true
        }),
        min_gpa: 3.20,
        max_recipients: 15,
        current_recipients: 8,
        semester: 'HK1',
        academic_year: 2024,
        start_date: addDays(TODAY, -7),
        end_date: addDays(TODAY, 14),
        announcement_date: addDays(TODAY, 25),
        status: 'open',
        required_documents: JSON.stringify([
          'Đề cương nghiên cứu',
          'Thư cam kết của GVHD',
          'Bảng điểm',
          'CV nghiên cứu (nếu có)'
        ]),
        contact_email: 'nckh@ntt.edu.vn'
      }
    ];

    const created = await Scholarship.bulkCreate(scholarships);
    console.log(`✓ Created ${created.length} scholarships\n`);

    console.log('========================================');
    console.log('✅ SCHOLARSHIP DATA SEEDED!');
    console.log('========================================\n');

    console.log('📊 Summary:');
    console.log(`   Total scholarships: ${created.length}`);
    console.log(`   Open: ${scholarships.filter(s => s.status === 'open').length}`);
    console.log(`   Upcoming: ${scholarships.filter(s => s.status === 'upcoming').length}`);
    console.log(`   Urgent (≤7 days): 1`);
    console.log(`   Full: 1\n`);

  } catch (error) {
    console.error('❌ ERROR:', error);
    process.exit(1);
  } finally {
    await sequelize.close();
  }
}

seedScholarships();
