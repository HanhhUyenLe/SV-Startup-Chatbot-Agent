/**
 * Script tạo tài khoản admin mặc định
 * Chạy: node scripts/create-admin.js
 */

require('dotenv').config();
const bcrypt = require('bcrypt');
const mysql = require('mysql2/promise');

async function createAdmin() {
  let connection;
  
  try {
    // Kết nối MySQL
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'ntt_student_support'
    });

    console.log('✅ Connected to database');

    // Kiểm tra admin đã tồn tại
    const [rows] = await connection.execute(
      'SELECT id FROM users WHERE email = ?',
      ['admin@ntt.edu.vn']
    );

    if (rows.length > 0) {
      console.log('⚠️  Admin account already exists!');
      console.log('📧 Email: admin@ntt.edu.vn');
      console.log('🔐 Password: admin123');
      await connection.end();
      process.exit(0);
    }

    // Hash password
    const hashedPassword = await bcrypt.hash('admin123', 10);

    // Insert admin
    await connection.execute(
      `INSERT INTO users (email, password, full_name, role, status, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, NOW(), NOW())`,
      ['admin@ntt.edu.vn', hashedPassword, 'Administrator', 'admin', 'active']
    );

    console.log('✅ Admin account created successfully!');
    console.log('\n📋 Login credentials:');
    console.log('📧 Email: admin@ntt.edu.vn');
    console.log('🔐 Password: admin123');
    console.log('\n⚠️  PLEASE CHANGE PASSWORD AFTER FIRST LOGIN!\n');

    await connection.end();
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    if (connection) await connection.end();
    process.exit(1);
  }
}

createAdmin();
