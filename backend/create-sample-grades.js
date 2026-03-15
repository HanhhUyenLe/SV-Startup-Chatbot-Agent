const mysql = require('mysql2/promise');

async function createSampleGrades() {
  try {
    const conn = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: '',
      database: 'ntt_student_support'
    });

    console.log('\n=== TẠO ĐIỂM MẪU CHO SINH VIÊN ===\n');

    // Lấy danh sách enrollments
    const [enrollments] = await conn.execute(`
      SELECT 
        e.id, e.student_id, e.course_id, e.semester,
        s.student_code,
        u.full_name,
        c.code as course_code,
        c.name as course_name,
        c.credits
      FROM enrollments e
      JOIN students s ON e.student_id = s.id
      JOIN users u ON s.user_id = u.id
      JOIN courses c ON e.course_id = c.id
      WHERE e.status = 'enrolled'
      ORDER BY s.student_code, c.code
    `);

    console.log(`📚 Tìm thấy ${enrollments.length} đăng ký môn học\n`);

    // Xóa điểm cũ
    await conn.execute('DELETE FROM student_grades');
    console.log('🗑️ Đã xóa điểm cũ\n');

    let createdCount = 0;

    // Tạo điểm cho mỗi enrollment
    for (const enrollment of enrollments) {
      // Random điểm giữa kỳ (0-10)
      const midtermScore = (Math.random() * 4 + 6).toFixed(1); // 6.0 - 10.0
      // Random điểm cuối kỳ (0-10)
      const finalScore = (Math.random() * 4 + 6).toFixed(1); // 6.0 - 10.0
      
      // Tính điểm tổng (40% giữa kỳ + 60% cuối kỳ)
      const overallScore = (parseFloat(midtermScore) * 0.4 + parseFloat(finalScore) * 0.6).toFixed(2);
      
      // Xếp loại và GPA
      let letterGrade, status, gpaScore;
      const score = parseFloat(overallScore);
      if (score >= 9.0) {
        letterGrade = 'A+';
        status = 'passed';
        gpaScore = 4.0;
      } else if (score >= 8.5) {
        letterGrade = 'A';
        status = 'passed';
        gpaScore = 3.7;
      } else if (score >= 8.0) {
        letterGrade = 'B+';
        status = 'passed';
        gpaScore = 3.3;
      } else if (score >= 7.0) {
        letterGrade = 'B';
        status = 'passed';
        gpaScore = 3.0;
      } else if (score >= 6.5) {
        letterGrade = 'C+';
        status = 'passed';
        gpaScore = 2.5;
      } else if (score >= 5.5) {
        letterGrade = 'C';
        status = 'passed';
        gpaScore = 2.0;
      } else if (score >= 5.0) {
        letterGrade = 'D+';
        status = 'passed';
        gpaScore = 1.5;
      } else if (score >= 4.0) {
        letterGrade = 'D';
        status = 'passed';
        gpaScore = 1.0;
      } else {
        letterGrade = 'F';
        status = 'failed';
        gpaScore = 0.0;
      }

      // Insert vào student_grades
      await conn.execute(`
        INSERT INTO student_grades 
        (student_id, course_id, course_code, course_name, semester, credits, midterm_score, final_score, total_score, grade, gpa_score, status, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())
      `, [
        enrollment.student_id,
        enrollment.course_id,
        enrollment.course_code,
        enrollment.course_name,
        enrollment.semester,
        enrollment.credits,
        midtermScore,
        finalScore,
        overallScore,
        letterGrade,
        gpaScore,
        status
      ]);

      // Update enrollment
      await conn.execute(`
        UPDATE enrollments
        SET midterm_score = ?, final_score = ?, total_score = ?, grade = ?
        WHERE id = ?
      `, [midtermScore, finalScore, overallScore, letterGrade, enrollment.id]);

      console.log(`✅ ${enrollment.student_code} - ${enrollment.course_code}:`);
      console.log(`   Giữa kỳ: ${midtermScore} | Cuối kỳ: ${finalScore} | Tổng: ${overallScore} | Xếp loại: ${letterGrade} | ${status === 'passed' ? '✅ Đạt' : '❌ Không đạt'}`);

      createdCount++;
    }

    // Thống kê
    const [stats] = await conn.execute(`
      SELECT 
        grade,
        COUNT(*) as count
      FROM student_grades
      GROUP BY grade
      ORDER BY 
        FIELD(grade, 'A+', 'A', 'B+', 'B', 'C+', 'C', 'D+', 'D', 'F')
    `);

    console.log('\n=== THỐNG KÊ ĐIỂM ===\n');
    stats.forEach(stat => {
      console.log(`${stat.grade}: ${stat.count} sinh viên`);
    });

    const [passRate] = await conn.execute(`
      SELECT 
        COUNT(CASE WHEN status = 'passed' THEN 1 END) as passed,
        COUNT(CASE WHEN status = 'failed' THEN 1 END) as failed,
        COUNT(*) as total
      FROM student_grades
    `);

    const rate = ((passRate[0].passed / passRate[0].total) * 100).toFixed(1);
    console.log(`\n📊 Tỷ lệ đạt: ${rate}% (${passRate[0].passed}/${passRate[0].total})`);

    console.log(`\n✅ Đã tạo ${createdCount} bản điểm!\n`);

    await conn.end();
  } catch (err) {
    console.error('❌ Lỗi:', err.message);
    console.error(err.stack);
    process.exit(1);
  }
}

createSampleGrades();
