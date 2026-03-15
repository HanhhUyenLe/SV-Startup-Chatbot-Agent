const { sequelize } = require('./src/models');

(async () => {
  try {
    console.log('Testing getCourseStudentsWithGrades query...\n');
    
    const [students] = await sequelize.query(`
      SELECT 
        s.id,
        s.student_code,
        u.full_name,
        u.email,
        e.status as enrollment_status,
        sg.attendance_score,
        sg.midterm_score,
        sg.final_score,
        sg.total_score,
        sg.grade as letter_grade,
        sg.status as grade_status,
        sg.updated_at as last_updated
      FROM students s
      JOIN users u ON s.user_id = u.id
      JOIN enrollments e ON s.id = e.student_id AND e.course_id = :courseId
      LEFT JOIN student_grades sg ON s.id = sg.student_id AND sg.course_id = :courseId
      WHERE e.status IN ('enrolled', 'completed')
      ORDER BY s.student_code
      LIMIT 3
    `, {
      replacements: { courseId: 1 }
    });

    console.log(`Found ${students.length} students for course 1:\n`);
    console.log(JSON.stringify(students, null, 2));
    
    process.exit(0);
  } catch(e) {
    console.error('ERROR:', e.message);
    console.error('Stack:', e.stack);
    process.exit(1);
  }
})();
