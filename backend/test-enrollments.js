/**
 * Test Enrollments Table
 * ======================
 * Verify enrollments table creation and seed data
 */

const mysql = require('mysql2/promise');
require('dotenv').config();

async function testEnrollments() {
  let connection;
  
  try {
    console.log('🧪 Testing Enrollments Table\n');
    
    // Connect
    console.log('🔌 Connecting to database...');
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'ntt_student_support',
      multipleStatements: true
    });
    console.log('✅ Connected\n');
    
    // Check if table exists
    console.log('[1/4] Checking if enrollments table exists...');
    const [tables] = await connection.execute(
      "SHOW TABLES LIKE 'enrollments'"
    );
    
    if (tables.length === 0) {
      console.log('   ❌ Table does not exist!');
      console.log('   Run: mysql < backend/create-enrollments-table.sql\n');
      return;
    }
    console.log('   ✅ Table exists\n');
    
    // Get table structure
    console.log('[2/4] Checking table structure...');
    const [columns] = await connection.execute('DESCRIBE enrollments');
    console.table(columns.map(c => ({
      Field: c.Field,
      Type: c.Type,
      Null: c.Null,
      Key: c.Key,
      Default: c.Default
    })));
    
    // Get test student enrollments
    console.log('\n[3/4] Getting test student enrollments...');
    const [enrollments] = await connection.execute(`
      SELECT 
        e.id,
        s.student_code,
        u.full_name as student_name,
        c.code as course_code,
        c.name as course_name,
        e.semester,
        e.academic_year,
        e.status,
        e.midterm_score,
        e.final_score,
        e.total_score,
        e.grade
      FROM enrollments e
      JOIN students s ON s.id = e.student_id
      JOIN users u ON u.id = s.user_id
      JOIN courses c ON c.id = e.course_id
      WHERE u.email = 'sv.test@ntt.edu.vn'
      ORDER BY e.academic_year DESC, e.semester, c.code
    `);
    
    if (enrollments.length === 0) {
      console.log('   ⚠️  No enrollments found for test student!');
      console.log('   Run: mysql < backend/create-enrollments-table.sql\n');
      return;
    }
    
    console.table(enrollments);
    
    // Summary
    console.log('\n[4/4] Summary:');
    const [summary] = await connection.execute(`
      SELECT 
        COUNT(*) as total_enrollments,
        SUM(CASE WHEN status = 'enrolled' THEN 1 ELSE 0 END) as currently_enrolled,
        SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed,
        SUM(CASE WHEN status = 'dropped' THEN 1 ELSE 0 END) as dropped,
        SUM(CASE WHEN status = 'failed' THEN 1 ELSE 0 END) as failed
      FROM enrollments e
      JOIN students s ON s.id = e.student_id
      JOIN users u ON u.id = s.user_id
      WHERE u.email = 'sv.test@ntt.edu.vn'
    `);
    
    console.table(summary);
    
    console.log('\n✅ Enrollments table test completed!\n');
    console.log('📋 Next Steps:');
    console.log('   1. Implement GET /api/student/schedule');
    console.log('   2. Implement GET /api/student/attendance/stats');
    console.log('   3. Implement GET /api/student/academic/stats\n');
    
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
testEnrollments();
