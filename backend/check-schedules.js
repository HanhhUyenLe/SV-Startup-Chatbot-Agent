const { sequelize } = require('./src/config/database');

(async () => {
  try {
    await sequelize.authenticate();
    
    console.log('\n=== Checking Schedules for Courses 1-5 ===\n');
    
    const [schedules] = await sequelize.query(`
      SELECT 
        s.id, 
        s.course_id, 
        c.code, 
        s.day_of_week, 
        s.start_time, 
        s.end_time, 
        s.room, 
        s.semester, 
        s.status 
      FROM schedules s 
      JOIN courses c ON s.course_id = c.id 
      WHERE s.course_id IN (1,2,3,4,5) 
      ORDER BY s.day_of_week, s.start_time 
      LIMIT 30
    `);
    
    console.log(`Found ${schedules.length} schedules:\n`);
    console.table(schedules);
    
    console.log('\n=== Schedule Status Breakdown ===\n');
    const [statusCount] = await sequelize.query(`
      SELECT status, COUNT(*) as count 
      FROM schedules 
      WHERE course_id IN (1,2,3,4,5) 
      GROUP BY status
    `);
    console.table(statusCount);
    
    await sequelize.close();
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
})();
