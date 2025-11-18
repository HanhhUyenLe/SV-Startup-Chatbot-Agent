/**
 * Quick MySQL Connection Test
 * Run: node test-db-connection.js
 */

const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const mysql = require('mysql2/promise');

async function testConnection() {
  console.log('🔍 Testing MySQL Connection...');
  console.log('Config:', {
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    user: process.env.DB_USER,
    database: process.env.DB_NAME,
    password: process.env.DB_PASSWORD ? '***' : '(empty)'
  });

  try {
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT) || 3306,
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'ntt_student_support',
      connectTimeout: 10000 // 10 seconds
    });

    console.log('✅ Connected to MySQL successfully!');

    // Test query
    const [rows] = await connection.execute('SELECT 1 + 1 AS result, NOW() AS current_time');
    console.log('✅ Test query result:', rows[0]);

    // Check database
    const [databases] = await connection.execute('SHOW DATABASES');
    console.log('✅ Available databases:', databases.map(db => db.Database));

    // Check if target database exists
    const dbExists = databases.some(db => db.Database === process.env.DB_NAME);
    if (dbExists) {
      console.log(`✅ Database "${process.env.DB_NAME}" exists`);
      
      // Check tables
      await connection.query(`USE ${process.env.DB_NAME}`);
      const [tables] = await connection.execute('SHOW TABLES');
      console.log(`✅ Tables in ${process.env.DB_NAME}:`, tables.length);
      tables.forEach(table => {
        const tableName = table[`Tables_in_${process.env.DB_NAME}`];
        console.log(`   - ${tableName}`);
      });
    } else {
      console.log(`❌ Database "${process.env.DB_NAME}" does NOT exist!`);
      console.log('💡 Create it with: CREATE DATABASE ntt_student_support CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;');
    }

    await connection.end();
    console.log('\n✅ Connection test passed!');
    process.exit(0);

  } catch (error) {
    console.error('❌ MySQL Connection Failed!');
    console.error('Error:', error.message);
    console.error('Code:', error.code);
    console.error('Errno:', error.errno);
    
    if (error.code === 'ETIMEDOUT') {
      console.log('\n💡 Possible fixes:');
      console.log('   1. Check if MySQL server is running');
      console.log('   2. Verify DB_HOST and DB_PORT in .env');
      console.log('   3. Check firewall settings');
      console.log('   4. Restart MySQL service');
    } else if (error.code === 'ECONNREFUSED') {
      console.log('\n💡 MySQL server is not listening on the specified port');
      console.log('   - Check if MySQL is running: tasklist | findstr mysqld');
      console.log('   - Verify port in my.ini: 3306 (default)');
    } else if (error.code === 'ER_ACCESS_DENIED_ERROR') {
      console.log('\n💡 Authentication failed');
      console.log('   - Check DB_USER and DB_PASSWORD in .env');
    }

    process.exit(1);
  }
}

testConnection();
