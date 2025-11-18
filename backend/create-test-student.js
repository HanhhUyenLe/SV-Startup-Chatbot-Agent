/**
 * Create Test Student User
 * =========================
 * Tạo 1 sinh viên thật để test student home page
 */

const mysql = require('mysql2/promise');
require('dotenv').config();

async function createTestStudent() {
  let connection;
  
  try {
    console.log('👨‍🎓 Creating Test Student User...\n');
    
    // Connect to database
    console.log('🔌 Connecting to database...');
    const dbPassword = process.env.DB_PASSWORD || '';
    
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: dbPassword,
      database: process.env.DB_NAME || 'ntt_student_support'
    });
    console.log('✅ Connected\n');
    
    // 1. Check if test student already exists
    console.log('[1/4] Checking if test student exists...');
    const [existingUsers] = await connection.execute(
      'SELECT id FROM users WHERE email = ?',
      ['sv.test@ntt.edu.vn']
    );
    
    if (existingUsers.length > 0) {
      console.log('   ⚠️  Test student already exists!');
      console.log('   Deleting old test student...\n');
      
      // Delete old test student
      await connection.execute('DELETE FROM students WHERE user_id = ?', [existingUsers[0].id]);
      await connection.execute('DELETE FROM users WHERE id = ?', [existingUsers[0].id]);
      console.log('   ✅ Deleted old test student\n');
    }
    
    // 2. Get a major_id
    console.log('[2/4] Getting major information...');
    const [majors] = await connection.execute(
      'SELECT id, code, name FROM majors LIMIT 1'
    );
    
    if (majors.length === 0) {
      console.log('   ❌ No majors found! Please import majors data first.');
      return;
    }
    
    const major = majors[0];
    console.log(`   ✅ Found major: ${major.name} (${major.code})\n`);
    
    // 3. Create user
    console.log('[3/4] Creating user account...');
    const [userResult] = await connection.execute(
      `INSERT INTO users (email, password, full_name, role, status, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, NOW(), NOW())`,
      ['sv.test@ntt.edu.vn', '123456', 'Nguyễn Văn Test', 'student', 'active']
    );
    
    const userId = userResult.insertId;
    console.log(`   ✅ User created with ID: ${userId}\n`);
    
    // 4. Create student
    console.log('[4/4] Creating student record...');
    await connection.execute(
      `INSERT INTO students (
        user_id, student_code, major_id, phone, address, 
        date_of_birth, gender, status, gpa, enrollment_year,
        created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())`,
      [
        userId,
        'NTT2024001',
        major.id,
        '0901234567',
        '123 Nguyễn Tất Thành, Quận 4, TP.HCM',
        '2005-01-15',
        'male',
        'active',
        3.45,
        2024
      ]
    );
    
    console.log('   ✅ Student record created\n');
    
    // Verify
    console.log('🔍 Verification:');
    const [student] = await connection.execute(
      `SELECT 
        u.id as user_id,
        u.email,
        u.full_name,
        u.role,
        s.student_code,
        s.major_id,
        m.name as major_name,
        s.gpa,
        s.enrollment_year
      FROM users u
      JOIN students s ON s.user_id = u.id
      LEFT JOIN majors m ON m.id = s.major_id
      WHERE u.email = 'sv.test@ntt.edu.vn'`
    );
    
    console.table(student);
    
    console.log('\n✅ Test student created successfully!\n');
    console.log('📋 Login credentials:');
    console.log('   Email: sv.test@ntt.edu.vn');
    console.log('   Password: 123456');
    console.log('   Student Code: NTT2024001');
    console.log('   Role: student\n');
    console.log('⚠️  NOTE: User gv.nguyen@ntt.edu.vn is ADMIN, not student!');
    console.log('   Use sv.test@ntt.edu.vn to test student home page.\n');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error(error);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
      console.log('🔌 Database connection closed');
    }
  }
}

// Run
createTestStudent();
