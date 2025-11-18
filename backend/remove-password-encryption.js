/**
 * Remove Password Encryption Script
 * ==================================
 * Chuyển passwords từ bcrypt hash về plaintext "123456"
 * 
 * Usage:
 *   node remove-password-encryption.js
 */

const mysql = require('mysql2/promise');
require('dotenv').config();

async function removeBcryptPasswords() {
  let connection;
  
  try {
    console.log('🔓 Removing password encryption...\n');
    
    // 1. Connect to database
    console.log('🔌 Connecting to database...');
    const dbPassword = process.env.DB_PASSWORD || '';
    console.log(`   Host: ${process.env.DB_HOST || 'localhost'}`);
    console.log(`   User: ${process.env.DB_USER || 'root'}`);
    console.log(`   Database: ${process.env.DB_NAME || 'ntt_student_support'}`);
    
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: dbPassword,
      database: process.env.DB_NAME || 'ntt_student_support'
    });
    console.log('✅ Connected to database\n');
    
    // 2. Update test user passwords to plaintext
    const plainPassword = '123456';
    const testEmails = [
      'gv.nguyen@ntt.edu.vn',
      'gv.tran@ntt.edu.vn',
      'gv.le@ntt.edu.vn'
    ];
    
    console.log('📊 Updating passwords to plaintext:');
    console.log(`   New password: "${plainPassword}"\n`);
    
    for (const email of testEmails) {
      const [result] = await connection.execute(
        'UPDATE users SET password = ? WHERE email = ?',
        [plainPassword, email]
      );
      
      if (result.affectedRows > 0) {
        console.log(`   ✅ ${email} → plaintext password`);
      } else {
        console.log(`   ⚠️  ${email} - User not found`);
      }
    }
    
    // 3. Verify updates
    console.log('\n🔍 Verification:');
    const [rows] = await connection.execute(
      `SELECT email, 
              password,
              role,
              status
       FROM users 
       WHERE email IN (?, ?, ?)`,
      testEmails
    );
    
    console.table(rows);
    
    console.log('\n✅ Password encryption removed successfully!');
    console.log('   Passwords are now stored as plaintext.');
    console.log('   You can login with:');
    console.log('   - Email: gv.nguyen@ntt.edu.vn');
    console.log('   - Password: 123456 (plaintext)\n');
    console.log('⚠️  NOTE: Remember to update user.model.js to remove bcrypt.compare()!\n');
    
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

// Run the script
removeBcryptPasswords();
