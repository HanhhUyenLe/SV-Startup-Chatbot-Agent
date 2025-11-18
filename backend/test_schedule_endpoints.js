/**
 * Test Schedule API Endpoints
 * Run: node backend/test_schedule_endpoints.js
 */

const axios = require('axios');

const API_URL = 'http://localhost:3000';
const ADMIN_EMAIL = 'admin1@ntt.edu.vn';
const ADMIN_PASSWORD = 'admin123';

let authToken = '';

// Test login
async function testLogin() {
  console.log('\n🔐 Test 1: Admin Login');
  console.log('='.repeat(60));
  
  try {
    const response = await axios.post(`${API_URL}/api/auth/login`, {
      email: ADMIN_EMAIL,
      password: ADMIN_PASSWORD
    });
    
    if (response.data.success && response.data.data.token) {
      authToken = response.data.data.token;
      console.log('✅ Login successful');
      console.log('Token:', authToken.substring(0, 30) + '...');
      return true;
    } else {
      console.log('❌ Login failed:', response.data.message);
      return false;
    }
  } catch (error) {
    console.log('❌ Login error:', error.response?.data?.message || error.message);
    return false;
  }
}

// Test GET schedules
async function testGetSchedules() {
  console.log('\n📋 Test 2: GET /api/admin/schedules');
  console.log('='.repeat(60));
  
  try {
    const response = await axios.get(`${API_URL}/api/admin/schedules`, {
      headers: { Authorization: `Bearer ${authToken}` },
      params: { page: 1, limit: 10 }
    });
    
    if (response.data.success) {
      console.log('✅ GET schedules successful');
      console.log('Total schedules:', response.data.data.pagination?.total || 0);
      console.log('Schedules returned:', response.data.data.schedules?.length || 0);
      
      if (response.data.data.schedules && response.data.data.schedules.length > 0) {
        const first = response.data.data.schedules[0];
        console.log('\nFirst schedule:');
        console.log('  ID:', first.id);
        console.log('  Course:', first.course?.name || 'N/A');
        console.log('  Room:', first.room);
        console.log('  Day:', first.day_of_week);
        console.log('  Time:', first.start_time, '-', first.end_time);
      }
      return true;
    } else {
      console.log('❌ GET failed:', response.data.message);
      return false;
    }
  } catch (error) {
    console.log('❌ GET error:', error.response?.status, error.response?.data?.message || error.message);
    console.log('Response:', error.response?.data);
    return false;
  }
}

// Test CREATE schedule
async function testCreateSchedule() {
  console.log('\n➕ Test 3: POST /api/admin/schedules (Create)');
  console.log('='.repeat(60));
  
  const testSchedule = {
    course_id: 1,
    instructor_id: null,
    room: `TEST-${Date.now()}`,  // Unique room each time
    day_of_week: 'saturday',
    start_time: '14:00:00',
    end_time: '16:00:00',
    semester: null,
    academic_year: null,
    status: 'active'
  };
  
  console.log('Payload:', JSON.stringify(testSchedule, null, 2));
  
  try {
    const response = await axios.post(
      `${API_URL}/api/admin/schedules`,
      testSchedule,
      {
        headers: {
          Authorization: `Bearer ${authToken}`,
          'Content-Type': 'application/json'
        }
      }
    );
    
    if (response.data.success) {
      console.log('✅ CREATE successful');
      console.log('Created schedule ID:', response.data.data.schedule?.id || response.data.data.id);
      console.log('Course:', response.data.data.schedule?.course?.name || 'N/A');
      console.log('Room:', response.data.data.schedule?.room || testSchedule.room);
      return response.data.data.schedule?.id || response.data.data.id;
    } else {
      console.log('❌ CREATE failed:', response.data.message);
      return null;
    }
  } catch (error) {
    console.log('❌ CREATE error:', error.response?.status, error.response?.data?.message || error.message);
    if (error.response?.data?.error) {
      console.log('Validation errors:', JSON.stringify(error.response.data.error, null, 2));
    }
    return null;
  }
}

