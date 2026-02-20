const { sequelize } = require('./src/config/database');

(async () => {
  await sequelize.authenticate();
  
  console.log('=== Deleting duplicate record 120 ===');
  await sequelize.query('DELETE FROM student_grades WHERE id=120');
  console.log('✅ Deleted record 120');
  
  console.log('\n=== Final verification ===');
  const [grades] = await sequelize.query(`
    SELECT id, course_code, course_name, semester, total_score, grade
    FROM student_grades
    WHERE student_id = 2
    ORDER BY semester, course_code
  `);
  
  console.log(`Student 2 now has ${grades.length} grades:`);
  grades.forEach(g => {
    console.log(`  ${g.id}: ${g.course_code} - ${g.semester} - Score: ${g.total_score} (${g.grade})`);
  });
  
  await sequelize.close();
})();
