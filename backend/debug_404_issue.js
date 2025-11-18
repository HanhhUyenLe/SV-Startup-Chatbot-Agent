/**
 * Test authentication và check 404 issue
 */

const axios = require('axios');

const API_URL = 'http://localhost:3000';

async function debugRequest() {
  try {
    // Step 1: Login
    console.log('1️⃣  Testing login...');
    const loginResponse = await axios.post(`${API_URL}/api/auth/login`, {
      email: 'admin1@ntt.edu.vn',
      password: 'admin123'
    });
    
    const token = loginResponse.data.data.token;
    const user = loginResponse.data.data.user;
    console.log('✅ Login OK');
    console.log('   User:', user.full_name);
    console.log('   Role:', user.role);
    console.log('   Token:', token.substring(0, 30) + '...\n');
    
    // Step 2: Test GET /api/admin/schedules (should work)
    console.log('2️⃣  Testing GET /api/admin/schedules...');
    const getResponse = await axios.get(`${API_URL}/api/admin/schedules`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    console.log('✅ GET OK - Found', getResponse.data.data.pagination?.total || 0, 'schedules\n');
    
    // Step 3: Test POST with minimal payload (no status field)
    console.log('3️⃣  Testing POST without status field...');
    const minimalPayload = {
      course_id: 1,
      room: 'DEBUG-TEST-1',
      day_of_week: 'monday',
      start_time: '14:00:00',
      end_time: '16:00:00'
    };
    console.log('   Payload:', JSON.stringify(minimalPayload, null, 2));
    
    try {
      const postResponse1 = await axios.post(
        `${API_URL}/api/admin/schedules`,
        minimalPayload,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );
      console.log('✅ POST OK - Created ID:', postResponse1.data.data.schedule?.id);
    } catch (err) {
      console.log('❌ POST FAILED');
      console.log('   Status:', err.response?.status);
      console.log('   Error:', JSON.stringify(err.response?.data, null, 2));
    }
    
    console.log('');
    
    // Step 4: Test POST with status='active' (invalid value)
    console.log('4️⃣  Testing POST with status="active" (invalid)...');
    const invalidPayload = {
      course_id: 1,
      room: 'DEBUG-TEST-2',
      day_of_week: 'tuesday',
      start_time: '14:00:00',
      end_time: '16:00:00',
      status: 'active'  // Invalid - should cause 400
    };
    console.log('   Payload:', JSON.stringify(invalidPayload, null, 2));
    
    try {
      const postResponse2 = await axios.post(
        `${API_URL}/api/admin/schedules`,
        invalidPayload,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );
      console.log('✅ POST OK - Created ID:', postResponse2.data.data.schedule?.id);
    } catch (err) {
      console.log('❌ POST FAILED (expected)');
      console.log('   Status:', err.response?.status);
      console.log('   Error:', JSON.stringify(err.response?.data, null, 2));
    }
    
    console.log('');
    
    // Step 5: Test POST with all fields correct
    console.log('5️⃣  Testing POST with all correct fields...');
    const fullPayload = {
      course_id: 1,
      instructor_id: null,
      room: 'DEBUG-TEST-3',
      day_of_week: 'wednesday',
      start_time: '14:00:00',
      end_time: '16:00:00',
      semester: null,
      academic_year: null,
      max_students: 40,
      status: 'scheduled',
      notes: 'Test from debug script'
    };
    console.log('   Payload:', JSON.stringify(fullPayload, null, 2));
    
    try {
      const postResponse3 = await axios.post(
        `${API_URL}/api/admin/schedules`,
        fullPayload,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );
      console.log('✅ POST OK - Created ID:', postResponse3.data.data.schedule?.id);
    } catch (err) {
      console.log('❌ POST FAILED');
      console.log('   Status:', err.response?.status);
      console.log('   Error:', JSON.stringify(err.response?.data, null, 2));
    }
    
    console.log('\n' + '='.repeat(60));
    console.log('✅ DEBUGGING COMPLETE');
    console.log('='.repeat(60));
    
  } catch (error) {
    console.error('\n❌ FATAL ERROR:');
    console.error('Status:', error.response?.status);
    console.error('Message:', error.response?.data?.message || error.message);
    console.error('Full Response:', JSON.stringify(error.response?.data, null, 2));
  }
}

debugRequest();
