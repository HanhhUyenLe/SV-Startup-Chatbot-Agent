const AttendanceQueryHelper = require('./src/helpers/AttendanceQueryHelper');

(async () => {
  console.log('\n=== TEST ATTENDANCE QUERY HELPER ===\n');
  
  // Test student view
  console.log('1. Testing STUDENT VIEW (student_id=1):');
  const studentResults = await AttendanceQueryHelper.getStudentAttendanceSummary(1);
  console.log('\nStudent courses:');
  studentResults.forEach(c => {
    console.log(`- ${c.course_code}: Total=${c.total_sessions}, Present=${c.present}, Late=${c.late}, Absent=${c.absent}, Excused=${c.excused}, Sum=${Number(c.present)+Number(c.late)+Number(c.absent)+Number(c.excused)}`);
  });
  
  // Test instructor view
  console.log('\n2. Testing INSTRUCTOR VIEW (course_id=1):');
  const instructorResults = await AttendanceQueryHelper.getInstructorAttendanceSummary(1);
  console.log('\nInstructor students:');
  instructorResults.forEach(s => {
    console.log(`- ${s.student_code}: Total=${s.total_sessions}, Present=${s.present_count}, Late=${s.late_count}, Absent=${s.absent_count}, Excused=${s.excused_count}, Sum=${Number(s.present_count)+Number(s.late_count)+Number(s.absent_count)+Number(s.excused_count)}`);
  });
  
  // Find NTT2903290 in both
  console.log('\n3. VERIFICATION - NTT2903290:');
  const studentCourse = studentResults.find(c => c.course_code === 'IT101');
  const instructorStudent = instructorResults.find(s => s.student_code === 'NTT2903290');
  
  console.log('\nStudent View (IT101):');
  if (studentCourse) {
    console.log(`  Total: ${studentCourse.total_sessions}`);
    console.log(`  Present: ${studentCourse.present}`);
    console.log(`  Late: ${studentCourse.late}`);
    console.log(`  Absent: ${studentCourse.absent}`);
    console.log(`  Excused: ${studentCourse.excused}`);
    console.log(`  Attendance Rate: ${((Number(studentCourse.present) + Number(studentCourse.late)) / Number(studentCourse.total_sessions) * 100).toFixed(1)}%`);
  } else {
    console.log('  NOT FOUND');
  }
  
  console.log('\nInstructor View (NTT2903290):');
  if (instructorStudent) {
    console.log(`  Total: ${instructorStudent.total_sessions}`);
    console.log(`  Present: ${instructorStudent.present_count}`);
    console.log(`  Late: ${instructorStudent.late_count}`);
    console.log(`  Absent: ${instructorStudent.absent_count}`);
    console.log(`  Excused: ${instructorStudent.excused_count}`);
    console.log(`  Attendance Rate: ${((Number(instructorStudent.present_count) + Number(instructorStudent.late_count)) / Number(instructorStudent.total_sessions) * 100).toFixed(1)}%`);
  } else {
    console.log('  NOT FOUND');
  }
  
  console.log('\n✅ KIỂM TRA ĐỒNG NHẤT:');
  if (studentCourse && instructorStudent) {
    const match = 
      studentCourse.total_sessions == instructorStudent.total_sessions &&
      studentCourse.present == instructorStudent.present_count &&
      studentCourse.late == instructorStudent.late_count &&
      studentCourse.absent == instructorStudent.absent_count &&
      studentCourse.excused == instructorStudent.excused_count;
    
    console.log(match ? '  ✅ DỮ LIỆU ĐỒNG NHẤT 100%!' : '  ❌ DỮ LIỆU CHƯA ĐỒNG NHẤT');
  }
  
  process.exit(0);
})();
