const { sequelize } = require('./src/models');
const AttendanceQueryHelper = require('./src/helpers/AttendanceQueryHelper');

(async () => {
  // 1. Check schedule info
  const [schedule] = await sequelize.query('SELECT id, course_id, semester, academic_year FROM schedules WHERE id = 380');
  console.log('=== SCHEDULE 380 INFO ===');
  console.table(schedule);
  
  // 2. Test instructor query with actual semester
  console.log('\n=== INSTRUCTOR QUERY (semester=1) ===');
  const instructorResults = await AttendanceQueryHelper.getInstructorAttendanceSummary(1, '1', null);
  const ntt2903290 = instructorResults.find(s => s.student_code === 'NTT2903290');
  console.log('NTT2903290 result:');
  console.table(ntt2903290 ? [ntt2903290] : ['NOT FOUND']);
  
  // 3. Test student query for same semester
  console.log('\n=== STUDENT QUERY (all semesters) ===');
  const studentResults = await AttendanceQueryHelper.getStudentAttendanceSummary(1);
  const it101Courses = studentResults.filter(c => c.course_id === 1);
  console.log('All IT101 (course_id=1) enrollments for student 1:');
  console.table(it101Courses);
  
  // 4. Verify data consistency
  if (ntt2903290 && it101Courses.length > 0) {
    console.log('\n=== DATA COMPARISON ===');
    const sem1Course = it101Courses.find(c => c.semester == '1');
    if (sem1Course) {
      console.log('Instructor view (NTT2903290, semester 1):');
      console.log(`  Total: ${ntt2903290.total_sessions}`);
      console.log(`  Present: ${ntt2903290.present_count}`);
      console.log(`  Late: ${ntt2903290.late_count}`);
      console.log(`  Absent: ${ntt2903290.absent_count}`);
      
      console.log('\nStudent view (IT101, semester 1):');
      console.log(`  Total: ${sem1Course.total_sessions}`);
      console.log(`  Present: ${sem1Course.present}`);
      console.log(`  Late: ${sem1Course.late}`);
      console.log(`  Absent: ${sem1Course.absent}`);
      
      const match = 
        ntt2903290.total_sessions == sem1Course.total_sessions &&
        ntt2903290.present_count == sem1Course.present &&
        ntt2903290.late_count == sem1Course.late &&
        ntt2903290.absent_count == sem1Course.absent;
      
      console.log(`\n${match ? '✅ ĐỒNG NHẤT' : '❌ CHƯA ĐỒNG NHẤT'}`);
    } else {
      console.log('Student không có semester 1 trong kết quả');
    }
  }
  
  await sequelize.close();
})();
