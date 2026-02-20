const { sequelize } = require('./src/config/database');

async function cleanup() {
  try {
    await sequelize.authenticate();
    console.log('🧹 Cleaning up test data...');
    
    const [result1] = await sequelize.query("DELETE FROM attendance WHERE schedule_id = 394 AND date = '2025-01-15'");
    const [result2] = await sequelize.query("DELETE FROM attendance_records WHERE course_id = 1 AND attendance_date = '2025-01-15'");
    
    console.log(`✅ Deleted ${result1.affectedRows || 0} from attendance`);
    console.log(`✅ Deleted ${result2.affectedRows || 0} from attendance_records`);
    
    await sequelize.close();
    process.exit(0);
  } catch (err) {
    console.error('❌ Error:', err.message);
    process.exit(1);
  }
}

cleanup();
