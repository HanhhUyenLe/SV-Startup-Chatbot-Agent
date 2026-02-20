const { sequelize } = require('./src/config/database');

async function checkData() {
  try {
    await sequelize.authenticate();
    
    console.log('=== 1. CHECK STUDENT GRADES DATA ===\n');
    
    const [studentGrades] = await sequelize.query(`
      SELECT 
        student_id,
        course_id,
        course_code,
        course_name,
        semester,
        attendance_score,
        midterm_score,
        final_score,
        total_score,
        grade,
        status
      FROM student_grades
      WHERE student_id = 2
      ORDER BY semester, course_code
    `);
    
    console.log(`Found ${studentGrades.length} grade records for student 2:`);
    console.log(JSON.stringify(studentGrades, null, 2));
    
    console.log('\n=== 2. CHECK COURSES WITH ENROLLMENTS ===\n');
    
    const [coursesWithStudents] = await sequelize.query(`
      SELECT 
        c.id,
        c.code,
        c.name,
        COUNT(DISTINCT e.student_id) as enrolled_students
      FROM courses c
      INNER JOIN enrollments e ON c.id = e.course_id 
      WHERE e.status IN ('enrolled', 'completed')
      GROUP BY c.id, c.code, c.name
      HAVING enrolled_students > 0
      ORDER BY c.code
      LIMIT 15
    `);
    
    console.log(`Found ${coursesWithStudents.length} courses with enrolled students:`);
    console.log(JSON.stringify(coursesWithStudents, null, 2));
    
    console.log('\n=== 3. CHECK WHICH COURSES HAVE GRADES BUT NO ENROLLMENTS ===\n');
    
    const [orphanGrades] = await sequelize.query(`
      SELECT DISTINCT
        sg.course_id,
        sg.course_code,
        sg.course_name,
        COUNT(*) as grade_count,
        CASE 
          WHEN e.course_id IS NULL THEN 'NO ENROLLMENT'
          ELSE 'HAS ENROLLMENT'
        END as enrollment_status
      FROM student_grades sg
      LEFT JOIN enrollments e ON sg.course_id = e.course_id AND e.status IN ('enrolled', 'completed')
      GROUP BY sg.course_id, sg.course_code, sg.course_name, enrollment_status
      ORDER BY sg.course_code
      LIMIT 10
    `);
    
    console.log('Courses with grades and their enrollment status:');
    console.log(JSON.stringify(orphanGrades, null, 2));
    
    await sequelize.close();
    
  } catch (error) {
    console.error('Error:', error);
    await sequelize.close();
    process.exit(1);
  }
}

checkData();
