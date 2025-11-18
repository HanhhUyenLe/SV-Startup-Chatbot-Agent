/**
 * Test Attendance API
 */

const axios = require('axios');

const API_URL = 'http://localhost:3000/api';
const TEST_EMAIL = 'sv.test@ntt.edu.vn';
const TEST_PASSWORD = '123456';

async function testAttendanceAPI() {
  try {
    console.log('🧪 Testing Attendance API\n');

    // 1. Login
    console.log('[1/2] Logging in...');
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

    // 2. Get attendance records and statistics
    console.log('[2/2] Getting attendance records and statistics...');
    const attendanceResponse = await axios.get(`${API_URL}/student/attendance`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    console.log('✅ Attendance API Response:');
    console.log('   Success:', attendanceResponse.data.success);
    console.log('   Message:', attendanceResponse.data.message);

    const { records, statistics } = attendanceResponse.data.data;

    console.log('\n📊 Attendance Statistics:');
    console.log('   Total records:', statistics.total);
    console.log('   Present:', statistics.present);
    console.log('   Absent:', statistics.absent);
    console.log('   Late:', statistics.late);
    console.log('   Excused:', statistics.excused);
    console.log('   Attendance rate:', statistics.attendance_rate + '%');

    if (records.length > 0) {
      console.log('\n📚 Recent Attendance Records (Last 5):');
      records.slice(0, 5).forEach((record, index) => {
        console.log(`\n   ${index + 1}. Date: ${record.date}`);
        console.log(`      Status: ${record.status}`);
        if (record.schedule && record.schedule.course) {
          console.log(`      Course: ${record.schedule.course.name} (${record.schedule.course.code})`);
          console.log(`      Room: ${record.schedule.room}`);
        }
        if (record.notes) {
          console.log(`      Notes: ${record.notes}`);
        }
      });
    } else {
      console.log('\n   ℹ️  No attendance records found');
    }

    // Test filtering by course (if we have records)
    if (records.length > 0 && records[0].schedule) {
      const courseId = records[0].schedule.course_id;
      console.log(`\n[Extra] Testing filter by course_id=${courseId}...`);
      
      const filteredResponse = await axios.get(`${API_URL}/student/attendance?course_id=${courseId}`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      console.log('✅ Filtered by course:');
      console.log('   Total records for this course:', filteredResponse.data.data.statistics.total);
    }

    console.log('\n✅ ALL TESTS PASSED! Attendance API is working correctly.\n');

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
testAttendanceAPI();
