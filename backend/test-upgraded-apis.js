/**
 * Test Upgraded APIs with all improvements
 */

const axios = require('axios');

const API_URL = 'http://localhost:3000/api';
const TEST_EMAIL = 'sv.test@ntt.edu.vn';
const TEST_PASSWORD = '123456';

async function testUpgradedAPIs() {
  try {
    console.log('🧪 Testing UPGRADED APIs\n');
    console.log('='.repeat(60));

    // 1. Login
    console.log('\n[1/3] Logging in...');
    const loginResponse = await axios.post(`${API_URL}/auth/login`, {
      email: TEST_EMAIL,
      password: TEST_PASSWORD
    });

    const token = loginResponse.data.data.token;
    console.log('✅ Login successful\n');

    // 2. Test Upgraded Schedule API
    console.log('='.repeat(60));
    console.log('\n[2/3] Testing UPGRADED Schedule API...\n');

    // Test 2a: Today with enrollment info
    console.log('📅 Test 2a: Today\'s schedule with enrollment info');
    const scheduleResponse = await axios.get(`${API_URL}/student/schedule`, {
      headers: { Authorization: `Bearer ${token}` }
    });

    console.log('\n✅ Schedule Response:');
    console.log('   Total classes:', scheduleResponse.data.data.total_classes);
    console.log('   Semester:', scheduleResponse.data.data.semester);
    
    const enrollInfo = scheduleResponse.data.data.enrollments_info;
    console.log('\n📚 Enrollments Info:');
    console.log('   Total courses:', enrollInfo.total);
    console.log('   Retakes:', enrollInfo.retakes);
    
    if (enrollInfo.courses.length > 0) {
      console.log('\n   Enrolled Courses:');
      enrollInfo.courses.forEach(course => {
        const retakeTag = course.is_retake ? ` [HỌC LẠI - Lần ${course.attempts}]` : '';
        console.log(`   • ${course.code}: ${course.name}${retakeTag}`);
      });
    }

    if (scheduleResponse.data.data.schedules.length > 0) {
      console.log('\n   Today\'s Classes:');
      scheduleResponse.data.data.schedules.forEach((schedule, index) => {
        const retakeTag = schedule.is_retake ? ' 🔄' : '';
        console.log(`   ${index + 1}. ${schedule.course.code}${retakeTag}: ${schedule.start_time} - ${schedule.end_time} (${schedule.room})`);
        console.log(`      Status: ${schedule.status}`);
      });
    }

    // Test 2b: Filter by day
    console.log('\n📅 Test 2b: Filter by specific day (wednesday)');
    const wednesdayResponse = await axios.get(`${API_URL}/student/schedule?day_of_week=wednesday`, {
      headers: { Authorization: `Bearer ${token}` }
    });

    console.log('   Classes on Wednesday:', wednesdayResponse.data.data.total_classes);

    // Test 2c: Full week
    console.log('\n📅 Test 2c: Full week schedule');
    const weekResponse = await axios.get(`${API_URL}/student/schedule?week=current`, {
      headers: { Authorization: `Bearer ${token}` }
    });

    console.log('   Total classes this week:', weekResponse.data.data.total_classes);

    // 3. Test Upgraded Attendance API
    console.log('\n' + '='.repeat(60));
    console.log('\n[3/3] Testing UPGRADED Attendance API...\n');

    const attendanceResponse = await axios.get(`${API_URL}/student/attendance`, {
      headers: { Authorization: `Bearer ${token}` }
    });

    const attData = attendanceResponse.data.data;

    console.log('📊 Overall Statistics:');
    console.log('   Total records:', attData.statistics.total);
    console.log('   Present:', attData.statistics.present);
    console.log('   Absent:', attData.statistics.absent);
    console.log('   Late:', attData.statistics.late);
    console.log('   Attendance rate:', attData.statistics.attendance_rate + '%');

    if (attData.weekly_stats && attData.weekly_stats.length > 0) {
      console.log('\n📅 Weekly Statistics (Last 4 weeks):');
      attData.weekly_stats.forEach(week => {
        console.log(`   Week ${week.week_start}:`);
        console.log(`      Total: ${week.stats.total} | Present: ${week.stats.present} | Rate: ${week.stats.attendance_rate}%`);
      });
    }

    if (attData.monthly_stats && attData.monthly_stats.length > 0) {
      console.log('\n📅 Monthly Statistics:');
      attData.monthly_stats.forEach(month => {
        console.log(`   ${month.month}:`);
        console.log(`      Total: ${month.stats.total} | Present: ${month.stats.present} | Rate: ${month.stats.attendance_rate}%`);
      });
    }

    if (attData.by_course && Object.keys(attData.by_course).length > 0) {
      console.log('\n📚 By Course:');
      attData.by_course.forEach(course => {
        console.log(`   ${course.course_name}:`);
        console.log(`      Rate: ${course.attendance_rate}% (${course.present}/${course.total} present)`);
      });
    }

    if (attData.trend && attData.trend.length > 0) {
      console.log('\n📈 Attendance Trend (Last 4 weeks):');
      attData.trend.forEach(week => {
        const bars = '█'.repeat(Math.floor(week.attendance_rate / 10));
        console.log(`   ${week.week}: ${bars} ${week.attendance_rate}%`);
      });
    }

    console.log('\n' + '='.repeat(60));
    console.log('\n✅ ALL UPGRADE TESTS PASSED!\n');
    
    console.log('📝 Summary of Improvements:');
    console.log('   ✅ Enrollments table với attempts & is_retake');
    console.log('   ✅ Schedule API: semester filter, day_of_week filter, retake info');
    console.log('   ✅ Attendance API: weekly stats, monthly stats, by_course, trend');
    console.log('   ✅ Response format chuẩn REST với { success, message, data }');
    console.log('');

  } catch (error) {
    console.error('\n❌ TEST FAILED:', error.message);
    if (error.response) {
      console.error('   Status:', error.response.status);
      console.error('   Response:', JSON.stringify(error.response.data, null, 2));
    }
    process.exit(1);
  }
}

// Run tests
testUpgradedAPIs();
