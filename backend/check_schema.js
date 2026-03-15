const {sequelize} = require('./src/config/database');

(async () => {
  try {
    await sequelize.authenticate();
    
    console.log('\n=== SCHEDULES TABLE ===');
    const [schedules] = await sequelize.query('DESCRIBE schedules;');
    schedules.forEach(r => console.log(`  ${r.Field} (${r.Type})`));
    
    console.log('\n=== COURSE_SCHEDULES TABLE ===');
    const [courseSchedules] = await sequelize.query('DESCRIBE course_schedules;');
    courseSchedules.forEach(r => console.log(`  ${r.Field} (${r.Type})`));
    
    process.exit(0);
  } catch(err) {
    console.error('Error:', err.message);
    process.exit(1);
  }
})();
