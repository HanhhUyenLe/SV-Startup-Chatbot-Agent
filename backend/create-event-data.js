/**
 * ========================================
 * EVENT DATA SEEDER
 * Creates sample events for testing
 * ========================================
 */

const { sequelize } = require('./src/config/database');
const Event = require('./src/models/event.model');

async function seedEvents() {
  console.log('🌱 Starting Event Data Seeder...\n');

  try {
    // Connect to database
    await sequelize.authenticate();
    console.log('✅ Database connected\n');

    // Clear existing data
    console.log('▶ Clearing old events...');
    await Event.destroy({ where: {} });
    console.log('✓ Cleared\n');

    // Helper: calculate date from today
    const getDate = (daysFromNow) => {
      const date = new Date();
      date.setDate(date.getDate() + daysFromNow);
      return date.toISOString().split('T')[0];
    };

    // Create 8 diverse events
    const events = await Event.bulkCreate([
      // 1. Workshop - TOMORROW (URGENT)
      {
        title: 'Workshop: CV Writing & Interview Skills',
        description: 'Trang bị kỹ năng viết CV chuyên nghiệp và phỏng vấn thành công. Diễn giả từ các công ty hàng đầu sẽ hướng dẫn chi tiết và giải đáp thắc mắc.',
        category: 'workshop',
        organizer: 'Phòng Công tác sinh viên',
        speaker: 'Mr. Nguyễn Văn A - HR Manager FPT Software',
        location: 'Hội trường A - Tòa nhà Quản trị',
        event_date: getDate(1), // TOMORROW
        start_time: '14:00:00',
        end_time: '16:30:00',
        max_participants: 100,
        current_participants: 67,
        registration_deadline: new Date(Date.now() + 12 * 60 * 60 * 1000), // 12 hours from now
        status: 'upcoming',
        is_registration_required: true,
        benefits: JSON.stringify([
          'Nhận chứng nhận tham dự',
          'Tài liệu workshop chi tiết',
          'Cơ hội networking với HR các công ty'
        ]),
        requirements: 'Sinh viên năm 3, năm 4 hoặc chuẩn bị tốt nghiệp',
        contact_email: 'sinhvien@ntt.edu.vn',
        contact_phone: '0123456789'
      },

      // 2. Seminar - 5 days
      {
        title: 'Hội thảo: Artificial Intelligence trong Y tế',
        description: 'Tìm hiểu ứng dụng AI, Machine Learning trong chẩn đoán bệnh, y học cá nhân hóa và nghiên cứu y khoa.',
        category: 'seminar',
        organizer: 'Khoa Y - Khoa Công nghệ thông tin',
        speaker: 'TS. Trần Thị B - Chuyên gia AI y tế',
        location: 'Phòng Hội thảo 301 - Tòa Y',
        event_date: getDate(5),
        start_time: '09:00:00',
        end_time: '11:30:00',
        max_participants: 80,
        current_participants: 45,
        registration_deadline: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
        status: 'upcoming',
        is_registration_required: true,
        benefits: JSON.stringify([
          'Chứng nhận tham dự',
          'Slide bài giảng',
          'Tài liệu tham khảo'
        ]),
        requirements: 'Sinh viên Y khoa hoặc CNTT quan tâm AI',
        contact_email: 'khoa.y@ntt.edu.vn'
      },

      // 3. Career Fair - 10 days
      {
        title: 'Ngày hội việc làm NTT 2024',
        description: 'Gặp gỡ 50+ doanh nghiệp hàng đầu, cơ hội phỏng vấn trực tiếp, tìm việc làm part-time và full-time.',
        category: 'career_fair',
        organizer: 'Trung tâm Hỗ trợ sinh viên và Việc làm',
        speaker: null,
        location: 'Sân vận động NTT',
        event_date: getDate(10),
        start_time: '08:00:00',
        end_time: '17:00:00',
        max_participants: null, // Unlimited
        current_participants: 234,
        registration_deadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        status: 'upcoming',
        is_registration_required: true,
        benefits: JSON.stringify([
          'Phỏng vấn trực tiếp với nhà tuyển dụng',
          'Nhận quà tặng từ doanh nghiệp',
          'Tư vấn nghề nghiệp miễn phí'
        ]),
        contact_email: 'career@ntt.edu.vn',
        contact_phone: '0987654321'
      },

      // 4. Competition - FULL (no slots)
      {
        title: 'Cuộc thi Hackathon NTT 2024',
        description: '24 giờ coding marathon - Giải quyết thách thức thực tế từ doanh nghiệp. Giải thưởng tổng 50 triệu VNĐ.',
        category: 'competition',
        organizer: 'Khoa Công nghệ thông tin',
        speaker: 'Các mentor từ Google, Microsoft, FPT',
        location: 'LAB 401-405 - Tòa CNTT',
        event_date: getDate(14),
        start_time: '08:00:00',
        end_time: '08:00:00', // Next day
        max_participants: 60, // 12 teams x 5 members
        current_participants: 60, // FULL
        registration_deadline: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
        status: 'upcoming',
        is_registration_required: true,
        benefits: JSON.stringify([
          'Giải nhất: 20 triệu VNĐ',
          'Giải nhì: 15 triệu VNĐ',
          'Giải ba: 10 triệu VNĐ',
          'Chứng nhận tham dự',
          'Cơ hội thực tập tại doanh nghiệp'
        ]),
        requirements: 'Team 3-5 sinh viên, có kỹ năng lập trình',
        contact_email: 'hackathon@ntt.edu.vn'
      },

      // 5. Cultural event - 20 days
      {
        title: 'Đêm nhạc "Sinh viên với dân ca"',
        description: 'Chương trình văn nghệ truyền thống kết hợp hiện đại, thể hiện tài năng sinh viên NTT.',
        category: 'cultural',
        organizer: 'Đoàn thanh niên - Hội sinh viên',
        speaker: null,
        location: 'Nhà văn hóa sinh viên',
        event_date: getDate(20),
        start_time: '18:30:00',
        end_time: '21:00:00',
        max_participants: 300,
        current_participants: 156,
        registration_deadline: null, // No deadline
        status: 'upcoming',
        is_registration_required: false, // Open event
        benefits: JSON.stringify([
          'Miễn phí vào cửa',
          'Phần quà may mắn',
          'Buffet miễn phí'
        ]),
        contact_email: 'doantn@ntt.edu.vn'
      },

      // 6. Sports event - 25 days
      {
        title: 'Giải bóng đá Sinh viên NTT Cup 2024',
        description: 'Giải đấu bóng đá giao hữu giữa các khoa, thể hiện tinh thần đoàn kết và thể thao.',
        category: 'sports',
        organizer: 'Câu lạc bộ Thể thao NTT',
        speaker: null,
        location: 'Sân bóng NTT',
        event_date: getDate(25),
        start_time: '07:00:00',
        end_time: '12:00:00',
        max_participants: 200, // 16 teams x 12 players
        current_participants: 144,
        registration_deadline: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000),
        status: 'upcoming',
        is_registration_required: true,
        benefits: JSON.stringify([
          'Cúp vô địch',
          'Giải cá nhân: Vua phá lưới, Thủ môn xuất sắc',
          'Áo đấu miễn phí'
        ]),
        requirements: 'Team 7-12 thành viên, khỏe mạnh',
        contact_email: 'sports@ntt.edu.vn'
      },

      // 7. Volunteer activity - 30 days
      {
        title: 'Chiến dịch "Mùa hè xanh 2025"',
        description: 'Hoạt động tình nguyện tại vùng cao: Dạy học, khám bệnh, xây nhà tình thương.',
        category: 'volunteer',
        organizer: 'Đoàn thanh niên NTT',
        speaker: null,
        location: 'Huyện A - Tỉnh Sơn La',
        event_date: getDate(30),
        start_time: '06:00:00',
        end_time: '18:00:00',
        max_participants: 50,
        current_participants: 28,
        registration_deadline: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000),
        status: 'upcoming',
        is_registration_required: true,
        benefits: JSON.stringify([
          'Chứng nhận hoạt động tình nguyện',
          'Chi phí đi lại, ăn ở được hỗ trợ',
          'Kinh nghiệm xã hội quý báu'
        ]),
        requirements: 'Sinh viên khỏe mạnh, có tinh thần tình nguyện',
        contact_email: 'volunteer@ntt.edu.vn'
      },

      // 8. Orientation - 35 days
      {
        title: 'Định hướng nghề nghiệp: Con đường Data Science',
        description: 'Tư vấn lộ trình học tập, kỹ năng cần thiết và cơ hội việc làm trong lĩnh vực Data Science.',
        category: 'orientation',
        organizer: 'Khoa Công nghệ thông tin',
        speaker: 'Mr. Lê Văn C - Lead Data Scientist Viettel',
        location: 'Phòng 201 - Tòa CNTT',
        event_date: getDate(35),
        start_time: '15:00:00',
        end_time: '17:00:00',
        max_participants: 120,
        current_participants: 34,
        registration_deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        status: 'upcoming',
        is_registration_required: true,
        benefits: JSON.stringify([
          'Roadmap học tập chi tiết',
          'Tài liệu khóa học online',
          'Q&A trực tiếp'
        ]),
        requirements: 'Sinh viên CNTT hoặc chuyên ngành liên quan',
        contact_email: 'cntt@ntt.edu.vn'
      }
    ]);

    console.log(`✓ Created ${events.length} events\n`);

    // Display summary
    console.log('========================================');
    console.log('✅ EVENT DATA SEEDED!');
    console.log('========================================\n');

    console.log('📊 Summary:');
    const urgent = events.filter(e => {
      const days = Math.ceil((new Date(e.event_date) - new Date()) / (1000 * 60 * 60 * 24));
      return days <= 3;
    }).length;
    
    const full = events.filter(e => 
      e.max_participants && e.current_participants >= e.max_participants
    ).length;

    const noRegistration = events.filter(e => !e.is_registration_required).length;

    console.log(`   Total events: ${events.length}`);
    console.log(`   Upcoming: ${events.filter(e => e.status === 'upcoming').length}`);
    console.log(`   Urgent (≤3 days): ${urgent}`);
    console.log(`   Full: ${full}`);
    console.log(`   Open (no registration): ${noRegistration}`);
    console.log('');

    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  }
}

seedEvents();
