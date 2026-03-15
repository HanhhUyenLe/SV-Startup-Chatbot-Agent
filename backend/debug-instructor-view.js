const AttendanceQueryHelper = require('./src/helpers/AttendanceQueryHelper');
const { sequelize } = require('./src/config/database');

async function debugInstructorView() {
  console.log('=== DEBUG INSTRUCTOR VIEW - SCHEDULE 380 ===\n');
  
  // Get schedule info
  const [schedules] = await sequelize.query('SELECT * FROM schedules WHERE id=380');
  const schedule = schedules[0];
  
  console.log('Schedule 380:');
  console.log(`  course_id: ${schedule.course_id}`);
  console.log(`  semester: "${schedule.semester}" (type: ${typeof schedule.semester})`);
  console.log(`  academic_year: ${schedule.academic_year} (type: ${typeof schedule.academic_year})`);
  console.log('');
  
  // Test với parseInt
  const semesterInt = parseInt(schedule.semester, 10);
  console.log(`After parseInt: semester=${semesterInt} (type: ${typeof semesterInt})\n`);
  
  // Call helper với đúng parameters
  console.log('Calling AttendanceQueryHelper.getInstructorAttendanceSummary(');
  console.log(`  courseId=${schedule.course_id},`);
  console.log(`  semester=${semesterInt},`);
  console.log(`  year=${schedule.academic_year}`);
  console.log(');\n');
  
  const results = await AttendanceQueryHelper.getInstructorAttendanceSummary(
    schedule.course_id,
    semesterInt,
    schedule.academic_year
  );
  
  console.log(`Found ${results.length} students:\n`);
  
  results.forEach(student => {
    console.log(`${student.student_code} - ${student.user_full_name}:`);
    console.log(`  Total: ${student.total_sessions}`);
    console.log(`  Present: ${student.present_count}`);
    console.log(`  Late: ${student.late_count}`);
    console.log(`  Absent: ${student.absent_count}`);
    console.log(`  Excused: ${student.excused_count}`);
    console.log('');
  });
  
  // Find NTT2903290
  const targetStudent = results.find(s => s.student_code === 'NTT2903290');
  if (targetStudent) {
    console.log('=== NTT2903290 ===');
    console.log(`Total Sessions: ${targetStudent.total_sessions}`);
    console.log(`Present: ${targetStudent.present_count}`);
    console.log(`Late: ${targetStudent.late_count}`);
    console.log(`Absent: ${targetStudent.absent_count}`);
    console.log('');
    
    const total = Number(targetStudent.total_sessions);
    const expected = Number(targetStudent.present_count) + Number(targetStudent.late_count) + Number(targetStudent.absent_count) + Number(targetStudent.excused_count);
    console.log(`Sum check: ${targetStudent.present_count} + ${targetStudent.late_count} + ${targetStudent.absent_count} + ${targetStudent.excused_count} = ${expected}`);
    console.log(`Total = ${total}`);
    console.log(total === expected ? '✅ SUM MATCHES' : '❌ SUM DOES NOT MATCH');
  }
  
  await sequelize.close();
  process.exit(0);
}

debugInstructorView().catch(err => {
  console.error('Error:', err);
  process.exit(1);
});
