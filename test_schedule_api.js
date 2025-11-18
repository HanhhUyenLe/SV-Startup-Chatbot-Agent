/**
 * Quick Test Script - Schedule API
 * Run: node test_schedule_api.js
 */

const axios = require('axios');

const API_URL = 'http://localhost:3000';
const TEST_EMAIL = 'admin1@ntt.edu.vn';
const TEST_PASSWORD = 'admin123';

let authToken = '';

async function login() {
  console.log('\n🔐 Logging in...');
  try {
    const response = await axios.post(`${API_URL}/api/auth/login`, {
      email: TEST_EMAIL,
      password: TEST_PASSWORD
    });
    
    if (response.data.success) {
      authToken = response.data.data.token;
      console.log('✅ Login successful!');
      console.log('Token:', authToken.substring(0, 20) + '...');
      return true;
    } else {
      console.error('❌ Login failed:', response.data.message);
      return false;
    }
  } catch (error) {
    console.error('❌ Login error:', error.response?.data || error.message);
    return false;
  }
}

async function getSchedules() {
  console.log('\n📋 Getting schedules...');
  try {
    const response = await axios.get(`${API_URL}/api/admin/schedules`, {
      headers: {
        Authorization: `Bearer ${authToken}`
      },
      params: {
        page: 1,
        limit: 10
      }
    });
    
    if (response.data.success) {
      console.log('✅ Got schedules!');
      console.log('Total:', response.data.data.pagination.total);
      console.log('Schedules:', response.data.data.schedules.length);
      
      if (response.data.data.schedules.length > 0) {
        console.log('\nFirst schedule:');
        const s = response.data.data.schedules[0];
        console.log({
          id: s.id,
          course: s.course?.name || 'N/A',
          room: s.room,
          day: s.day_of_week,
          time: `${s.start_time} - ${s.end_time}`
        });
      } else {
        console.log('⚠️ No schedules found in database!');
        console.log('Run: mysql -u root -p < insert_test_schedules.sql');
      }
      return true;
    } else {
      console.error('❌ Get schedules failed:', response.data.message);
      return false;
    }
  } catch (error) {
    console.error('❌ Get schedules error:', error.response?.data || error.message);
    return false;
  }
}

async function createSchedule() {
  console.log('\n➕ Creating schedule...');
  
  const testSchedule = {
    course_id: 1,
    instructor_id: null,
    room: 'TEST-101',
    day_of_week: 'monday',
    start_time: '08:00:00',
    end_time: '10:00:00',
    semester: 1,
    academic_year: 2024,
    status: 'active'
  };
  
  console.log('Data:', testSchedule);
  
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
      console.log('✅ Schedule created!');
      console.log('ID:', response.data.data.id);
      return response.data.data.id;
    } else {
      console.error('❌ Create failed:', response.data.message);
      return null;
    }
  } catch (error) {
    console.error('❌ Create error:', error.response?.data || error.message);
    if (error.response?.data?.error) {
      console.error('Validation errors:', error.response.data.error);
    }
    return null;
  }
}

async function deleteSchedule(id) {
  console.log(`\n🗑️ Deleting schedule ${id}...`);
  try {
    const response = await axios.delete(
      `${API_URL}/api/admin/schedules/${id}`,
      {
        headers: {
          Authorization: `Bearer ${authToken}`
        }
      }
    );
    
    if (response.data.success) {
      console.log('✅ Schedule deleted!');
      return true;
    } else {
      console.error('❌ Delete failed:', response.data.message);
      return false;
    }
  } catch (error) {
    console.error('❌ Delete error:', error.response?.data || error.message);
    return false;
  }
}

async function runTests() {
  console.log('🧪 Schedule API Test Suite');
  console.log('='.repeat(50));
  
  // Test 1: Login
  const loginSuccess = await login();
  if (!loginSuccess) {
    console.error('\n❌ Cannot continue without login');
    return;
  }
  
  // Test 2: Get schedules
  await getSchedules();
  
  // Test 3: Create schedule
  const newId = await createSchedule();
  
  // Test 4: Get schedules again (should see new one)
  if (newId) {
    console.log('\n📋 Getting schedules after create...');
    await getSchedules();
    
    // Test 5: Delete test schedule
    await deleteSchedule(newId);
  }
  
  console.log('\n' + '='.repeat(50));
  console.log('✅ Test suite complete!');
  console.log('\n💡 Tips:');
  console.log('- If no schedules: Run insert_test_schedules.sql');
  console.log('- If 404 course error: Check courses table has ID 1');
  console.log('- If 400 validation: Check semester is number 1-3');
}

// Run tests
runTests().catch(error => {
  console.error('Fatal error:', error);
  process.exit(1);
});
