const { sequelize } = require('./src/config/database');

async function fixEmptyFields() {
  try {
    await sequelize.authenticate();
    
    console.log('=== FIXING EMPTY COURSE_CODE, COURSE_NAME, SEMESTER ===\n');
    
    // Update empty fields from courses table
    const [updateResult] = await sequelize.query(`
      UPDATE student_grades sg
      JOIN courses c ON sg.course_id = c.id
      SET 
        sg.course_code = c.code,
        sg.course_name = c.name,
        sg.semester = COALESCE(sg.semester, 'HK1')
      WHERE sg.course_code = '' OR sg.course_name = '' OR sg.semester = ''
    `);
    
    console.log('Update result:', updateResult);
    
    console.log('\n=== VERIFYING FIXED RECORDS ===\n');
    
    const [fixedGrades] = await sequelize.query(`
      SELECT 
        id,
        student_id,
        course_id,
        course_code,
        course_name,
        semester,
        total_score,
        grade
      FROM student_grades
      WHERE student_id = 2
      ORDER BY semester, course_code
    `);
    
    console.log(`Student 2 grades after fix (${fixedGrades.length} records):`);
    fixedGrades.forEach(g => {
      console.log(`  ${g.course_code} - ${g.course_name} | ${g.semester} | Score: ${g.total_score} | Grade: ${g.grade}`);
    });
    
    await sequelize.close();
    console.log('\n✅ Done!');
    
  } catch (error) {
    console.error('Error:', error);
    await sequelize.close();
    process.exit(1);
  }
}

fixEmptyFields();
