const {sequelize} = require('./src/config/database');

async function checkInstructorAssignments() {
  try {
    const [result] = await sequelize.query(`
      SELECT 
        s.id, 
        s.course_id, 
        c.code, 
        s.instructor_id, 
        i.user_id, 
        u.full_name 
      FROM schedules s 
      LEFT JOIN courses c ON s.course_id = c.id 
      LEFT JOIN instructors i ON s.instructor_id = i.id 
      LEFT JOIN users u ON i.user_id = u.id 
      WHERE s.course_id IN (1,2,3,4,5) 
        AND s.semester = '1' 
      ORDER BY s.id
      LIMIT 20
    `);
    
    console.log('📊 Schedules for student courses (IT101-IT301):');
    console.table(result);
    
    const withInstructor = result.filter(r => r.instructor_id !== null);
    const withoutInstructor = result.filter(r => r.instructor_id === null);
    
    console.log(`\n✅ With instructor: ${withInstructor.length}`);
    console.log(`❌ Without instructor: ${withoutInstructor.length}`);
    
    await sequelize.close();
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

checkInstructorAssignments();
