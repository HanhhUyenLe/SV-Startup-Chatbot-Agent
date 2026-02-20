const { Sequelize } = require('sequelize');
require('dotenv').config();

// Create database connection
const sequelize = new Sequelize(
  process.env.DB_NAME || 'ntt_student_support',
  process.env.DB_USER || 'root',
  process.env.DB_PASSWORD || '',
  {
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 3306,
    dialect: 'mysql',
    logging: false
  }
);

async function assignInstructorToSchedules() {
  try {
    console.log('📚 Bắt đầu gán giảng viên cho schedules...');

    // Kiểm tra có instructor nào không
    const [instructors] = await sequelize.query('SELECT * FROM instructors LIMIT 5');
    
    if (instructors.length === 0) {
      console.log('⚠️  Không tìm thấy giảng viên. Tạo giảng viên mẫu...');
      
      // Lấy một user làm giảng viên (ví dụ user_id = 1 hoặc 2)
      const [users] = await sequelize.query('SELECT id FROM users WHERE role = "instructor" LIMIT 1');
      
      if (users.length === 0) {
        console.log('❌ Không có user với role instructor. Tạo user mới...');
        
        const bcrypt = require('bcrypt');
        const hashedPassword = await bcrypt.hash('123456', 10);
        
        await sequelize.query(
          `INSERT INTO users (full_name, email, password_hash, role, status) 
           VALUES (?, ?, ?, ?, ?)`,
          {
            replacements: ['Nguyễn Văn Giảng', 'giang@nttu.edu.vn', hashedPassword, 'instructor', 'active']
          }
        );
        
        const [userResult] = await sequelize.query('SELECT LAST_INSERT_ID() as id');
        const userId = userResult[0].id;
        console.log(`✅ Đã tạo user instructor: ID=${userId}`);
        
        await sequelize.query(
          `INSERT INTO instructors (user_id, faculty_id) VALUES (?, ?)`,
          { replacements: [userId, 1] }
        );
        
        const [instructorResult] = await sequelize.query('SELECT LAST_INSERT_ID() as id');
        const instructorId = instructorResult[0].id;
        console.log(`✅ Đã tạo instructor: ID=${instructorId}`);
        
        instructors.push({ id: instructorId, user_id: userId });
      } else {
        const userId = users[0].id;
        await sequelize.query(
          `INSERT INTO instructors (user_id, faculty_id) VALUES (?, ?)`,
          { replacements: [userId, 1] }
        );
        
        const [instructorResult] = await sequelize.query('SELECT LAST_INSERT_ID() as id');
        const instructorId = instructorResult[0].id;
        console.log(`✅ Đã tạo instructor từ user: ID=${instructorId}`);
        
        instructors.push({ id: instructorId, user_id: userId });
      }
    }

    // Lấy danh sách schedules hiện tại
    const [schedules] = await sequelize.query(
      'SELECT id, course_id, instructor_id FROM schedules WHERE semester = ? ORDER BY id',
      { replacements: ['1'] }
    );

    console.log(`\n📊 Tìm thấy ${schedules.length} schedules cho học kỳ 1`);
    console.log(`👨‍🏫 Có ${instructors.length} giảng viên`);

    // Phân bổ schedules cho instructors (mỗi instructor được 5-8 lớp)
    let updatedCount = 0;
    const schedulesPerInstructor = Math.ceil(schedules.length / instructors.length);

    for (let i = 0; i < instructors.length; i++) {
      const instructor = instructors[i];
      const startIdx = i * schedulesPerInstructor;
      const endIdx = Math.min(startIdx + schedulesPerInstructor, schedules.length);
      
      const assignedSchedules = schedules.slice(startIdx, endIdx);
      
      for (const schedule of assignedSchedules) {
        if (!schedule.instructor_id) {
          await sequelize.query(
            'UPDATE schedules SET instructor_id = ? WHERE id = ?',
            { replacements: [instructor.id, schedule.id] }
          );
          updatedCount++;
        }
      }
      
      console.log(`✅ Gán ${assignedSchedules.length} lớp cho instructor ID=${instructor.id}`);
    }

    console.log(`\n✅ Đã cập nhật ${updatedCount} schedules`);

    // Hiển thị thống kê
    const [stats] = await sequelize.query(`
      SELECT 
        i.id as instructor_id,
        u.full_name,
        COUNT(s.id) as total_classes
      FROM instructors i
      LEFT JOIN users u ON i.user_id = u.id
      LEFT JOIN schedules s ON s.instructor_id = i.id AND s.semester = '1'
      WHERE i.id IN (${instructors.map(i => i.id).join(',')})
      GROUP BY i.id
    `);

    console.log('\n📊 Thống kê sau khi gán:');
    stats.forEach(stat => {
      console.log(`   - ${stat.full_name}: ${stat.total_classes} lớp`);
    });

    // Hiển thị thông tin login
    console.log('\n🔑 Thông tin đăng nhập instructor:');
    for (const instructor of instructors) {
      const [userInfo] = await sequelize.query(
        'SELECT email, full_name FROM users WHERE id = ?',
        { replacements: [instructor.user_id] }
      );
      if (userInfo.length > 0) {
        console.log(`   Email: ${userInfo[0].email}`);
        console.log(`   Password: 123456`);
        console.log(`   Name: ${userInfo[0].full_name}`);
      }
    }

    await sequelize.close();

    process.exit(0);
  } catch (error) {
    console.error('❌ Lỗi:', error);
    process.exit(1);
  }
}

assignInstructorToSchedules();
