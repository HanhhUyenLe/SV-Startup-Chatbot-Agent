/**
 * Seed Schedule Data for Multiple Students
 * Tạo lịch học cho nhiều sinh viên để test
 */

require('dotenv').config();
const mysql = require('mysql2/promise');

async function main() {
  let connection;

  try {
    console.log('🔌 Đang kết nối database...');
    
    // Load .env from backend directory
    const path = require('path');
    require('dotenv').config({ path: path.join(__dirname, '.env') });
    
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'ntt_student_support'
    });
    console.log('✅ Đã kết nối\n');

    // Lấy danh sách tất cả sinh viên (trừ sv.test đã có lịch)
    const [students] = await connection.query(`
      SELECT s.id, s.student_code, u.full_name 
      FROM students s 
      JOIN users u ON s.user_id = u.id 
      WHERE s.id != 12
      LIMIT 5
    `);

    if (students.length === 0) {
      console.log('❌ Không tìm thấy sinh viên nào để tạo lịch');
      return;
    }

    console.log(`📋 Tìm thấy ${students.length} sinh viên:\n`);
    students.forEach(s => console.log(`   - ${s.full_name} (${s.student_code})`));
    console.log();

    // Lấy danh sách courses có sẵn
    const [courses] = await connection.query('SELECT id, code, name FROM courses LIMIT 10');
    
    if (courses.length === 0) {
      console.log('❌ Không có courses trong database');
      return;
    }

    console.log(`📚 Có ${courses.length} courses\n`);

    // Template lịch học (sẽ random cho mỗi sinh viên)
    const scheduleTemplates = [
      { day: 'monday', start: '07:00:00', end: '09:30:00', room: 'A101', building: 'Nhà A' },
      { day: 'monday', start: '13:00:00', end: '15:00:00', room: 'B203', building: 'Nhà B' },
      { day: 'tuesday', start: '09:45:00', end: '11:45:00', room: 'C304', building: 'Nhà C' },
      { day: 'wednesday', start: '07:00:00', end: '09:30:00', room: 'A102', building: 'Nhà A' },
      { day: 'wednesday', start: '15:00:00', end: '17:00:00', room: 'Lab 02', building: 'Phòng máy' },
      { day: 'thursday', start: '13:00:00', end: '15:00:00', room: 'B201', building: 'Nhà B' },
      { day: 'friday', start: '07:00:00', end: '09:00:00', room: 'A201', building: 'Nhà A' },
      { day: 'friday', start: '13:00:00', end: '14:30:00', room: 'C101', building: 'Nhà C' }
    ];

    let totalInserted = 0;

    // Tạo lịch cho từng sinh viên
    for (const student of students) {
      console.log(`[${student.student_code}] Đang tạo lịch...`);
      
      // Random 5-8 lịch học cho mỗi sinh viên
      const numSchedules = Math.floor(Math.random() * 4) + 5; // 5-8
      const usedTemplates = new Set();
      let studentSchedules = 0;

      for (let i = 0; i < numSchedules; i++) {
        // Random template (không trùng)
        let templateIndex;
        do {
          templateIndex = Math.floor(Math.random() * scheduleTemplates.length);
        } while (usedTemplates.has(templateIndex));
        usedTemplates.add(templateIndex);

        const template = scheduleTemplates[templateIndex];
        
        // Random course
        const course = courses[Math.floor(Math.random() * courses.length)];

        // Insert schedule
        await connection.query(`
          INSERT INTO course_schedules 
          (student_id, course_id, day_of_week, start_time, end_time, room, building, status, semester, year)
          VALUES (?, ?, ?, ?, ?, ?, ?, 'active', 1, 2024)
        `, [
          student.id,
          course.id,
          template.day,
          template.start,
          template.end,
          template.room,
          template.building
        ]);

        studentSchedules++;
      }

      totalInserted += studentSchedules;
      console.log(`   ✅ Đã tạo ${studentSchedules} lịch`);
    }

    console.log(`\n✅ HOÀN THÀNH!`);
    console.log(`📊 Tổng cộng: ${totalInserted} lịch học cho ${students.length} sinh viên\n`);

    // Hiển thị tổng kết
    const [summary] = await connection.query(`
      SELECT 
        s.student_code,
        u.full_name,
        COUNT(cs.id) as total_schedules
      FROM students s
      JOIN users u ON s.user_id = u.id
      LEFT JOIN course_schedules cs ON s.id = cs.student_id
      GROUP BY s.id
      HAVING total_schedules > 0
      ORDER BY total_schedules DESC
      LIMIT 10
    `);

    console.log('📊 Thống kê lịch học:');
    console.log('┌──────────────┬────────────────────────┬──────────┐');
    console.log('│ Mã SV        │ Tên sinh viên          │ Số lịch  │');
    console.log('├──────────────┼────────────────────────┼──────────┤');
    summary.forEach(row => {
      console.log(`│ ${row.student_code.padEnd(12)} │ ${row.full_name.padEnd(22)} │ ${String(row.total_schedules).padStart(8)} │`);
    });
    console.log('└──────────────┴────────────────────────┴──────────┘\n');

  } catch (error) {
    console.error('\n❌ LỖI:', error.message);
    process.exit(1);
  } finally {
    if (connection) {
      console.log('🔌 Đã đóng kết nối database');
      await connection.end();
    }
  }
}

main();
