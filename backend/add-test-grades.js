const { sequelize } = require('./src/config/database');

async function addGrades() {
  await sequelize.authenticate();
  console.log('✅ Connected');
  
  // Add grades for student_id = 11
  await sequelize.query(`
    INSERT INTO student_grades 
    (student_id, course_id, course_code, course_name, semester, credits, midterm_score, final_score, total_score, grade, gpa_score, status)
    SELECT 11, id, code, name, 1, credits, 7.5, 8.0, 7.8, 'B+', 3.3, 'passed'
    FROM courses LIMIT 5
  `);
  
  console.log('✅ Added 5 grades for semester 1');
  
  await sequelize.query(`
    INSERT INTO student_grades 
    (student_id, course_id, course_code, course_name, semester, credits, midterm_score, final_score, total_score, grade, gpa_score, status)
    SELECT 11, id, code, name, 2, credits, 8.0, 8.5, 8.3, 'A', 3.7, 'passed'
    FROM courses LIMIT 5, 5
  `);
  
  console.log('✅ Added 5 grades for semester 2');
  
  await sequelize.close();
}

addGrades().catch(console.error);
