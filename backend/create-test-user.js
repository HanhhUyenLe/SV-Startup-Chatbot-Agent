// Create test user for grades export testing
const { sequelize } = require('./src/config/database');
const bcrypt = require('bcrypt');

async function createTestUser() {
  try {
    await sequelize.authenticate();
    console.log('✅ Database connected');

    // Check if user exists
    const [existingUsers] = await sequelize.query(
      `SELECT id, email, role FROM users WHERE email = 'student1@ntt.edu.vn'`
    );

    if (existingUsers.length > 0) {
      console.log('✅ User already exists:', existingUsers[0]);
      
      // Check student record
      const [students] = await sequelize.query(
        `SELECT s.*, m.name as major_name 
         FROM students s 
         LEFT JOIN majors m ON s.major_id = m.id 
         WHERE s.user_id = ?`,
        { replacements: [existingUsers[0].id] }
      );
      
      if (students.length > 0) {
        console.log('✅ Student record exists:', students[0]);
        
        // Check grades
        const [grades] = await sequelize.query(
          `SELECT COUNT(*) as count FROM student_grades WHERE student_id = ?`,
          { replacements: [students[0].id] }
        );
        console.log(`✅ Student has ${grades[0].count} grade records`);
        
        console.log('\n📋 Login credentials:');
        console.log('Email: student1@ntt.edu.vn');
        console.log('Password: password123');
      } else {
        console.log('❌ No student record found for this user');
      }
    } else {
      // Create new user
      const hashedPassword = await bcrypt.hash('password123', 10);
      
      const [result] = await sequelize.query(
        `INSERT INTO users (email, password, role, full_name, phone, address, date_of_birth, gender, created_at, updated_at)
         VALUES ('student1@ntt.edu.vn', ?, 'student', 'Nguyễn Văn Test', '0123456789', 'Hà Nội', '2000-01-01', 'male', NOW(), NOW())`,
        { replacements: [hashedPassword] }
      );
      
      console.log('✅ User created with ID:', result.insertId);
      console.log('\n📋 Login credentials:');
      console.log('Email: student1@ntt.edu.vn');
      console.log('Password: password123');
    }

    await sequelize.close();
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

createTestUser();
