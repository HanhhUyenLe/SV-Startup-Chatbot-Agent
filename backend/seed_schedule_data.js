/**
 * Seed Schedule Data for Test Student
 * Tạo dữ liệu lịch học mẫu cho sinh viên test
 */

const mysql = require('mysql2/promise');
require('dotenv').config();

async function seedScheduleData() {
  let connection;
  
  try {
    console.log('🔌 Đang kết nối database...');
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'ntt_student_support'
    });
    
    console.log('✅ Đã kết nối\n');

    // Lấy student_id của sv.test@ntt.edu.vn
    const [students] = await connection.query(`
      SELECT s.id as student_id, s.student_code, u.full_name
      FROM students s
      JOIN users u ON s.user_id = u.id
      WHERE u.email = 'sv.test@ntt.edu.vn'
      LIMIT 1
    `);

    if (students.length === 0) {
      console.error('❌ Không tìm thấy sinh viên test. Chạy create-test-student.js trước.');
      process.exit(1);
    }

    const studentId = students[0].student_id;
    console.log(`📋 Sinh viên: ${students[0].full_name} (${students[0].student_code})`);
    console.log(`   Student ID: ${studentId}\n`);

    // Xóa lịch cũ của sinh viên test
    console.log('[1/3] Xóa dữ liệu lịch cũ...');
    await connection.query('DELETE FROM course_schedules WHERE student_id = ?', [studentId]);
    console.log('✅ Đã xóa\n');

    // Lấy hoặc tạo courses
    console.log('[2/3] Chuẩn bị courses...');
    
    const coursesData = [
      { code: 'KTPM101', name: 'Lập trình căn bản', credits: 3 },
      { code: 'KTPM102', name: 'Lập trình hướng đối tượng', credits: 3 },
      { code: 'KTPM103', name: 'Cơ sở dữ liệu', credits: 3 },
      { code: 'KTPM104', name: 'Lập trình Web', credits: 3 },
      { code: 'GDTC101', name: 'Giáo dục thể chất', credits: 2 }
    ];

    const courseIds = {};
    
    for (const course of coursesData) {
      const [existing] = await connection.query(
        'SELECT id FROM courses WHERE code = ?',
        [course.code]
      );
      
      if (existing.length > 0) {
        courseIds[course.code] = existing[0].id;
      } else {
        const [result] = await connection.query(
          'INSERT INTO courses (code, name, credits, description, status) VALUES (?, ?, ?, ?, ?)',
          [course.code, course.name, course.credits, `Môn ${course.name}`, 'active']
        );
        courseIds[course.code] = result.insertId;
      }
    }
    
    console.log(`✅ Đã chuẩn bị ${Object.keys(courseIds).length} courses\n`);

    // Tạo lịch học cho tuần này
    console.log('[3/3] Tạo lịch học...');
    
    const schedules = [
      // Thứ 2
      { course: 'KTPM101', day: 'monday', start: '07:00:00', end: '09:30:00', room: 'A101', building: 'Nhà A' },
      { course: 'KTPM102', day: 'monday', start: '13:00:00', end: '15:00:00', room: 'B203', building: 'Nhà B' },
      
      // Thứ 3
      { course: 'KTPM103', day: 'tuesday', start: '09:45:00', end: '11:45:00', room: 'C304', building: 'Nhà C' },
      
      // Thứ 4
      { course: 'KTPM101', day: 'wednesday', start: '07:00:00', end: '09:30:00', room: 'A101', building: 'Nhà A' },
      { course: 'KTPM104', day: 'wednesday', start: '13:00:00', end: '14:30:00', room: 'Lab 01', building: 'Phòng máy' },
      
      // Thứ 5
      { course: 'KTPM103', day: 'thursday', start: '09:45:00', end: '11:45:00', room: 'C304', building: 'Nhà C' },
      { course: 'GDTC101', day: 'thursday', start: '14:00:00', end: '16:00:00', room: 'Sân TD', building: 'Sân thể dục' },
      
      // Thứ 6
      { course: 'KTPM102', day: 'friday', start: '07:00:00', end: '09:00:00', room: 'B203', building: 'Nhà B' },
      { course: 'KTPM104', day: 'friday', start: '13:00:00', end: '14:30:00', room: 'Lab 01', building: 'Phòng máy' },
      
      // Chủ nhật
      { course: 'GDTC101', day: 'sunday', start: '07:00:00', end: '09:00:00', room: 'Sân TD', building: 'Sân thể dục' }
    ];

    let insertedCount = 0;
    
    for (const schedule of schedules) {
      const courseId = courseIds[schedule.course];
      
      await connection.query(`
        INSERT INTO course_schedules 
        (student_id, course_id, day_of_week, start_time, end_time, room, building, status, semester, year)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `, [
        studentId,
        courseId,
        schedule.day,
        schedule.start,
        schedule.end,
        schedule.room,
        schedule.building,
        'active',
        1, // Học kỳ 1
        2024 // Năm học 2024
      ]);
      
      insertedCount++;
    }

    console.log(`✅ Đã tạo ${insertedCount} lịch học\n`);

    // Kiểm tra kết quả
    const [result] = await connection.query(`
      SELECT 
        cs.day_of_week,
        c.code,
        c.name,
        cs.start_time,
        cs.end_time,
        cs.room,
        cs.building
      FROM course_schedules cs
      JOIN courses c ON cs.course_id = c.id
      WHERE cs.student_id = ?
      ORDER BY cs.day_of_week, cs.start_time
    `, [studentId]);

    console.log('📅 Lịch học đã tạo:');
    console.log('┌────────┬────────────┬──────────────────────────────┬──────────────┬─────────┬──────────┐');
    console.log('│ Thứ    │ Mã MH      │ Tên môn học                  │ Thời gian    │ Phòng   │ Tòa nhà  │');
    console.log('├────────┼────────────┼──────────────────────────────┼──────────────┼─────────┼──────────┤');
    
    const dayNames = { 
      'monday': 'Thứ 2', 
      'tuesday': 'Thứ 3', 
      'wednesday': 'Thứ 4', 
      'thursday': 'Thứ 5', 
      'friday': 'Thứ 6', 
      'saturday': 'Thứ 7',
      'sunday': 'CN' 
    };
    
    result.forEach(row => {
      const day = dayNames[row.day_of_week] || row.day_of_week;
      const time = `${row.start_time.substring(0, 5)}-${row.end_time.substring(0, 5)}`;
      console.log(
        `│ ${day.padEnd(6)} │ ${row.code.padEnd(10)} │ ${row.name.padEnd(28)} │ ${time.padEnd(12)} │ ${row.room.padEnd(7)} │ ${row.building.padEnd(8)} │`
      );
    });
    
    console.log('└────────┴────────────┴──────────────────────────────┴──────────────┴─────────┴──────────┘');
    
    console.log('\n✅ HOÀN THÀNH! Refresh trình duyệt để xem lịch học.\n');

  } catch (error) {
    console.error('\n❌ LỖI:', error.message);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
      console.log('🔌 Đã đóng kết nối database');
    }
  }
}

// Chạy seed
seedScheduleData();
