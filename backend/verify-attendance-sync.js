const AttendanceQueryHelper = require('./src/helpers/AttendanceQueryHelper');

async function verifySync() {
  console.log('=== KIỂM TRA ĐỒNG BỘ ĐIỂM DANH ===\n');
  
  // Test với student NTT2903290 (student_id=1) và course IT101 (course_id=1)
  const studentId = 1;
  const courseId = 1;
  const semester = 1;  // Integer, not string
  const year = 2024;
  
  console.log(`Sinh viên: NTT2903290 (ID=${studentId})`);
  console.log(`Môn học: IT101 (ID=${courseId})`);
  console.log(`Kỳ học: Semester ${semester}, Year ${year}\n`);
  
  // 1. Lấy dữ liệu từ góc nhìn SINH VIÊN
  console.log('📚 VIEW SINH VIÊN (Student View):');
  const studentData = await AttendanceQueryHelper.getStudentAttendanceSummary(studentId);
  const studentCourse = studentData.find(c => c.course_id === courseId && c.semester === semester && c.year === year);
  
  if (studentCourse) {
    console.log(`  ✓ Course: ${studentCourse.course_code} - ${studentCourse.course_name}`);
    console.log(`  ✓ Total Sessions: ${studentCourse.total_sessions}`);
    console.log(`  ✓ Present: ${studentCourse.present}`);
    console.log(`  ✓ Late: ${studentCourse.late}`);
    console.log(`  ✓ Absent: ${studentCourse.absent}`);
    console.log(`  ✓ Excused: ${studentCourse.excused}`);
    console.log(`  ✓ Attended (Present+Late): ${studentCourse.attended}`);
    console.log(`  ✓ Attendance Rate: ${((studentCourse.attended / studentCourse.total_sessions) * 100).toFixed(1)}%\n`);
  } else {
    console.log(`  ✗ Không tìm thấy dữ liệu cho môn ${courseId}, kỳ ${semester}/${year}\n`);
  }
  
  // 2. Lấy dữ liệu từ góc nhìn GIẢNG VIÊN
  console.log('👨‍🏫 VIEW GIẢNG VIÊN (Instructor View):');
  const instructorData = await AttendanceQueryHelper.getInstructorAttendanceSummary(courseId, semester, year);
  const instructorStudent = instructorData.find(s => s.student_id === studentId);
  
  if (instructorStudent) {
    console.log(`  ✓ Student: ${instructorStudent.student_code} - ${instructorStudent.user_full_name}`);
    console.log(`  ✓ Total Sessions: ${instructorStudent.total_sessions}`);
    console.log(`  ✓ Present: ${instructorStudent.present_count}`);
    console.log(`  ✓ Late: ${instructorStudent.late_count}`);
    console.log(`  ✓ Absent: ${instructorStudent.absent_count}`);
    console.log(`  ✓ Excused: ${instructorStudent.excused_count}`);
    const attended = Number(instructorStudent.present_count) + Number(instructorStudent.late_count);
    console.log(`  ✓ Attended (Present+Late): ${attended}`);
    console.log(`  ✓ Attendance Rate: ${((attended / instructorStudent.total_sessions) * 100).toFixed(1)}%\n`);
  } else {
    console.log(`  ✗ Không tìm thấy sinh viên ${studentId} trong danh sách\n`);
  }
  
  // 3. SO SÁNH
  console.log('🔍 KẾT QUẢ SO SÁNH:');
  if (studentCourse && instructorStudent) {
    const checks = [
      { name: 'Total Sessions', student: studentCourse.total_sessions, instructor: instructorStudent.total_sessions },
      { name: 'Present', student: studentCourse.present, instructor: instructorStudent.present_count },
      { name: 'Late', student: studentCourse.late, instructor: instructorStudent.late_count },
      { name: 'Absent', student: studentCourse.absent, instructor: instructorStudent.absent_count },
      { name: 'Excused', student: studentCourse.excused, instructor: instructorStudent.excused_count }
    ];
    
    let allMatch = true;
    checks.forEach(check => {
      const match = check.student == check.instructor;
      const icon = match ? '✅' : '❌';
      console.log(`  ${icon} ${check.name}: Student=${check.student}, Instructor=${check.instructor}`);
      if (!match) allMatch = false;
    });
    
    console.log('');
    if (allMatch) {
      console.log('🎉 THÀNH CÔNG! Dữ liệu đã đồng bộ hoàn toàn giữa 2 view!');
    } else {
      console.log('⚠️  CẢNH BÁO! Vẫn còn sự khác biệt giữa 2 view!');
    }
  } else {
    console.log('  ❌ Không thể so sánh - thiếu dữ liệu từ 1 trong 2 view');
  }
  
  process.exit(0);
}

verifySync().catch(err => {
  console.error('Error:', err);
  process.exit(1);
});
