/**
 * Quick test for today's schedule endpoint
 */

require('dotenv').config();
const axios = require('axios');

async function testTodaySchedule() {
  try {
    // Step 1: Login
    console.log('🔐 Đang login...');
    const loginResponse = await axios.post('http://localhost:3000/api/auth/login', {
      email: 'sv.test@ntt.edu.vn',
      password: '123456'
    });

    const token = loginResponse.data.data.token;
    console.log('✅ Login thành công\n');

    // Step 2: Get today's schedule
    console.log('📅 Đang lấy lịch học hôm nay...');
    const scheduleResponse = await axios.get('http://localhost:3000/api/students/schedule/today', {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    console.log(`✅ GET /api/students/schedule/today returned ${scheduleResponse.status}`);
    console.log(JSON.stringify(scheduleResponse.data, null, 2));

  } catch (error) {
    console.error('❌ GET /api/students/schedule/today FAILED');
    console.error('Status:', error.response?.status);
    console.error('Body:', JSON.stringify(error.response?.data, null, 2));
    process.exit(1);
  }
}

testTodaySchedule();
