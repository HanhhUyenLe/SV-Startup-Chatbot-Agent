const {sequelize} = require('./src/config/database');

(async () => {
  try {
    await sequelize.authenticate();
    console.log('✅ Connected to database');
    
    const [results] = await sequelize.query('SHOW INDEX FROM attendance_records;');
    
    console.log('\n📋 Current indexes on attendance_records:');
    results.forEach(r => {
      console.log(`  - ${r.Key_name} on ${r.Column_name} (unique=${r.Non_unique === 0})`);
    });
    
    process.exit(0);
  } catch(err) {
    console.error('❌ Error:', err.message);
    process.exit(1);
  }
})();
