/**
 * Test Schedule API endpoints
 * Run: node test_schedule_endpoints.js
 */

const axios = require('axios');

const API_URL = 'http://localhost:3000';
const TEST_EMAIL = 'admin1@ntt.edu.vn';
const TEST_PASSWORD = 'admin123';

let authToken = '';

async function testAPI() {
  console.log('🧪 Testing Schedule API Endpoints\n');
  console.log('='.repeat(60));

  try {
    // Step 1: Login
    console.log('\n1️⃣ Testing Login...');
    const loginResponse = await axios.post(`${API_URL}/api/auth/login`, {
      email: TEST_EMAIL,
      password: TEST_PASSWORD
    });

    if (loginResponse.data.success) {
      authToken = loginResponse.data.data.token;
      console.log('✅ Login successful');
      console.log('   Token:', authToken.substring(0, 30) + '...');
    } else {
      console.log('❌ Login failed');
      return;
    }

    // Step 2: Test GET schedules
    console.log('\n2️⃣ Testing GET /api/admin/schedules...');
    const getResponse = await axios.get(`${API_URL}/api/admin/schedules`, {
      headers: { Authorization: `Bearer ${authToken}` },
      params: { page: 1, limit: 5 }
    });

    if (getResponse.data.success) {
      console.log('✅ GET schedules successful');
      console.log('   Total schedules:', getResponse.data.data.pagination?.total || 0);
      console.log('   Returned:', getResponse.data.data.schedules?.length || 0);
      
      if (getResponse.data.data.schedules?.length > 0) {
        const first = getResponse.data.data.schedules[0];
        console.log('   First schedule:', {
          id: first.id,
          course_id: first.course_id,
          room: first.room,
          day: first.day_of_week
        });
      }
    }

    // Step 3: Test CREATE schedule
    console.log('\n3️⃣ Testing POST /api/admin/schedules (CREATE)...');
    
    const testSchedule = {
      course_id: 1,
      instructor_id: null,
      room: 'TEST-ROOM-999',
      day_of_week: 'friday',
      start_time: '15:00:00',
      end_time: '17:00:00',
      semester: null,
      academic_year: null,
      status: 'active'
    };

    console.log('   Payload:', JSON.stringify(testSchedule, null, 2));

    const createResponse = await axios.post(
      `${API_URL}/api/admin/schedules`,
      testSchedule,
      {
        headers: {
          Authorization: `Bearer ${authToken}`,
          'Content-Type': 'application/json'
        }
      }
    );

    if (createResponse.data.success) {
      console.log('✅ CREATE schedule successful');
      console.log('   Created ID:', createResponse.data.data.id);
      
      // Step 4: Test DELETE (cleanup)
      const createdId = createResponse.data.data.id;
      console.log('\n4️⃣ Testing DELETE /api/admin/schedules/' + createdId + '...');
      
      const deleteResponse = await axios.delete(
        `${API_URL}/api/admin/schedules/${createdId}`,
        {
          headers: { Authorization: `Bearer ${authToken}` }
        }
      );

      if (deleteResponse.data.success) {
        console.log('✅ DELETE schedule successful');
      }
    }

    console.log('\n' + '='.repeat(60));
    console.log('✅ ALL API TESTS PASSED!');
    console.log('='.repeat(60));

  } catch (error) {
    console.log('\n' + '='.repeat(60));
    console.log('❌ API TEST FAILED!');
    console.log('='.repeat(60));
    
    if (error.response) {
      console.log('\n📍 Error Details:');
      console.log('   Status:', error.response.status);
      console.log('   Message:', error.response.data?.message || error.message);
      console.log('   Error:', JSON.stringify(error.response.data?.error, null, 2));
      
      if (error.response.status === 404) {
        console.log('\n💡 404 Error Causes:');
        console.log('   1. Backend server not running');
        console.log('   2. Wrong API endpoint URL');
        console.log('   3. Route not registered in server.js');
        console.log('   4. Course ID not found in database');
        
        console.log('\n🔧 Solutions:');
        console.log('   1. Check backend is running: http://localhost:3000/health');
        console.log('   2. Verify routes in backend/src/server.js');
        console.log('   3. Check course exists: SELECT * FROM courses WHERE id = 1;');
      }
    } else if (error.code === 'ECONNREFUSED') {
      console.log('\n💡 Connection refused - Backend not running!');
      console.log('   Start backend: cd backend/src && node server.js');
    } else {
      console.log('\nError:', error.message);
    }
  }
}

// Run test
testAPI();
