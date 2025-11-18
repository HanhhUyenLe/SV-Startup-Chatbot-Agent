const { sequelize } = require('./src/config/database');
require('dotenv').config();

async function check() {
  await sequelize.authenticate();
  const [rows] = await sequelize.query('SELECT s.id, s.user_id, s.student_code, u.email FROM students s JOIN users u ON s.user_id = u.id WHERE s.id = 1');
  console.log('Student ID 1:', rows[0]);
  process.exit(0);
}
check();
