const mysql = require('mysql2/promise');

async function enrollStudentsToAllCourses() {
  try {
    const conn = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: '',
      database: 'ntt_student_support'
    });

    console.log('\n=== ĐĂNG KÝ SINH VIÊN VÀO TẤT CẢ CÁC LỚP ===\n');

    // Lấy tất cả courses có lịch
    const [courses] = await conn.execute(`
      SELECT DISTINCT c.id, c.code, c.name
      FROM courses c
      JOIN schedules s ON c.id = s.course_id
      WHERE s.semester = 1
      ORDER BY c.code
    `);

    console.log(`📚 Tìm thấy ${courses.length} môn học có lịch\n`);

    // Lấy danh sách sinh viên
    const [students] = await conn.execute(`
      SELECT id, student_code
      FROM students
      LIMIT 5
    `);

    console.log(`👨‍🎓 Tìm thấy ${students.length} sinh viên\n`);

    // Xóa enrollments cũ
    await conn.execute('DELETE FROM enrollments');
    console.log('🗑️ Đã xóa đăng ký cũ\n');

    let enrollCount = 0;

    // Đăng ký mỗi sinh viên vào TẤT CẢ các môn
    for (const student of students) {
      console.log(`📝 Sinh viên ${student.student_code}:`);
      
      for (const course of courses) {
        await conn.execute(`
          INSERT INTO enrollments 
          (student_id, course_id, semester, academic_year, enrollment_date, status)
          VALUES (?, ?, ?, ?, NOW(), ?)
        `, [student.id, course.id, 1, '2024-2025', 'enrolled']);
        
        enrollCount++;
      }
      
      console.log(`   ✅ Đăng ký ${courses.length} môn\n`);
    }

    // Cập nhật enrolled_count trong schedules
    for (const course of courses) {
      const [count] = await conn.execute(`
        SELECT COUNT(*) as cnt
        FROM enrollments
        WHERE course_id = ? AND status = 'enrolled'
      `, [course.id]);
      
      await conn.execute(`
        UPDATE schedules
        SET enrolled_count = ?
        WHERE course_id = ? AND semester = 1
      `, [count[0].cnt, course.id]);
    }

    console.log('✅ Đã cập nhật số lượng sinh viên trong lớp\n');

    // Kiểm tra kết quả
    const [result] = await conn.execute(`
      SELECT 
        c.code, c.name,
        COUNT(e.id) as student_count
      FROM courses c
      LEFT JOIN enrollments e ON c.id = e.course_id AND e.status = 'enrolled'
      WHERE c.id IN (
        SELECT DISTINCT course_id FROM schedules WHERE semester = 1
      )
      GROUP BY c.id, c.code, c.name
      ORDER BY c.code
    `);

    console.log('=== KẾT QUẢ ĐĂNG KÝ ===\n');
    result.forEach(r => {
      console.log(`✅ ${r.code} - ${r.name}: ${r.student_count} sinh viên`);
    });

    console.log(`\n📊 Tổng kết:`);
    console.log(`   - Tổng số lượt đăng ký: ${enrollCount}`);
    console.log(`   - Mỗi lớp có: ${students.length} sinh viên`);

    await conn.end();
    console.log('\n✅ Hoàn tất!\n');
  } catch (err) {
    console.error('❌ Lỗi:', err.message);
    console.error(err.stack);
    process.exit(1);
  }
}

enrollStudentsToAllCourses();
