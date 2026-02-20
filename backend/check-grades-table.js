const mysql = require('mysql2/promise');

async function checkGradesTable() {
  try {
    const conn = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: '',
      database: 'ntt_student_support'
    });

    const [columns] = await conn.execute('DESCRIBE student_grades');
    
    console.log('\n=== Cấu trúc bảng student_grades ===\n');
    columns.forEach(col => {
      console.log(`${col.Field} (${col.Type})`);
    });

    await conn.end();
  } catch (err) {
    console.error('❌ Lỗi:', err.message);
    process.exit(1);
  }
}

checkGradesTable();
