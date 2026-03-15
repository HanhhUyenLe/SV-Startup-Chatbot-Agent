const { sequelize } = require('./src/models');

(async () => {
  console.log('\n=== DỮ LIỆU SINH VIÊN NTT2903290 ===\n');
  
  const [data] = await sequelize.query(`
    SELECT s.student_code, s.id, ar.attendance_date, ar.status 
    FROM attendance_records ar 
    JOIN students s ON ar.student_id = s.id 
    WHERE s.student_code = 'NTT2903290' AND ar.course_id = 1 
    ORDER BY ar.attendance_date DESC
  `);
  
  console.log('Chi tiết điểm danh (course_id=1):');
  console.table(data);
  
  const [summary] = await sequelize.query(`
    SELECT 
      COUNT(DISTINCT ar.attendance_date) as total_sessions,
      COUNT(DISTINCT CASE WHEN ar.status='present' THEN ar.attendance_date END) as present,
      COUNT(DISTINCT CASE WHEN ar.status='late' THEN ar.attendance_date END) as late,
      COUNT(DISTINCT CASE WHEN ar.status='absent' THEN ar.attendance_date END) as absent,
      COUNT(DISTINCT CASE WHEN ar.status='excused' THEN ar.attendance_date END) as excused
    FROM attendance_records ar 
    JOIN students s ON ar.student_id = s.id 
    WHERE s.student_code='NTT2903290' AND ar.course_id=1
  `);
  
  console.log('\nThống kê (COUNT DISTINCT):');
  console.table(summary);
  console.log('\nTổng = present + late + absent + excused =', 
    summary[0].present + summary[0].late + summary[0].absent + summary[0].excused);
  
  await sequelize.close();
  process.exit(0);
})();
