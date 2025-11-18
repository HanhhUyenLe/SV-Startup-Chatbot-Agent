require('dotenv').config();
const mysql = require('mysql2/promise');
const fs = require('fs');

(async () => {
  try {
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'ntt_student_support',
      multipleStatements: true
    });

    const path = require('path');
    const sqlPath = path.join(__dirname, 'create-exams-table.sql');
    const sql = fs.readFileSync(sqlPath, 'utf8');
    await connection.query(sql);
    
    console.log('✅ Exams table created successfully!');
    await connection.end();
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
})();
