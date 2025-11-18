/**
 * Test Dropdown Endpoints
 * Kiểm tra các endpoint mới cho dropdowns
 */
const axios = require('axios');

const BASE_URL = 'http://localhost:3000/api';

// Test user credentials (admin)
const TEST_USER = {
  email: 'admin1@ntt.edu.vn',
  password: 'admin123'
};

let authToken = '';

async function login() {
  console.log('\n=== TEST 1: LOGIN ===');
  try {
    const response = await axios.post(`${BASE_URL}/auth/login`, TEST_USER);
    authToken = response.data.data.token || response.data.data.access_token;
    console.log('✅ Login successful');
    console.log('Token:', authToken ? authToken.substring(0, 50) + '...' : 'Token received');
    return true;
  } catch (error) {
    console.error('❌ Login failed:', error.response?.data || error.message);
    return false;
  }
}

async function testGetCourses() {
  console.log('\n=== TEST 2: GET /api/courses ===');
  try {
    const response = await axios.get(`${BASE_URL}/courses`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    
    console.log('✅ Status:', response.status);
    console.log('✅ Success:', response.data.success);
    console.log('✅ Message:', response.data.message);
    console.log('✅ Courses count:', response.data.data?.length || 0);
    
    if (response.data.data && response.data.data.length > 0) {
      console.log('\n📚 Sample courses:');
      response.data.data.slice(0, 3).forEach(course => {
        console.log(`  - ID: ${course.id}, Code: ${course.code}, Name: ${course.name}, Credits: ${course.credits}`);
      });
    }
    
    return true;
  } catch (error) {
    console.error('❌ Get courses failed:', error.response?.data || error.message);
    return false;
  }
}

async function testGetInstructors() {
  console.log('\n=== TEST 3: GET /api/instructors ===');
  try {
    const response = await axios.get(`${BASE_URL}/instructors`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    
    console.log('✅ Status:', response.status);
    console.log('✅ Success:', response.data.success);
    console.log('✅ Message:', response.data.message);
    console.log('✅ Instructors count:', response.data.data?.length || 0);
    
    if (response.data.data && response.data.data.length > 0) {
      console.log('\n👨‍🏫 Sample instructors:');
      response.data.data.slice(0, 3).forEach(instructor => {
        console.log(`  - ID: ${instructor.id}, Code: ${instructor.instructor_code}, Name: ${instructor.user?.full_name || 'N/A'}`);
      });
    } else {
      console.log('\n⚠️  No instructors in database - this is okay, dropdown will show "Chưa phân công" option');
    }
    
    return true;
  } catch (error) {
    console.error('❌ Get instructors failed:', error.response?.data || error.message);
    return false;
  }
}

async function runTests() {
  console.log('╔══════════════════════════════════════════════════════╗');
  console.log('║  Test Dropdown Endpoints for Schedule Creation      ║');
  console.log('╚══════════════════════════════════════════════════════╝');
  
  // Login first
  const loginSuccess = await login();
  if (!loginSuccess) {
    console.error('\n❌ Cannot proceed without login');
    return;
  }
  
  // Test courses endpoint
  await testGetCourses();
  
  // Test instructors endpoint
  await testGetInstructors();
  
  console.log('\n╔══════════════════════════════════════════════════════╗');
  console.log('║  TESTS COMPLETE                                      ║');
  console.log('╚══════════════════════════════════════════════════════╝');
  console.log('\n📋 NEXT STEPS:');
  console.log('1. Refresh Angular app: http://localhost:4200/admin/schedules');
  console.log('2. Click "Tạo Lịch Học" button');
  console.log('3. Verify course dropdown shows courses from database');
  console.log('4. Select a course from dropdown (not manual input)');
  console.log('5. Fill other fields and create schedule');
  console.log('6. Should get ✅ 201 Created (no more 404!)');
}

runTests();
