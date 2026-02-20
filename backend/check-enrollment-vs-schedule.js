const { sequelize } = require('./src/models');

(async () => {
  try {
    const enrollments = await sequelize.query(`
      SELECT e.id, e.student_id, e.course_id, e.semester, e.academic_year, s.student_code, c.code as course_code
      FROM enrollments e
      JOIN students s ON e.student_id = s.id
      JOIN courses c ON e.course_id = c.id
      WHERE e.course_id IN (1,16,17)
      ORDER BY e.course_id, e.student_id
      LIMIT 20
    `, { type: sequelize.QueryTypes.SELECT });

    const schedules = await sequelize.query(`
      SELECT cs.id, cs.student_id, cs.course_id, cs.semester, cs.year, s.student_code, c.code as course_code
      FROM course_schedules cs
      JOIN students s ON cs.student_id = s.id
      JOIN courses c ON cs.course_id = c.id
      WHERE cs.course_id IN (1,16,17) AND cs.status='active'
      ORDER BY cs.course_id, cs.student_id
      LIMIT 20
    `, { type: sequelize.QueryTypes.SELECT });

    console.log('📋 ENROLLMENTS (bảng đăng ký):');
    console.table(enrollments);
    
    console.log('\n📅 COURSE_SCHEDULES (lịch học):');
    console.table(schedules);

    await sequelize.close();
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
})();