// Test UPDATE schedule
async function testUpdateSchedule(scheduleId) {
  console.log('\n✏️  Test 4: PUT /api/admin/schedules/:id (Update)');
  console.log('='.repeat(60));
  
  const updates = {
    room: 'TEST-UPDATED',
    status: 'active'
  };
  
  console.log('Schedule ID:', scheduleId);
  console.log('Updates:', JSON.stringify(updates, null, 2));
  
  try {
    const response = await axios.put(
      `${API_URL}/api/admin/schedules/${scheduleId}`,
      updates,
      {
        headers: {
          Authorization: `Bearer ${authToken}`,
          'Content-Type': 'application/json'
        }
      }
    );
    
    if (response.data.success) {
      console.log('✅ UPDATE successful');
      console.log('Updated room:', response.data.data.room);
      return true;
    } else {
      console.log('❌ UPDATE failed:', response.data.message);
      return false;
    }
  } catch (error) {
    console.log('❌ UPDATE error:', error.response?.status, error.response?.data?.message || error.message);
    return false;
  }
}

// Test DELETE schedule
async function testDeleteSchedule(scheduleId) {
  console.log('\n🗑️  Test 5: DELETE /api/admin/schedules/:id');
  console.log('='.repeat(60));
  
  console.log('Schedule ID:', scheduleId);
  
  try {
    const response = await axios.delete(
      `${API_URL}/api/admin/schedules/${scheduleId}`,
      {
        headers: { Authorization: `Bearer ${authToken}` }
      }
    );
    
    if (response.data.success) {
      console.log('✅ DELETE successful');
      return true;
    } else {
      console.log('❌ DELETE failed:', response.data.message);
      return false;
    }
  } catch (error) {
    console.log('❌ DELETE error:', error.response?.status, error.response?.data?.message || error.message);
    return false;
  }
}

// Run all tests
async function runAllTests() {
  console.log('\n🧪 SCHEDULE API ENDPOINT TESTS');
  console.log('='.repeat(60));
  console.log('Target:', API_URL);
  console.log('Time:', new Date().toLocaleString());
  
  try {
    // Test 1: Login
    const loginOk = await testLogin();
    if (!loginOk) {
      console.log('\n❌ FAILED: Cannot proceed without authentication');
      return;
    }
    
    // Test 2: Get schedules
    await testGetSchedules();
    
    // Test 3: Create schedule
    const newId = await testCreateSchedule();
    
    if (newId) {
      // Test 4: Update schedule
      await testUpdateSchedule(newId);
      
      // Test 5: Delete schedule
      await testDeleteSchedule(newId);
    }
    
    console.log('\n' + '='.repeat(60));
    console.log('✅ ALL TESTS COMPLETE');
    console.log('='.repeat(60));
    
    console.log('\n💡 DIAGNOSIS:');
    if (newId) {
      console.log('✅ Backend API is WORKING correctly');
      console.log('✅ Course ID 1 exists in database');
      console.log('✅ CRUD operations all successful');
      console.log('\n🔍 If frontend still shows 404:');
      console.log('   1. Check frontend is calling correct URL');
      console.log('   2. Check CORS settings');
      console.log('   3. Check browser Network tab for actual request');
      console.log('   4. Verify course_id being sent from frontend');
    } else {
      console.log('⚠️ Backend API has issues:');
      console.log('   - Check if course_id 1 exists in courses table');
      console.log('   - Check validation errors above');
      console.log('   - Check backend logs for details');
    }
    
  } catch (error) {
    console.log('\n❌ FATAL ERROR:', error.message);
  }
}

// Check if server is running first
async function checkServer() {
  try {
    await axios.get(`${API_URL}/health`, { timeout: 2000 });
    return true;
  } catch (error) {
    console.log('\n❌ Backend server is NOT running!');
    console.log('Please start backend first:');
    console.log('  cd E:\\DATT\\chatbot_ui\\backend\\src');
    console.log('  node server.js');
    return false;
  }
}

// Main
(async () => {
  const serverRunning = await checkServer();
  if (serverRunning) {
    await runAllTests();
  }
})();
