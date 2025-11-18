#!/usr/bin/env node

/**
 * Create Test Users for API Testing
 * Tạo tài khoản test để chạy automated tests
 */

const { User, Student } = require('../src/models');
const { sequelize } = require('../src/config/database');

async function createTestUsers() {
  try {
    console.log('🔄 Connecting to database...');
    await sequelize.authenticate();
    console.log('✅ Database connected');

    console.log('\n🔄 Creating test users...');

    // 1. Create Admin User (password will be hashed by model hooks)
    const [adminUser, adminCreated] = await User.findOrCreate({
      where: { email: 'admin@ntt.edu.vn' },
      defaults: {
        email: 'admin@ntt.edu.vn',
        password: 'admin123', // Will be hashed automatically
        full_name: 'Admin Test',
        role: 'admin',
        status: 'active'
      }
    });

    if (adminCreated) {
      console.log('✅ Created admin user: admin@ntt.edu.vn / admin123');
    } else {
      console.log('ℹ️  Admin user already exists');
      // Update password if exists (to ensure it's correct)
      await adminUser.update({ password: 'admin123' });
      console.log('🔄 Updated admin password');
    }

    // 2. Create Student User (password will be hashed by model hooks)
    const [studentUser, studentCreated] = await User.findOrCreate({
      where: { email: 'student@ntt.edu.vn' },
      defaults: {
        email: 'student@ntt.edu.vn',
        password: 'student123', // Will be hashed automatically
        full_name: 'Nguyễn Văn Test',
        role: 'student',
        status: 'active'
      }
    });

    if (studentCreated) {
      console.log('✅ Created student user: student@ntt.edu.vn / student123');
    } else {
      console.log('ℹ️  Student user already exists');
      // Update password if exists (to ensure it's correct)
      await studentUser.update({ password: 'student123' });
      console.log('🔄 Updated student password');
    }

    // 3. Create Student Profile
    const [studentProfile, profileCreated] = await Student.findOrCreate({
      where: { user_id: studentUser.id },
      defaults: {
        user_id: studentUser.id,
        student_code: 'SV2025001',
        major_id: 1,
        phone: '0987654321',
        address: '123 Nguyễn Văn Linh, Q7, TP.HCM',
        date_of_birth: new Date('2005-01-15'),
        gender: 'male',
        status: 'active',
        enrollment_year: 2025,
        gpa: 3.5,
        total_credits: 60
      }
    });

    if (profileCreated) {
      console.log('✅ Created student profile: SV2025001');
    } else {
      console.log('ℹ️  Student profile already exists');
    }

    console.log('\n✅ Test users setup complete!');
    console.log('\n📋 Login Credentials:');
    console.log('┌─────────────────────────────────────────┐');
    console.log('│ Admin:                                  │');
    console.log('│   Email: admin@ntt.edu.vn               │');
    console.log('│   Password: admin123                    │');
    console.log('├─────────────────────────────────────────┤');
    console.log('│ Student:                                │');
    console.log('│   Email: student@ntt.edu.vn             │');
    console.log('│   Password: student123                  │');
    console.log('│   Code: SV2025001                       │');
    console.log('└─────────────────────────────────────────┘');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error creating test users:', error);
    process.exit(1);
  }
}

createTestUsers();
