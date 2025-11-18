/**
 * Comprehensive test for all schedule endpoints
 */

require('dotenv').config();
const axios = require('axios');

const BASE_URL = 'http://localhost:3000';
const TEST_USER = {
  email: 'sv.test@ntt.edu.vn',
  password: '123456'
};

async function testAllScheduleEndpoints() {
  try {
    console.log('🧪 TESTING ALL SCHEDULE ENDPOINTS\n');
    console.log('='.repeat(60));

    // Step 1: Login
    console.log('\n[1/6] 🔐 Login...');
    const loginResponse = await axios.post(`${BASE_URL}/api/auth/login`, TEST_USER);
    const token = loginResponse.data.data.token;
    console.log('✅ Login successful\n');

    const headers = { 'Authorization': `Bearer ${token}` };

    // Step 2: Test weekly schedule
    console.log('[2/6] 📅 GET /api/students/schedule (weekly)...');
    const weeklyResponse = await axios.get(`${BASE_URL}/api/students/schedule?view=week`, { headers });
    console.log(`✅ Status: ${weeklyResponse.status}`);
    console.log(`   Total classes: ${weeklyResponse.data.data.totalClasses}`);
    console.log(`   Events: ${weeklyResponse.data.data.events.length}`);
    
    if (weeklyResponse.data.data.events.length > 0) {
      const firstEvent = weeklyResponse.data.data.events[0];
      console.log(`   Sample: ${firstEvent.courseCode} - ${firstEvent.title}`);
      console.log(`           ${firstEvent.startTime} - ${firstEvent.endTime} @ ${firstEvent.extendedProps.room}\n`);
    }

    // Step 3: Test today's schedule
    console.log('[3/6] 📆 GET /api/students/schedule/today...');
    const todayResponse = await axios.get(`${BASE_URL}/api/students/schedule/today`, { headers });
    console.log(`✅ Status: ${todayResponse.status}`);
    console.log(`   Today's classes: ${todayResponse.data.data.totalClasses}`);
    
    if (todayResponse.data.data.classes.length > 0) {
      console.log('   Classes today:');
      todayResponse.data.data.classes.forEach(c => {
        console.log(`   - ${c.courseCode}: ${c.courseName} (${c.time})`);
      });
    } else {
      console.log('   No classes today');
    }
    console.log();

    // Step 4: Test upcoming schedule
    console.log('[4/6] 🔮 GET /api/students/schedule/upcoming?days=7...');
    const upcomingResponse = await axios.get(`${BASE_URL}/api/students/schedule/upcoming?days=7`, { headers });
    console.log(`✅ Status: ${upcomingResponse.status}`);
    console.log(`   Upcoming classes (next 7 days): ${upcomingResponse.data.data.totalClasses}`);
    console.log(`   Date range: ${upcomingResponse.data.data.startDate} to ${upcomingResponse.data.data.endDate}`);
    
    if (upcomingResponse.data.data.classes.length > 0) {
      console.log('   Next 3 classes:');
      upcomingResponse.data.data.classes.slice(0, 3).forEach(c => {
        console.log(`   - ${c.date} (${c.dayName}): ${c.courseCode} ${c.startTime}-${c.endTime}`);
      });
    }
    console.log();

    // Step 5: Test statistics
    console.log('[5/6] 📊 GET /api/students/schedule/statistics...');
    const statsResponse = await axios.get(`${BASE_URL}/api/students/schedule/statistics`, { headers });
    console.log(`✅ Status: ${statsResponse.status}`);
    const stats = statsResponse.data.data;
    console.log(`   Total classes per week: ${stats.totalClasses}`);
    console.log(`   Unique courses: ${stats.uniqueCourses}`);
    console.log(`   Total hours per week: ${stats.totalHoursPerWeek}h`);
    console.log(`   Average classes per day: ${stats.averageClassesPerDay}`);
    console.log(`   Busiest day: ${stats.busiestDay}`);
    console.log(`   Classes by day:`);
    Object.entries(stats.classesByDay).forEach(([day, count]) => {
      console.log(`     - ${day}: ${count} class${count > 1 ? 'es' : ''}`);
    });
    console.log();

    // Step 6: Test export (JSON)
    console.log('[6/6] 💾 GET /api/students/schedule/export?format=json...');
    const exportResponse = await axios.get(`${BASE_URL}/api/students/schedule/export?format=json`, { headers });
    console.log(`✅ Status: ${exportResponse.status}`);
    console.log(`   Export format: JSON`);
    console.log();

    console.log('='.repeat(60));
    console.log('✅ ALL TESTS PASSED!\n');

    // Summary table
    console.log('📋 ENDPOINT SUMMARY:');
    console.log('┌─────────────────────────────────┬────────┬────────────┐');
    console.log('│ Endpoint                        │ Status │ Response   │');
    console.log('├─────────────────────────────────┼────────┼────────────┤');
    console.log(`│ GET /schedule (week)            │ ${weeklyResponse.status}    │ ${weeklyResponse.data.data.totalClasses} classes   │`);
    console.log(`│ GET /schedule/today             │ ${todayResponse.status}    │ ${todayResponse.data.data.totalClasses} today     │`);
    console.log(`│ GET /schedule/upcoming?days=7   │ ${upcomingResponse.status}    │ ${upcomingResponse.data.data.totalClasses} upcoming │`);
    console.log(`│ GET /schedule/statistics        │ ${statsResponse.status}    │ Full stats │`);
    console.log(`│ GET /schedule/export?format=json│ ${exportResponse.status}    │ JSON data  │`);
    console.log('└─────────────────────────────────┴────────┴────────────┘\n');

  } catch (error) {
    console.error('\n❌ TEST FAILED!');
    console.error('Endpoint:', error.config?.url);
    console.error('Status:', error.response?.status);
    console.error('Error:', error.response?.data || error.message);
    process.exit(1);
  }
}

testAllScheduleEndpoints();
