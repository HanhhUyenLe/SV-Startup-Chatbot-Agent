const axios = require('axios');

async function testInstructorSchedule() {
  try {
    console.log('🔐 Logging in as instructor...');
    const loginRes = await axios.post('http://localhost:3000/api/auth/login', {
      email: 'instructor@ntt.edu.vn',
      password: '123456'
    });

    const token = loginRes.data.data.token;
    console.log('✅ Login successful');

    console.log('\n📅 Fetching instructor schedule...');
    const scheduleRes = await axios.get(
      'http://localhost:3000/api/instructor/schedule?semester=1&week_offset=0',
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

    console.log('✅ Schedule API Response:');
    console.log(JSON.stringify(scheduleRes.data, null, 2));

    console.log('\n📊 Summary:');
    const data = scheduleRes.data.data;
    console.log(`- Total classes: ${data.statistics.total_classes}`);
    console.log(`- Total courses: ${data.statistics.total_courses}`);
    console.log(`- Total students: ${data.statistics.total_students}`);
    console.log(`- Active days: ${data.statistics.active_days}`);
    console.log(`- Schedule days: ${data.schedule.length}`);

  } catch (error) {
    console.error('❌ Error:', error.response?.data || error.message);
    console.error('Status:', error.response?.status);
  }
}

testInstructorSchedule();
