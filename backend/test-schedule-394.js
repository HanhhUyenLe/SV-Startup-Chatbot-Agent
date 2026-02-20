const { sequelize } = require('./src/config/database');
const AttendanceQueryHelper = require('./src/helpers/AttendanceQueryHelper');

async function testSchedule394() {
  console.log('=== Testing Schedule 394 (semester 1/null) ===\n');
  
  try {
    const [schedules] = await sequelize.query('SELECT * FROM schedules WHERE id=394');
    
    if (schedules.length === 0) {
      console.log('❌ Schedule 394 not found');
      return;
    }
    
    const schedule = schedules[0];
    console.log('Schedule 394:');
    console.log(`  course_id: ${schedule.course_id}`);
    console.log(`  semester: "${schedule.semester}" (type: ${typeof schedule.semester})`);
    console.log(`  academic_year: ${schedule.academic_year} (type: ${typeof schedule.academic_year})`);
    
    console.log(`\nAfter parseInt: semester=${parseInt(schedule.semester, 10)} (type: ${typeof parseInt(schedule.semester, 10)})`);
    
    console.log(`\nCalling AttendanceQueryHelper.getInstructorAttendanceSummary(`);
    console.log(`  courseId=${schedule.course_id},`);
    console.log(`  semester=${parseInt(schedule.semester, 10)},`);
    console.log(`  year=${schedule.academic_year}`);
    console.log(`);\n`);
    
    const results = await AttendanceQueryHelper.getInstructorAttendanceSummary(
      schedule.course_id,
      parseInt(schedule.semester, 10),
      schedule.academic_year  // This will be NULL!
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
    
    // Check SV2024003
    const sv2024003 = results.find(s => s.student_code === 'SV2024003');
    if (sv2024003) {
      console.log('=== SV2024003 ===');
      console.log(`Total Sessions: ${sv2024003.total_sessions}`);
      console.log(`Present: ${sv2024003.present_count}`);
      console.log(`Late: ${sv2024003.late_count}`);
      console.log(`Absent: ${sv2024003.absent_count}`);
      
      const sum = sv2024003.present_count + sv2024003.late_count + sv2024003.absent_count + sv2024003.excused_count;
      console.log(`\nSum check: ${sv2024003.present_count} + ${sv2024003.late_count} + ${sv2024003.absent_count} + ${sv2024003.excused_count} = ${sum}`);
      console.log(`Total = ${sv2024003.total_sessions}`);
      
      if (sum === sv2024003.total_sessions) {
        console.log('✅ SUM MATCHES');
      } else {
        console.log('❌ SUM MISMATCH!');
      }
      
      if (sv2024003.total_sessions === 13) {
        console.log('\n⚠️ PROBLEM: Total is 13 (combining both 2024 and 2025 semesters!)');
        console.log('   Expected: 10 (semester 1/2024 only) or 3 (semester 1/2025 only)');
        console.log('   This happens because academic_year is NULL, so year filter is skipped!');
      }
    }
    
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await sequelize.close();
  }
}

testSchedule394();
