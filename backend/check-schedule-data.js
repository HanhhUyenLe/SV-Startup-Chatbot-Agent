const { sequelize } = require('./src/config/database');

async function checkScheduleData() {
  try {
    await sequelize.authenticate();
    
    console.log('=== CHECKING SCHEDULES TABLE ===\n');
    
    const [schedules] = await sequelize.query(`
      SELECT 
        s.id,
        s.course_id,
        c.code as course_code,
        c.name as course_name,
        s.day_of_week,
        s.start_time,
        s.end_time,
        s.room,
        s.instructor_id,
        s.status
      FROM schedules s
      LEFT JOIN courses c ON s.course_id = c.id
      WHERE s.status = 'active'
      ORDER BY s.day_of_week, s.start_time
      LIMIT 10
    `);
    
    console.log(`Found ${schedules.length} active schedules:`);
    if (schedules.length > 0) {
      schedules.forEach(s => {
        console.log(`  ${s.course_code} - ${s.day_of_week} ${s.start_time}-${s.end_time} | Room: ${s.room || 'TBA'}`);
      });
    } else {
      console.log('  ⚠️ NO SCHEDULES FOUND!');
    }
    
    console.log('\n=== CHECKING ENROLLMENTS FOR STUDENT 2 ===\n');
    
    const [enrollments] = await sequelize.query(`
      SELECT 
        e.id,
        e.student_id,
        e.course_id,
        c.code as course_code,
        c.name as course_name,
        e.status,
        e.is_retake
      FROM enrollments e
      JOIN courses c ON e.course_id = c.id
      WHERE e.student_id = 2
        AND e.status IN ('enrolled', 'completed')
    `);
    
    console.log(`Student 2 has ${enrollments.length} enrollments:`);
    enrollments.forEach(e => {
      console.log(`  ${e.course_code}: ${e.course_name} (${e.status})`);
    });
    
    console.log('\n=== CHECKING IF ENROLLED COURSES HAVE SCHEDULES ===\n');
    
    const courseIds = enrollments.map(e => e.course_id);
    
    if (courseIds.length > 0) {
      const [matchingSchedules] = await sequelize.query(`
        SELECT 
          s.id,
          s.course_id,
          c.code,
          c.name,
          s.day_of_week,
          s.start_time,
          s.end_time,
          s.room
        FROM schedules s
        JOIN courses c ON s.course_id = c.id
        WHERE s.course_id IN (${courseIds.join(',')})
          AND s.status = 'active'
        ORDER BY s.day_of_week, s.start_time
      `);
      
      console.log(`Schedules for student 2's enrolled courses: ${matchingSchedules.length}`);
      matchingSchedules.forEach(s => {
        console.log(`  ${s.code} - ${s.day_of_week} ${s.start_time}-${s.end_time} | Room: ${s.room || 'TBA'}`);
      });
      
      if (matchingSchedules.length === 0) {
        console.log('\n⚠️ PROBLEM: Student has enrollments but NO SCHEDULES!');
        console.log('Need to create schedules for these courses.\n');
      }
    }
    
    await sequelize.close();
    console.log('\n✅ Check complete!');
    
  } catch (error) {
    console.error('Error:', error);
    await sequelize.close();
    process.exit(1);
  }
}

checkScheduleData();
