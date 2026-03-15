const { sequelize } = require('./src/config/database');

async function removeDuplicates() {
  try {
    await sequelize.authenticate();
    
    console.log('\n=== XÓA DUPLICATE RECORDS ===\n');
    
    // Tìm duplicates
    console.log('[1] Tìm duplicate records...');
    const [duplicates] = await sequelize.query(`
      SELECT student_id, course_id, attendance_date, semester, year, COUNT(*) as cnt
      FROM attendance_records
      GROUP BY student_id, course_id, attendance_date, semester, year
      HAVING COUNT(*) > 1
      LIMIT 10
    `);
    
    console.log(`  Tìm thấy ${duplicates.length} nhóm records bị duplicate\n`);
    
    if (duplicates.length > 0) {
      console.log('Mẫu duplicates:');
      duplicates.slice(0, 3).forEach((d, i) => {
        console.log(`  ${i+1}. Student ${d.student_id}, Course ${d.course_id}, Date ${d.attendance_date}: ${d.cnt} records`);
      });
      
      // Xóa duplicates, giữ lại record mới nhất
      console.log('\n[2] Xóa duplicates (giữ record mới nhất)...');
      await sequelize.query(`
        DELETE ar1 FROM attendance_records ar1
        INNER JOIN (
          SELECT student_id, course_id, attendance_date, semester, year, MAX(id) as max_id
          FROM attendance_records
          GROUP BY student_id, course_id, attendance_date, semester, year
          HAVING COUNT(*) > 1
        ) ar2
        ON ar1.student_id = ar2.student_id
        AND ar1.course_id = ar2.course_id
        AND ar1.attendance_date = ar2.attendance_date
        AND ar1.semester = ar2.semester
        AND ar1.year = ar2.year
        AND ar1.id < ar2.max_id
      `);
      console.log('✓ Đã xóa duplicates!');
    } else {
      console.log('✓ Không có duplicate!');
    }
    
    // Verify
    const [remaining] = await sequelize.query(`
      SELECT COUNT(*) as cnt FROM (
        SELECT student_id, course_id, attendance_date, semester, year, COUNT(*) as dup_cnt
        FROM attendance_records
        GROUP BY student_id, course_id, attendance_date, semester, year
        HAVING COUNT(*) > 1
      ) as duplicates
    `);
    
    if (remaining[0].cnt === 0) {
      console.log('\n✅ Database đã sạch! Không còn duplicate.');
    } else {
      console.log(`\n⚠️  Vẫn còn ${remaining[0].cnt} duplicates!`);
    }
    
    await sequelize.close();
    process.exit(0);
    
  } catch (err) {
    console.error('\n❌ LỖI:', err.message);
    process.exit(1);
  }
}

removeDuplicates();
