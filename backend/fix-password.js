const { sequelize } = require('./src/config/database');
const bcrypt = require('bcrypt');

async function fixPassword() {
  await sequelize.authenticate();
  
  const hash = await bcrypt.hash('password123', 10);
  await sequelize.query(
    'UPDATE users SET password = ? WHERE email = ?',
    { replacements: [hash, 'student1@ntt.edu.vn'] }
  );
  
  console.log('✅ Password updated to: password123');
  await sequelize.close();
}

fixPassword().catch(console.error);
