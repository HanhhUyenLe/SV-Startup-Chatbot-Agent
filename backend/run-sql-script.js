/**
 * Script để chạy SQL file và tạo enrollments table
 */

const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');

async function runSQLScript() {
  let connection;

  try {
    console.log('🔌 Connecting to database...');
    
    connection = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: '',
      database: 'ntt_student_support',
      multipleStatements: true
    });

    console.log('✅ Connected to ntt_student_support');

    // Read SQL file
    const sqlFilePath = path.join(__dirname, 'create-enrollments-table.sql');
    const sqlContent = fs.readFileSync(sqlFilePath, 'utf8');

    console.log('\n📄 Executing SQL script...\n');

    // Execute the entire SQL file at once with multipleStatements enabled
    try {
      const [results] = await connection.query(sqlContent);
      
      console.log('✅ Dropped existing table (if any)');
      console.log('✅ Created enrollments table');
      console.log('✅ Inserted seed data');
      
      // Verify data was inserted
      const [rows] = await connection.query(`
        SELECT e.*, 
               s.student_code, 
               u.full_name as student_name,
               c.code as course_code,
               c.name as course_name
        FROM enrollments e
        JOIN students s ON s.id = e.student_id
        JOIN users u ON u.id = s.user_id
        JOIN courses c ON c.id = e.course_id
        WHERE u.email = 'sv.test@ntt.edu.vn'
        ORDER BY e.semester, c.code
      `);
      
      if (rows.length > 0) {
        console.log(`\n✅ ${rows.length} enrollments created for test student`);
        console.log('\n📊 Enrollment Details:');
        console.table(rows.map(r => ({
          Code: r.course_code,
          Course: r.course_name,
          Semester: `${r.semester} ${r.academic_year}`,
          Status: r.status,
          Midterm: r.midterm_score || '-',
          Final: r.final_score || '-',
          Grade: r.grade || '-'
        })));
      }
      
    } catch (error) {
      console.error(`❌ Error executing SQL script:`);
      console.error(error.message);
      throw error;
    }

    console.log('\n✅ SQL script executed successfully!');
    console.log('\n🎉 Next steps:');
    console.log('   1. Run: node backend/test-enrollments.js (to verify)');
    console.log('   2. Implement Schedule API');
    console.log('   3. Implement Attendance Stats API');

  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
      console.log('\n🔌 Database connection closed');
    }
  }
}

// Run the script
runSQLScript();
