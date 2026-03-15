const { sequelize } = require('./src/config/database');

async function addUniqueConstraint() {
  try {
    await sequelize.authenticate();
    
    console.log('\n=== THÊM UNIQUE CONSTRAINT VÀO ATTENDANCE_RECORDS ===\n');
    
    // Drop constraint cũ nếu có
    console.log('[1] Xóa constraint cũ (nếu có)...');
    try {
      await sequelize.query('ALTER TABLE attendance_records DROP INDEX unique_attendance_record');
      console.log('✓ Đã xóa constraint cũ');
    } catch (err) {
      console.log('  (Không có constraint cũ)');
    }
    
    // Add unique constraint
    console.log('\n[2] Thêm UNIQUE constraint mới...');
    await sequelize.query(`
      ALTER TABLE attendance_records 
      ADD CONSTRAINT unique_attendance_record 
      UNIQUE (student_id, course_id, attendance_date, semester, year)
    `);
    console.log('✓ Đã thêm UNIQUE constraint!');
    
    console.log('\n✅ HOÀN TẤT! Database đã được cập nhật.');
    console.log('   UNIQUE KEY: (student_id, course_id, attendance_date, semester, year)');
    
    await sequelize.close();
    process.exit(0);
    
  } catch (err) {
    console.error('\n❌ LỖI:', err.message);
    process.exit(1);
  }
}

addUniqueConstraint();
