require('dotenv').config({ path: require('path').join(__dirname, '.env') });
const { User } = require('./src/models');

async function deleteTestUsers() {
  try {
    await User.destroy({ where: { email: 'test.admin@ntt.edu.vn' } });
    await User.destroy({ where: { email: 'test.student@ntt.edu.vn' } });
    console.log('✅ Test users deleted');
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

deleteTestUsers();
