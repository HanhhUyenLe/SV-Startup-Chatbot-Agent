const { sequelize } = require('./src/config/database');

async function cleanup() {
  try {
    console.log('\n=== Xóa dữ liệu test ===\n');
    
    // Delete test data for 2025-01-15
    const [deleteAttendance] = await sequelize.query(`
      DELETE FROM attendance 
      WHERE date = '2025-01-15' AND schedule_id = 394
    `);
    console.log(`✓ Đã xóa ${deleteAttendance.affectedRows} records từ attendance`);
    
    const [deleteRecords] = await sequelize.query(`
      DELETE FROM attendance_records 
      WHERE attendance_date = '2025-01-15' AND course_id = 1
    `);
    console.log(`✓ Đã xóa ${deleteRecords.affectedRows} records từ attendance_records`);
    
    // Also delete for test dates
    await sequelize.query(`DELETE FROM attendance WHERE date IN ('2025-01-16', '2025-01-17', '2025-01-18') AND schedule_id = 394`);
    await sequelize.query(`DELETE FROM attendance_records WHERE attendance_date IN ('2025-01-16', '2025-01-17', '2025-01-18') AND course_id = 1`);
    console.log(`✓ Đã xóa dữ liệu cho các ngày test khác`);
    
    console.log('\nCleanup hoàn tất!\n');
    process.exit(0);
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
}

cleanup();
