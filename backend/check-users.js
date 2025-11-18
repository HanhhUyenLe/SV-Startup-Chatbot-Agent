/**
 * Quick script to check users in database
 */

const { sequelize } = require('./src/config/database');
require('dotenv').config();

async function checkUsers() {
  try {
    await sequelize.authenticate();
    console.log('✅ Database connected\n');

    // Get all users
    const [users] = await sequelize.query(`
      SELECT u.id, u.email, u.role, u.full_name, s.student_code 
      FROM users u
      LEFT JOIN students s ON u.id = s.user_id
      ORDER BY u.role, u.id
    `);

    console.log('📋 Users in database:\n');
    console.table(users);

    // Get student users specifically
    const [students] = await sequelize.query(`
      SELECT u.id, u.email, u.full_name, s.student_code, s.major_id
      FROM users u
      INNER JOIN students s ON u.id = s.user_id
      WHERE u.role = 'student'
      ORDER BY u.id
    `);

    console.log('\n👨‍🎓 Student accounts:\n');
    console.table(students);

    if (students.length > 0) {
      console.log('\n💡 Try using one of these for testing:');
      students.forEach(s => {
        console.log(`   Email: ${s.email}`);
        console.log(`   Password: Try "student123" or "123456"`);
        console.log(`   Student Code: ${s.student_code}\n`);
      });
    }

    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

checkUsers();
