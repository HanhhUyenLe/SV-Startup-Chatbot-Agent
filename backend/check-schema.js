const { sequelize } = require('./src/config/database');

async function checkSchema() {
  try {
    await sequelize.authenticate();
    const [rows] = await sequelize.query('SHOW CREATE TABLE attendance_records');
    console.log('\n=== ATTENDANCE_RECORDS TABLE SCHEMA ===\n');
    console.log(rows[0]['Create Table']);
    await sequelize.close();
  } catch (err) {
    console.error('Error:', err.message);
    process.exit(1);
  }
}

checkSchema();
