/**
 * Script to reset admin password
 * Usage: node scripts/reset-admin-password.js
 */

require('dotenv').config();
const bcrypt = require('bcrypt');
const mysql = require('mysql2/promise');

const resetAdminPassword = async () => {
  let connection;
  
  try {
    // Kết nối database
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'ntt_student_support'
    });

    console.log('✅ Connected to database');

    // Hash password mới
    const newPassword = 'admin123';
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    
    console.log('🔒 Generated password hash:', hashedPassword);

    // Update password
    const [result] = await connection.execute(
      `UPDATE users SET password = ? WHERE email = 'admin@ntt.edu.vn'`,
      [hashedPassword]
    );

    if (result.affectedRows > 0) {
      console.log('✅ Admin password reset successfully!');
      console.log('\n📧 Email: admin@ntt.edu.vn');
      console.log('🔑 Password: admin123');
    } else {
      console.log('❌ Admin user not found!');
    }

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
};

resetAdminPassword();
