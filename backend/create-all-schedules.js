const mysql = require('mysql2/promise');

async function createSchedules() {
  try {
    const conn = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: '',
      database: 'ntt_student_support'
    });

    console.log('\n=== TẠO LỊCH HỌC CHO CÁC MÔN ===\n');

    // Lấy danh sách courses
    const [courses] = await conn.execute(`
      SELECT id, code, name, credits 
      FROM courses 
      ORDER BY code
    `);

    // Lấy instructors
    const [instructors] = await conn.execute(`
      SELECT id FROM instructors
    `);

    if (instructors.length === 0) {
      console.log('❌ Không có giảng viên. Tạo giảng viên trước...');
      await conn.end();
      return;
    }

    // Xóa schedules cũ
    await conn.execute('DELETE FROM schedules');
    console.log('🗑️ Đã xóa lịch cũ\n');

    const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    const timeSlots = [
      { start: '07:00:00', end: '09:00:00' },
      { start: '09:30:00', end: '11:30:00' },
      { start: '13:00:00', end: '15:00:00' },
      { start: '15:30:00', end: '17:30:00' }
    ];
    const rooms = ['A101', 'A102', 'A103', 'A104', 'A105', 'B101', 'B102', 'B103', 'C101', 'C102', 'C103', 'Lab1', 'Lab2', 'Lab3', 'Lab4', 'Lab5'];

    // Lưu trữ các slot đã dùng để tránh trùng lặp
    const usedSlots = new Map();

    let createdCount = 0;

    for (const course of courses) {
      // Chọn ngẫu nhiên day và time sao cho không trùng
      let day, timeSlot, room;
      let attempts = 0;
      const maxAttempts = 100;

      do {
        day = days[Math.floor(Math.random() * days.length)];
        timeSlot = timeSlots[Math.floor(Math.random() * timeSlots.length)];
        room = rooms[Math.floor(Math.random() * rooms.length)];
        
        const slotKey = `${day}-${timeSlot.start}-${timeSlot.end}`;
        
        if (!usedSlots.has(slotKey)) {
          usedSlots.set(slotKey, true);
          break;
        }
        
        attempts++;
      } while (attempts < maxAttempts);

      if (attempts >= maxAttempts) {
        console.log(`⚠️ Không tìm được slot trống cho ${course.code}`);
        continue;
      }

      // Chọn instructor ngẫu nhiên
      const instructor = instructors[Math.floor(Math.random() * instructors.length)];

      await conn.execute(`
        INSERT INTO schedules 
        (course_id, instructor_id, room, day_of_week, start_time, end_time, semester, academic_year, max_students, enrolled_count, status)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `, [
        course.id,
        instructor.id,
        room,
        day,
        timeSlot.start,
        timeSlot.end,
        1, // semester 1
        '2024-2025',
        30, // max students
        0,
        'scheduled'
      ]);

      console.log(`✅ ${course.code} - ${course.name}`);
      console.log(`   📅 ${day} | ⏰ ${timeSlot.start.substring(0,5)}-${timeSlot.end.substring(0,5)} | 📍 ${room}`);
      console.log('');

      createdCount++;
    }

    // Đăng ký sinh viên vào các môn
    console.log('\n=== ĐĂNG KÝ SINH VIÊN VÀO CÁC MÔN ===\n');

    // Xóa enrollments cũ
    await conn.execute('DELETE FROM enrollments');

    // Lấy student_id = 1
    const [students] = await conn.execute('SELECT id FROM students LIMIT 5');

    if (students.length === 0) {
      console.log('⚠️ Không có sinh viên trong hệ thống');
    } else {
      // Đăng ký 5 môn đầu cho mỗi sinh viên
      const coursesToEnroll = courses.slice(0, 5);
      
      for (const student of students) {
        for (const course of coursesToEnroll) {
          await conn.execute(`
            INSERT INTO enrollments 
            (student_id, course_id, semester, academic_year, enrollment_date, status)
            VALUES (?, ?, ?, ?, NOW(), ?)
          `, [student.id, course.id, 1, '2024-2025', 'enrolled']);
        }
        console.log(`✅ Sinh viên ID ${student.id}: Đăng ký ${coursesToEnroll.length} môn`);
      }
    }

    // Kiểm tra kết quả
    const [schedules] = await conn.execute(`
      SELECT 
        c.code, c.name,
        s.day_of_week, s.start_time, s.end_time, s.room,
        u.full_name as instructor_name
      FROM schedules s
      JOIN courses c ON s.course_id = c.id
      LEFT JOIN instructors i ON s.instructor_id = i.id
      LEFT JOIN users u ON i.user_id = u.id
      WHERE s.semester = 1
      ORDER BY s.day_of_week, s.start_time
    `);

    console.log(`\n=== TỔNG KẾT ===`);
    console.log(`   - Đã tạo: ${createdCount} lịch học`);
    console.log(`   - Đã đăng ký: ${students.length} sinh viên`);
    
    await conn.end();
    console.log('\n✅ Hoàn tất!\n');
  } catch (err) {
    console.error('❌ Lỗi:', err.message);
    console.error(err.stack);
    process.exit(1);
  }
}

createSchedules();
