/**
 * Check User Password Hash
 */

require('dotenv').config();
const bcrypt = require('bcrypt');
const { Sequelize } = require('sequelize');

const sequelize = new Sequelize(
  process.env.DB_NAME || 'ntt_student_support',
  process.env.DB_USER || 'root',
  process.env.DB_PASSWORD || '',
  {
    host: process.env.DB_HOST || 'localhost',
    dialect: 'mysql',
    logging: false
  }
);

const checkPassword = async () => {
  try {
    await sequelize.authenticate();

    const [users] = await sequelize.query(`
      SELECT id, email, password, full_name, role, status 
      FROM users 
      WHERE email = 'admin@ntt.edu.vn'
      LIMIT 1
    `);

    if (users.length === 0) {
      console.log('❌ User admin@ntt.edu.vn not found!');
      process.exit(1);
    }

    const user = users[0];
    console.log('\n📋 User Info:');
    console.log('  ID:', user.id);
    console.log('  Email:', user.email);
    console.log('  Name:', user.full_name);
    console.log('  Role:', user.role);
    console.log('  Status:', user.status);
    console.log('  Password Hash:', user.password);
    console.log('  Hash Length:', user.password.length);
    console.log('');

    // Test passwords
    const testPasswords = ['Admin@123456', 'admin123', 'Admin123', 'admin@123'];
    
    console.log('🧪 Testing Passwords:\n');
    for (const pwd of testPasswords) {
      const match = await bcrypt.compare(pwd, user.password);
      console.log(`  ${match ? '✅' : '❌'} "${pwd}"`);
    }

    console.log('\n');

    // Update to new password if needed
    console.log('💡 To update password, run:');
    console.log('─'.repeat(80));
    const newHash = await bcrypt.hash('Admin@123456', 10);
    console.log(`UPDATE users SET password = '${newHash}' WHERE email = 'admin@ntt.edu.vn';`);
    console.log('─'.repeat(80));

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await sequelize.close();
    process.exit(0);
  }
};

checkPassword();
