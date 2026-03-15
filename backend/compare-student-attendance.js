const AttendanceQueryHelper = require('./src/helpers/AttendanceQueryHelper');
const { sequelize } = require('./src/config/database');

async function compareStudentData() {
  console.log('=== SO SÁNH DỮ LIỆU ĐIỂM DANH SINH VIÊN NTT2903290 ===\n');
  
  const studentId = 1;
  
  // Lấy dữ liệu từ student view
  const studentCourses = await AttendanceQueryHelper.getStudentAttendanceSummary(studentId);
  
  console.log(`📚 Tìm thấy ${studentCourses.length} môn học cho sinh viên NTT2903290:\n`);
  
  // Format data để so sánh với instructor view
  const formatted = studentCourses.map(course => {
    const attendanceRate = course.total_sessions > 0 
      ? ((course.attended / course.total_sessions) * 100).toFixed(1)
      : '0.0';
    
    return {
      course_code: course.course_code,
      course_name: course.course_name,
      semester: course.semester,
      year: course.year,
      total_sessions: course.total_sessions,
      attended: course.attended,
      present: course.present,
      late: course.late,
      absent: course.absent,
      excused: course.excused,
      rate: `${attendanceRate}%`
    };
  });
  
  // Hiển thị theo định dạng dễ đọc
  console.log('| Mã môn | Tên môn | Kỳ/Năm | Tổng | Có mặt | Muộn | Vắng | Phép | Tỷ lệ |');
  console.log('|--------|---------|--------|------|--------|------|------|------|-------|');
  
  formatted.forEach(c => {
    const term = `${c.semester}/${c.year}`;
    console.log(`| ${c.course_code.padEnd(6)} | ${c.course_name.substring(0, 20).padEnd(20)} | ${term.padEnd(6)} | ${String(c.total_sessions).padStart(4)} | ${String(c.present).padStart(6)} | ${String(c.late).padStart(4)} | ${String(c.absent).padStart(4)} | ${String(c.excused).padStart(4)} | ${c.rate.padStart(5)} |`);
  });
  
  console.log('\n=== KIỂM TRA VỚI INSTRUCTOR VIEW ===\n');
  
  // Lấy 1 môn để test với instructor view
  const testCourse = studentCourses.find(c => c.course_code === 'IT101');
  if (testCourse) {
    console.log(`Kiểm tra môn ${testCourse.course_code} - Kỳ ${testCourse.semester}/${testCourse.year}:\n`);
    
    const instructorData = await AttendanceQueryHelper.getInstructorAttendanceSummary(
      testCourse.course_id,
      testCourse.semester,
      testCourse.year
    );
    
    const studentRecord = instructorData.find(s => s.student_id === studentId);
    
    console.log('Student View:');
    console.log(`  Total: ${testCourse.total_sessions}, Present: ${testCourse.present}, Absent: ${testCourse.absent}, Late: ${testCourse.late}`);
    
    console.log('\nInstructor View:');
    if (studentRecord) {
      console.log(`  Total: ${studentRecord.total_sessions}, Present: ${studentRecord.present_count}, Absent: ${studentRecord.absent_count}, Late: ${studentRecord.late_count}`);
      
      const match = testCourse.total_sessions == studentRecord.total_sessions &&
                   testCourse.present == studentRecord.present_count &&
                   testCourse.absent == studentRecord.absent_count &&
                   testCourse.late == studentRecord.late_count;
      
      console.log(`\n${match ? '✅ KHỚP!' : '❌ KHÔNG KHỚP!'}`);
    } else {
      console.log('  ❌ Không tìm thấy sinh viên trong instructor view!');
    }
  }
  
  await sequelize.close();
  process.exit(0);
}

compareStudentData().catch(err => {
  console.error('Error:', err);
  process.exit(1);
});
