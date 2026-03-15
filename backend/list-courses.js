const mysql = require('mysql2/promise');

async function listCourses() {
  try {
    const conn = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: '',
      database: 'ntt_student_support'
    });

    console.log('\n=== DANH SÁCH MÔN HỌC ===\n');

    const [courses] = await conn.execute(`
      SELECT id, code, name, credits, description 
      FROM courses 
      ORDER BY code
    `);

    courses.forEach(c => {
      console.log(`📚 ${c.code} - ${c.name}`);
      console.log(`   ID: ${c.id} | Tín chỉ: ${c.credits}`);
      if (c.description) {
        console.log(`   Mô tả: ${c.description}`);
      }
      console.log('');
    });

    console.log(`📊 Tổng số môn: ${courses.length}\n`);

    // Xem các môn đang có lịch học
    const [withSchedule] = await conn.execute(`
      SELECT DISTINCT c.id, c.code, c.name, 
             s.day_of_week, s.start_time, s.end_time, s.room,
             u.full_name as instructor_name
      FROM courses c
      JOIN schedules s ON c.id = s.course_id
      LEFT JOIN instructors i ON s.instructor_id = i.id
      LEFT JOIN users u ON i.user_id = u.id
      WHERE s.semester = 1 AND s.status != 'cancelled'
      ORDER BY c.code
    `);

    if (withSchedule.length > 0) {
      console.log('\n=== LỊCH HỌC HỌC KỲ 1 ===\n');
      withSchedule.forEach(s => {
        console.log(`✅ ${s.code} - ${s.name}`);
        console.log(`   📅 ${s.day_of_week} | ⏰ ${s.start_time.substring(0,5)}-${s.end_time.substring(0,5)}`);
        console.log(`   📍 ${s.room} | 👨‍🏫 ${s.instructor_name || 'Chưa phân công'}`);
        console.log('');
      });
    }

    await conn.end();
  } catch (err) {
    console.error('❌ Lỗi:', err.message);
    process.exit(1);
  }
}

listCourses();
