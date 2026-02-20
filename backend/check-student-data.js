const { Sequelize } = require('sequelize');

const sequelize = new Sequelize('ntt_student_support', 'root', '', {
  host: 'localhost',
  dialect: 'mysql',
  logging: false
});

async function checkMapping() {
  try {
    const result = await sequelize.query(
      `SELECT u.id as user_id, u.email, s.id as student_id, s.student_code 
       FROM students s 
       JOIN users u ON s.user_id = u.id 
       WHERE u.email = 'student1@ntt.edu.vn'`,
      { type: sequelize.QueryTypes.SELECT }
    );

    console.log('=== USER & STUDENT MAPPING ===');
    console.log(JSON.stringify(result, null, 2));

    if (result.length > 0) {
      const grades = await sequelize.query(
        `SELECT COUNT(*) as count FROM student_grades WHERE student_id = ${result[0].student_id}`,
        { type: sequelize.QueryTypes.SELECT }
      );

      console.log('\n=== GRADES COUNT ===');
      console.log('Student ID:', result[0].student_id);
      console.log('Grades count:', grades[0].count);

      if (grades[0].count > 0) {
        const sampleGrades = await sequelize.query(
          `SELECT * FROM student_grades WHERE student_id = ${result[0].student_id} LIMIT 3`,
          { type: sequelize.QueryTypes.SELECT }
        );
        console.log('\n=== SAMPLE GRADES ===');
        console.log(JSON.stringify(sampleGrades, null, 2));
      }
    }

    process.exit(0);
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
}

checkMapping();
