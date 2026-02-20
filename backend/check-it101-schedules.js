const { sequelize } = require('./src/config/database');

async function checkIT101Schedules() {
  const [schedules] = await sequelize.query(`
    SELECT id, course_id, semester, academic_year, instructor_id 
    FROM schedules 
    WHERE course_id=1 
    ORDER BY academic_year DESC, semester DESC
  `);
  
  console.log('Schedules for IT101 (course_id=1):');
  schedules.forEach(s => {
    console.log(`  Schedule ${s.id}: Semester ${s.semester}/${s.academic_year}, Instructor ${s.instructor_id}`);
  });
  
  await sequelize.close();
}

checkIT101Schedules();
