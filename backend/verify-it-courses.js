const { sequelize } = require('./src/config/database');

async function verifyStudentData() {
  try {
    await sequelize.authenticate();
    
    console.log('=== STUDENT 2 COURSES AFTER UPDATE ===\n');
    
    const [student2Courses] = await sequelize.query(`
      SELECT 
        id,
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
      ORDER BY course_code
    `);
    
    console.log(`Student 2 has ${student2Courses.length} courses (all IT-related):\n`);
    student2Courses.forEach(c => {
      console.log(`  ${c.course_code.padEnd(10)} | ${c.course_name.padEnd(45)} | ${c.semester} | ${c.total_score} (${c.grade})`);
    });
    
    console.log('\n=== ALL COURSES IN SYSTEM ===\n');
    
    const [allCourses] = await sequelize.query(`
      SELECT code, name
      FROM courses
      WHERE code LIKE 'IT%' OR code LIKE 'CS%' OR code LIKE 'CNTT%' OR code LIKE 'KTPM%'
      ORDER BY code
    `);
    
    console.log(`Total IT-related courses in system: ${allCourses.length}\n`);
    
    // Group by prefix
    const grouped = {};
    allCourses.forEach(c => {
      const prefix = c.code.match(/^[A-Z]+/)[0];
      if (!grouped[prefix]) grouped[prefix] = [];
      grouped[prefix].push(c);
    });
    
    Object.keys(grouped).sort().forEach(prefix => {
      console.log(`${prefix} courses (${grouped[prefix].length}):`);
      grouped[prefix].forEach(c => {
        console.log(`  ${c.code}: ${c.name}`);
      });
      console.log('');
    });
    
    await sequelize.close();
    console.log('✅ Verification complete!');
    
  } catch (error) {
    console.error('Error:', error);
    await sequelize.close();
    process.exit(1);
  }
}

verifyStudentData();
