const { sequelize } = require('./src/config/database');

(async () => {
  await sequelize.authenticate();
  
  console.log('=== CHECKING COURSES WITH ENROLLMENTS ===\n');
  
  const [courses] = await sequelize.query(`
    SELECT 
      c.id, 
      c.code, 
      c.name, 
      COUNT(DISTINCT e.student_id) as enrolled_students
    FROM courses c
    LEFT JOIN enrollments e ON c.id = e.course_id AND e.status IN ('enrolled', 'completed')
    GROUP BY c.id, c.code, c.name
    HAVING enrolled_students > 0
    ORDER BY c.code
    LIMIT 20
  `);
  
  console.log('Courses with enrolled students:', JSON.stringify(courses, null, 2));
  
  console.log('\n=== CHECKING WHICH COURSES APPEAR IN INSTRUCTOR VIEW ===\n');
  
  const [instructorCourses] = await sequelize.query(`
    SELECT 
      c.id,
      c.code,
      c.name,
      s.instructor_id,
      COUNT(DISTINCT e.student_id) as student_count
    FROM courses c
    JOIN schedules s ON c.id = s.course_id
    LEFT JOIN enrollments e ON c.id = e.course_id AND e.status IN ('enrolled', 'completed')
    GROUP BY c.id, c.code, c.name, s.instructor_id
    ORDER BY c.code
    LIMIT 20
  `);
  
  console.log('Courses visible to instructors:', JSON.stringify(instructorCourses, null, 2));
  
  console.log('\n=== CHECKING COURSES WITH GRADES BUT NO SCHEDULES ===\n');
  
  const [orphanCourses] = await sequelize.query(`
    SELECT DISTINCT
      sg.course_id,
      sg.course_code,
      sg.course_name,
      COUNT(DISTINCT sg.student_id) as students_with_grades
    FROM student_grades sg
    LEFT JOIN schedules s ON sg.course_id = s.course_id
    WHERE s.id IS NULL
    GROUP BY sg.course_id, sg.course_code, sg.course_name
    ORDER BY sg.course_code
  `);
  
  console.log('Courses with grades but no schedule records:', JSON.stringify(orphanCourses, null, 2));
  
  await sequelize.close();
})();
