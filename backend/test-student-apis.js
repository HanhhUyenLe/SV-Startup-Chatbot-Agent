/**
 * Test Student API Endpoints
 * ===========================
 * Test tất cả endpoints mà student home gọi
 */

const axios = require('axios');

const API_URL = 'http://localhost:3000/api';

async function testStudentAPIs() {
  try {
    console.log('🧪 Testing Student API Endpoints\n');
    
    // 1. Login first to get token
    console.log('[1/9] Login to get token...');
    const loginResponse = await axios.post(`${API_URL}/auth/login`, {
      email: 'gv.nguyen@ntt.edu.vn',
      password: '123456'
    });
    
    if (!loginResponse.data.success) {
      console.error('❌ Login failed!');
      return;
    }
    
    const token = loginResponse.data.data.token;
    console.log('   ✅ Login successful! Token:', token.substring(0, 30) + '...\n');
    
    const headers = {
      'Authorization': `Bearer ${token}`
    };
    
    // 2. Test /api/student/profile
    console.log('[2/9] GET /api/student/profile');
    try {
      const profileRes = await axios.get(`${API_URL}/student/profile`, { headers });
      console.log('   ✅ Status:', profileRes.status);
      console.log('   Data:', JSON.stringify(profileRes.data).substring(0, 100) + '...\n');
    } catch (error) {
      console.log('   ❌ Error:', error.response?.status, error.response?.data?.message || error.message);
      console.log('   Note: This is expected if user is admin (not student)\n');
    }
    
    // 3. Test /api/student/schedule
    console.log('[3/9] GET /api/student/schedule');
    try {
      const scheduleRes = await axios.get(`${API_URL}/student/schedule`, { headers });
      console.log('   ✅ Status:', scheduleRes.status);
      console.log('   Data:', JSON.stringify(scheduleRes.data).substring(0, 100) + '...\n');
    } catch (error) {
      console.log('   ❌ Error:', error.response?.status, error.response?.data?.message || error.message, '\n');
    }
    
    // 4. Test /api/student/attendance/stats
    console.log('[4/9] GET /api/student/attendance/stats');
    try {
      const attendanceRes = await axios.get(`${API_URL}/student/attendance/stats`, { headers });
      console.log('   ✅ Status:', attendanceRes.status);
      console.log('   Data:', JSON.stringify(attendanceRes.data).substring(0, 100) + '...\n');
    } catch (error) {
      console.log('   ❌ Error:', error.response?.status, error.response?.data?.message || error.message, '\n');
    }
    
    // 5. Test /api/student/academic/stats
    console.log('[5/9] GET /api/student/academic/stats');
    try {
      const academicRes = await axios.get(`${API_URL}/student/academic/stats`, { headers });
      console.log('   ✅ Status:', academicRes.status);
      console.log('   Data:', JSON.stringify(academicRes.data).substring(0, 100) + '...\n');
    } catch (error) {
      console.log('   ❌ Error:', error.response?.status, error.response?.data?.message || error.message, '\n');
    }
    
    // 6. Test /api/student/notifications
    console.log('[6/9] GET /api/student/notifications');
    try {
      const notifRes = await axios.get(`${API_URL}/student/notifications`, { headers });
      console.log('   ✅ Status:', notifRes.status);
      console.log('   Data:', JSON.stringify(notifRes.data).substring(0, 100) + '...\n');
    } catch (error) {
      console.log('   ❌ Error:', error.response?.status, error.response?.data?.message || error.message, '\n');
    }
    
    // 7. Test /api/student/tuition
    console.log('[7/9] GET /api/student/tuition');
    try {
      const tuitionRes = await axios.get(`${API_URL}/student/tuition`, { headers });
      console.log('   ✅ Status:', tuitionRes.status);
      console.log('   Data:', JSON.stringify(tuitionRes.data).substring(0, 100) + '...\n');
    } catch (error) {
      console.log('   ❌ Error:', error.response?.status, error.response?.data?.message || error.message, '\n');
    }
    
    // 8. Test /api/student/exams
    console.log('[8/9] GET /api/student/exams');
    try {
      const examsRes = await axios.get(`${API_URL}/student/exams`, { headers });
      console.log('   ✅ Status:', examsRes.status);
      console.log('   Data:', JSON.stringify(examsRes.data).substring(0, 100) + '...\n');
    } catch (error) {
      console.log('   ❌ Error:', error.response?.status, error.response?.data?.message || error.message, '\n');
    }
    
    // 9. Test /api/news
    console.log('[9/9] GET /api/news');
    try {
      const newsRes = await axios.get(`${API_URL}/news`, { headers });
      console.log('   ✅ Status:', newsRes.status);
      console.log('   Data:', JSON.stringify(newsRes.data).substring(0, 100) + '...\n');
    } catch (error) {
      console.log('   ❌ Error:', error.response?.status, error.response?.data?.message || error.message, '\n');
    }
    
    console.log('✅ API Testing completed!\n');
    console.log('📋 Summary:');
    console.log('   - If any endpoint returns 403/404, it means endpoint not implemented yet');
    console.log('   - Student home will show error messages for those sections');
    console.log('   - This is EXPECTED behavior - page should still load\n');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

// Run test
testStudentAPIs();
