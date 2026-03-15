const { sequelize } = require('./src/config/database');
const AttendanceQueryHelper = require('./src/helpers/AttendanceQueryHelper');

async function testSV2024003() {
  console.log('=== Testing SV2024003 Attendance ===\n');
  
  try {
    // Find student ID
    const [studentResult] = await sequelize.query(
      "SELECT id, student_code FROM students WHERE student_code = 'SV2024003'"
    );
    
    if (studentResult.length === 0) {
      console.log('❌ Student SV2024003 not found');
      return;
    }
    
    const student = studentResult[0];
    console.log(`Found student: ID=${student.id}, Code=${student.student_code}\n`);
    
    // Get all attendance records for this student
    const [allRecords] = await sequelize.query(`
      SELECT 
        course_id,
        semester,
        year,
        COUNT(DISTINCT attendance_date) as total_sessions,
        SUM(CASE WHEN status='present' THEN 1 ELSE 0 END) as present,
        SUM(CASE WHEN status='late' THEN 1 ELSE 0 END) as late,
        SUM(CASE WHEN status='absent' THEN 1 ELSE 0 END) as absent
      FROM attendance_records
      WHERE student_id = ${student.id}
      GROUP BY course_id, semester, year
      ORDER BY year DESC, semester DESC, course_id
    `);
    
    console.log('All attendance records by semester/year:');
    allRecords.forEach(rec => {
      console.log(`  Course ${rec.course_id} | Semester ${rec.semester}/${rec.year}: ${rec.total_sessions} sessions (${rec.present} present, ${rec.late} late, ${rec.absent} absent)`);
    });
    
    // Test AttendanceQueryHelper for student view
    console.log('\n--- Student View (using AttendanceQueryHelper.getStudentAttendanceSummary) ---');
    const studentSummary = await AttendanceQueryHelper.getStudentAttendanceSummary(student.id);
    studentSummary.forEach(row => {
      console.log(`${row.course_code} - ${row.course_name} | Semester ${row.semester}/${row.year}:`);
      console.log(`  Total: ${row.total_sessions}, Present: ${row.present}, Late: ${row.late}, Absent: ${row.absent}`);
    });
    
    // Test instructor view for schedule 380 (IT101, Semester 1/2024)
    console.log('\n--- Instructor View for Schedule 380 (IT101, Semester 1/2024) ---');
    const [scheduleResult] = await sequelize.query(
      "SELECT id, course_id, semester, academic_year FROM schedules WHERE id = 380"
    );
    
    if (scheduleResult.length > 0) {
      const schedule = scheduleResult[0];
      console.log(`Schedule: course_id=${schedule.course_id}, semester=${schedule.semester}, year=${schedule.academic_year}`);
      
      const instructorSummary = await AttendanceQueryHelper.getInstructorAttendanceSummary(
        schedule.course_id,
        parseInt(schedule.semester, 10),
        schedule.academic_year
      );
      
      const sv2024003 = instructorSummary.find(s => s.student_code === 'SV2024003');
      if (sv2024003) {
        console.log(`\nSV2024003 in instructor view:`);
        console.log(`  Total: ${sv2024003.total_sessions}`);
        console.log(`  Present: ${sv2024003.present_count}`);
        console.log(`  Late: ${sv2024003.late_count}`);
        console.log(`  Absent: ${sv2024003.absent_count}`);
      } else {
        console.log('\n❌ SV2024003 not found in schedule 380');
      }
    }
    
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await sequelize.close();
  }
}

testSV2024003();
