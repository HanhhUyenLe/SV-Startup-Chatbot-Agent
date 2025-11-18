require('dotenv').config({ path: require('path').join(__dirname, '.env') });
const { sequelize } = require('./src/config/database');
const { User, Student, Major } = require('./src/models');
const bcrypt = require('bcrypt');

async function createTestUser() {
  try {
    console.log('🔐 Creating test user...\n');
    
    // Create admin if not exists
    const [adminUser, adminCreated] = await User.findOrCreate({
      where: { email: 'test.admin@ntt.edu.vn' },
      defaults: {
        email: 'test.admin@ntt.edu.vn',
        password: 'TestAdmin123!', // Don't hash - model will do it automatically
        full_name: 'Test Admin',
        role: 'admin',
        status: 'active'
      }
    });
    
    if (adminCreated) {
      console.log('✅ New admin created: test.admin@ntt.edu.vn / TestAdmin123!');
    } else {
      console.log('✅ Admin already exists: test.admin@ntt.edu.vn');
    }
    
    // Create student if not exists
    const [studentUser, studentCreated] = await User.findOrCreate({
      where: { email: 'test.student@ntt.edu.vn' },
      defaults: {
        email: 'test.student@ntt.edu.vn',
        password: 'TestStudent123!', // Don't hash - model will do it automatically
        full_name: 'Test Student',
        role: 'student',
        status: 'active'
      }
    });
    
    if (studentCreated) {
      console.log('✅ New student user created: test.student@ntt.edu.vn / TestStudent123!');
      
      // Create student record if major exists
      const major = await Major.findOne();
      if (major) {
        const student = await Student.create({
          user_id: studentUser.id,
          student_code: 'TEST001',
          major_id: major.id,
          enrollment_year: 2024,
          status: 'active'
        });
        console.log('✅ Student record created with code: TEST001');
      }
    } else {
      console.log('✅ Student already exists: test.student@ntt.edu.vn');
    }
    
    console.log('\n═══════════════════════════════════════');
    console.log('✅ Test users ready!');
    console.log('   Admin: test.admin@ntt.edu.vn / TestAdmin123!');
    console.log('   Student: test.student@ntt.edu.vn / TestStudent123!');
    console.log('═══════════════════════════════════════\n');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Failed:', error.message);
    process.exit(1);
  }
}

createTestUser();
