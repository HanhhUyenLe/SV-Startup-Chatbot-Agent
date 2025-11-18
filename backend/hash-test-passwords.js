/**
 * Hash Test Passwords Script
 * ===========================
 * Tạo bcrypt hash cho password "123456" và update vào database
 * 
 * Usage:
 *   node hash-test-passwords.js
 */

const bcrypt = require('bcrypt');
const mysql = require('mysql2/promise');
require('dotenv').config();

async function hashTestPasswords() {
  let connection;
  
  try {
    console.log('🔐 Starting password hashing...\n');
    
    // 1. Generate bcrypt hash for "123456"
    const plainPassword = '123456';
    const saltRounds = 10;
    console.log(`📝 Hashing password: "${plainPassword}"`);
    console.log(`   Salt rounds: ${saltRounds}`);
    
    const hashedPassword = await bcrypt.hash(plainPassword, saltRounds);
    console.log(`✅ Hash generated: ${hashedPassword}\n`);
    
    // 2. Connect to database
    console.log('🔌 Connecting to database...');
    
    // Try to get password from .env, if empty use empty string
    const dbPassword = process.env.DB_PASSWORD || '';
    console.log(`   Host: ${process.env.DB_HOST || 'localhost'}`);
    console.log(`   User: ${process.env.DB_USER || 'root'}`);
    console.log(`   Database: ${process.env.DB_NAME || 'ntt_student_support'}`);
    console.log(`   Password: ${dbPassword ? '***' : '(empty string)'}`);
    
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: dbPassword,
      database: process.env.DB_NAME || 'ntt_student_support'
    });
    console.log('✅ Connected to database\n');
    
    // 3. Update test user passwords
    const testEmails = [
      'gv.nguyen@ntt.edu.vn',
      'gv.tran@ntt.edu.vn',
      'gv.le@ntt.edu.vn'
    ];
    
    console.log('📊 Updating passwords for test accounts:');
    for (const email of testEmails) {
      const [result] = await connection.execute(
        'UPDATE users SET password = ? WHERE email = ?',
        [hashedPassword, email]
      );
      
      if (result.affectedRows > 0) {
        console.log(`   ✅ ${email}`);
      } else {
        console.log(`   ⚠️  ${email} - User not found`);
      }
    }
    
    // 4. Verify updates
    console.log('\n🔍 Verification:');
    const [rows] = await connection.execute(
      `SELECT email, 
              LEFT(password, 29) as password_hash,
              role,
              status
       FROM users 
       WHERE email IN (?, ?, ?)`,
      testEmails
    );
    
    console.table(rows);
    
    // 5. Test bcrypt.compare()
    console.log('\n🧪 Testing bcrypt.compare():');
    for (const row of rows) {
      const isMatch = await bcrypt.compare(plainPassword, row.password_hash + '...');
      console.log(`   ${row.email}: ${isMatch ? '✅ Match' : '❌ No match'}`);
    }
    
    console.log('\n✅ Password hashing completed successfully!');
    console.log('   You can now login with:');
    console.log('   - Email: gv.nguyen@ntt.edu.vn');
    console.log('   - Password: 123456\n');
    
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
hashTestPasswords();
