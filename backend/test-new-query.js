const { sequelize } = require('./src/models');

(async () => {
  console.log('\n=== TEST QUERY MỚI - NTT2903290 ===\n');
  
  // Query mới với priority logic
  const [summary] = await sequelize.query(`
    SELECT 
      final_status.student_id,
      COUNT(DISTINCT final_status.attendance_date) as total_sessions,
      SUM(CASE WHEN final_status.final_status = 'present' THEN 1 ELSE 0 END) as present_count,
      SUM(CASE WHEN final_status.final_status = 'absent' THEN 1 ELSE 0 END) as absent_count,
      SUM(CASE WHEN final_status.final_status = 'late' THEN 1 ELSE 0 END) as late_count,
      SUM(CASE WHEN final_status.final_status = 'excused' THEN 1 ELSE 0 END) as excused_count,
      final_status.student_code
    FROM (
      SELECT 
        ar.student_id,
        ar.attendance_date,
        s.student_code,
        CASE 
          WHEN MAX(CASE WHEN ar.status = 'present' THEN 1 ELSE 0 END) = 1 THEN 'present'
          WHEN MAX(CASE WHEN ar.status = 'late' THEN 1 ELSE 0 END) = 1 THEN 'late'
          WHEN MAX(CASE WHEN ar.status = 'excused' THEN 1 ELSE 0 END) = 1 THEN 'excused'
          ELSE 'absent'
        END as final_status
      FROM attendance_records ar
      JOIN students s ON ar.student_id = s.id
      WHERE ar.course_id = 1 AND s.student_code = 'NTT2903290'
      GROUP BY ar.student_id, ar.attendance_date, s.student_code
    ) as final_status
    GROUP BY final_status.student_id, final_status.student_code
  `);
  
  console.log('Thống kê (với priority logic):');
  console.table(summary);
  
  if (summary.length > 0) {
    const row = summary[0];
    console.log('\nKiểm tra tổng:');
    console.log(`Total = ${row.total_sessions}`);
    console.log(`Present + Late + Absent + Excused = ${Number(row.present_count) + Number(row.late_count) + Number(row.absent_count) + Number(row.excused_count)}`);
    console.log(`Attendance rate = (${row.present_count} + ${row.late_count}) / ${row.total_sessions} * 100 = ${((Number(row.present_count) + Number(row.late_count)) / Number(row.total_sessions) * 100).toFixed(1)}%`);
  }
  
  await sequelize.close();
  process.exit(0);
})();
