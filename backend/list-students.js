const { Sequelize } = require('sequelize');

const sequelize = new Sequelize('ntt_student_support', 'root', '', {
  host: 'localhost',
  dialect: 'mysql',
  logging: false
});

async function listStudents() {
  try {
    const students = await sequelize.query(
      `SELECT 
        u.id as user_id,
        u.email, 
        u.full_name,
        s.id as student_id, 
        s.student_code,
        (SELECT COUNT(*) FROM student_grades WHERE student_id = s.id) as grades_count
       FROM users u 
       LEFT JOIN students s ON u.id = s.user_id 
       WHERE u.role = 'student' 
       ORDER BY u.id`,
      { type: sequelize.QueryTypes.SELECT }
    );

    console.log('=== ALL STUDENTS ===\n');
    students.forEach(s => {
      console.log(`User ID: ${s.user_id} | Email: ${s.email}`);
      console.log(`  Student ID: ${s.student_id} | Code: ${s.student_code}`);
      console.log(`  Grades: ${s.grades_count}`);
      console.log('');
    });

    process.exit(0);
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
}

listStudents();
