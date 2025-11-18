require('dotenv').config({ path: require('path').join(__dirname, '.env') });
const { User } = require('./src/models');
const bcrypt = require('bcrypt');

async function testPassword() {
  try {
    const user = await User.findOne({ where: { email: 'test.admin@ntt.edu.vn' } });
    
    if (!user) {
      console.log('❌ User not found!');
      process.exit(1);
    }
    
    console.log('Found user:', user.email);
    console.log('Stored password hash:', user.password);
    
    const testPassword = 'TestAdmin123!';
    console.log('\nTesting password:', testPassword);
    
    const isValid = await bcrypt.compare(testPassword, user.password);
    console.log('Password valid:', isValid);
    
    if (isValid) {
      console.log('✅ Password comparison working!');
    } else {
      console.log('❌ Password comparison failed!');
      
      // Try creating new hash
      const newHash = await bcrypt.hash(testPassword, 10);
      console.log('\nNew hash:', newHash);
      const testNewHash = await bcrypt.compare(testPassword, newHash);
      console.log('New hash works:', testNewHash);
    }
    
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

testPassword();
