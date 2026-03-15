const { sequelize } = require('./src/config/database');

async function checkData() {
  try {
    console.log('\n=== Kiểm tra dữ liệu điểm danh ===\n');
    
    // Check attendance table
    const [attendance] = await sequelize.query(`
      SELECT COUNT(*) as count, MAX(created_at) as latest
      FROM attendance 
      WHERE date = '2025-01-15' AND schedule_id = 394
    `);
    console.log('Bảng ATTENDANCE (OLD):');
    console.log('  Count:', attendance[0].count);
    console.log('  Latest:', attendance[0].latest);
    
    // Check attendance_records table
    const [records] = await sequelize.query(`
      SELECT COUNT(*) as count, MAX(created_at) as latest
      FROM attendance_records 
      WHERE attendance_date = '2025-01-15' AND course_id = 1
    `);
    console.log('\nBảng ATTENDANCE_RECORDS (NEW):');
    console.log('  Count:', records[0].count);
    console.log('  Latest:', records[0].latest);
    
    // Check details from attendance_records
    const [details] = await sequelize.query(`
      SELECT id, student_id, course_id, schedule_id, status, semester, year, created_at
      FROM attendance_records 
      WHERE attendance_date = '2025-01-15' AND course_id = 1
      LIMIT 3
    `);
    console.log('\nChi tiết 3 records đầu tiên từ attendance_records:');
    details.forEach((r, idx) => {
      console.log(`  ${idx + 1}. Student ${r.student_id}: status=${r.status}, course_id=${r.course_id}, schedule_id=${r.schedule_id}, semester=${r.semester}, year=${r.year}`);
    });
    
    process.exit(0);
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
}

checkData();
