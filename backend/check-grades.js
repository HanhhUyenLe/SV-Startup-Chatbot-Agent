/**
 * Check specific grade record
 */

require('dotenv').config();
const { sequelize } = require('./src/config/database');

async function checkGrades() {
  try {
    const [results] = await sequelize.query(`
      SELECT id, student_id, course_code, course_name, grade, gpa_score, credits
      FROM student_grades
      WHERE student_id = 1
      ORDER BY id
    `);

    console.log('📊 All grades for student 1:\n');
    results.forEach(r => {
      console.log(`ID=${r.id}, Course=${r.course_code || 'NULL'}, Grade=${r.grade || 'NULL'}, GPA_Score=${r.gpa_score || 'NULL'}, Credits=${r.credits}`);
    });

    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

checkGrades();
