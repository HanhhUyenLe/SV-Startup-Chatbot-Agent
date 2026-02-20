const {sequelize} = require('./src/config/database');

(async() => {
  await sequelize.authenticate();
  
  console.log('=== VERIFY SCHEDULE DATA ===\n');
  
  // Get total schedules
  const [total] = await sequelize.query('SELECT COUNT(*) as total FROM schedules');
  console.log(`Total schedules: ${total[0].total}`);
  
  // Get schedules by status
  const [byStatus] = await sequelize.query(`
    SELECT status, COUNT(*) as count 
    FROM schedules 
    GROUP BY status
  `);
  console.log('\nBy status:');
  console.table(byStatus);
  
  // Get sample schedules for student 2's enrolled courses
  const [schedules] = await sequelize.query(`
    SELECT 
      s.id,
      c.code as course_code,
      c.name as course_name,
      s.day_of_week,
      s.start_time,
      s.end_time,
      s.room,
      s.status
    FROM schedules s
    JOIN courses c ON s.course_id = c.id
    JOIN enrollments e ON c.id = e.course_id
    WHERE e.student_id = 2 
      AND e.status IN ('enrolled', 'completed')
      AND s.status IN ('scheduled', 'ongoing')
    ORDER BY 
      FIELD(s.day_of_week, 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'),
      s.start_time
    LIMIT 20
  `);
  
  console.log(`\n=== STUDENT 2'S SCHEDULE (First 20) ===\n`);
  schedules.forEach(s => {
    console.log(`${s.course_code.padEnd(10)} | ${s.day_of_week.padEnd(10)} | ${s.start_time}-${s.end_time} | Room ${s.room}`);
  });
  
  console.log(`\n✅ Total schedule entries for student 2: ${schedules.length}`);
  
  await sequelize.close();
})();
