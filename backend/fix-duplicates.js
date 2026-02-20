const { sequelize } = require('./src/config/database');

(async () => {
  await sequelize.authenticate();
  
  console.log('=== FINDING DUPLICATES ===\n');
  
  const [duplicates] = await sequelize.query(`
    SELECT 
      student_id,
      course_code,
      semester,
      COUNT(*) as count,
      GROUP_CONCAT(id) as ids
    FROM student_grades
    WHERE student_id = 2
    GROUP BY student_id, course_code, semester
    HAVING count > 1
  `);
  
  console.log('Duplicates found:', JSON.stringify(duplicates, null, 2));
  
  if (duplicates.length > 0) {
    console.log('\n=== DELETING DUPLICATE WITH EMPTY SEMESTER ===\n');
    
    // Delete the one with empty semester (keep the one with data)
    await sequelize.query(`
      DELETE FROM student_grades 
      WHERE student_id = 2 
        AND course_code = 'IT101' 
        AND semester = ''
      LIMIT 1
    `);
    
    console.log('✅ Deleted duplicate record');
  }
  
  console.log('\n=== FINAL CHECK ===\n');
  
  const [final] = await sequelize.query(`
    SELECT id, student_id, course_id, course_code, course_name, semester, total_score, grade
    FROM student_grades
    WHERE student_id = 2
    ORDER BY semester, course_code
  `);
  
  console.log(`Student 2 now has ${final.length} unique grade records:`);
  final.forEach(g => {
    console.log(`  ${g.id}: ${g.course_code} - ${g.course_name} | ${g.semester || '(empty)'} | Score: ${g.total_score} | Grade: ${g.grade}`);
  });
  
  await sequelize.close();
})();
