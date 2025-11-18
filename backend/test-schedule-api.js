/**
 * Test Schedule API
 */

const axios = require('axios');

const API_URL = 'http://localhost:3000/api';
const TEST_EMAIL = 'sv.test@ntt.edu.vn';
const TEST_PASSWORD = '123456';

async function testScheduleAPI() {
  try {
    console.log('🧪 Testing Schedule API\n');

    // 1. Login
    console.log('[1/3] Logging in...');
    const loginResponse = await axios.post(`${API_URL}/auth/login`, {
      email: TEST_EMAIL,
      password: TEST_PASSWORD
    });

    if (!loginResponse.data.success) {
      throw new Error('Login failed');
    }

    const token = loginResponse.data.data.token;
    console.log('✅ Login successful');
    console.log(`   Token: ${token.substring(0, 20)}...\n`);

    // 2. Get today's schedule
    console.log('[2/3] Getting today\'s schedule...');
    const scheduleResponse = await axios.get(`${API_URL}/student/schedule`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    console.log('✅ Schedule API Response:');
    console.log('   Success:', scheduleResponse.data.success);
    console.log('   Message:', scheduleResponse.data.message);
    console.log('   Date:', scheduleResponse.data.data.date);
    console.log('   Day of week:', scheduleResponse.data.data.day_of_week);
    console.log('   Total classes:', scheduleResponse.data.data.total_classes);

    if (scheduleResponse.data.data.schedules.length > 0) {
      console.log('\n📚 Today\'s Classes:');
      scheduleResponse.data.data.schedules.forEach((schedule, index) => {
        console.log(`\n   ${index + 1}. ${schedule.course.name} (${schedule.course.code})`);
        console.log(`      Time: ${schedule.start_time} - ${schedule.end_time}`);
        console.log(`      Room: ${schedule.room}`);
        console.log(`      Status: ${schedule.status}`);
        if (schedule.instructor && schedule.instructor.user) {
          console.log(`      Instructor: ${schedule.instructor.user.full_name}`);
        }
      });
    } else {
      console.log('\n   ℹ️  No classes today');
    }

    // 3. Get full week schedule
    console.log('\n[3/3] Getting full week schedule...');
    const weekScheduleResponse = await axios.get(`${API_URL}/student/schedule?week=current`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    console.log('✅ Week Schedule API Response:');
    console.log('   Total classes this week:', weekScheduleResponse.data.data.total_classes);

    if (weekScheduleResponse.data.data.schedules.length > 0) {
      // Group by day
      const byDay = {};
      weekScheduleResponse.data.data.schedules.forEach(schedule => {
        const day = schedule.day_of_week;
        if (!byDay[day]) {
          byDay[day] = [];
        }
        byDay[day].push(schedule);
      });

      console.log('\n📅 Week Schedule:');
      Object.keys(byDay).forEach(day => {
        console.log(`\n   ${day.toUpperCase()}: ${byDay[day].length} classes`);
        byDay[day].forEach(schedule => {
          console.log(`      • ${schedule.course.code}: ${schedule.start_time} - ${schedule.end_time} (${schedule.room})`);
        });
      });
    }

    console.log('\n✅ ALL TESTS PASSED! Schedule API is working correctly.\n');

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
testScheduleAPI();
