/**
 * Test create schedule with exact frontend payload
 */

const axios = require('axios');

const API_URL = 'http://localhost:3000';

async function testCreateSchedule() {
  try {
    // Login first
    console.log('🔐 Logging in...');
    const loginResponse = await axios.post(`${API_URL}/api/auth/login`, {
      email: 'admin1@ntt.edu.vn',
      password: 'admin123'
    });
    
    const token = loginResponse.data.data.token;
    console.log('✅ Login successful\n');
    
    // Test payload - exactly what frontend sends
    const payload = {
      course_id: 1,
      instructor_id: null,
      room: 'FRONTEND-TEST',
      day_of_week: 'monday',
      start_time: '08:00:00',
      end_time: '10:00:00',
      semester: null,
      academic_year: null,
      max_students: 40,
      status: 'scheduled',  // Changed from 'active' to match backend enum
      notes: ''
    };
    
    console.log('📤 Sending payload:');
    console.log(JSON.stringify(payload, null, 2));
    console.log('');
    
    // Send request
    const response = await axios.post(
      `${API_URL}/api/admin/schedules`,
      payload,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      }
    );
    
    console.log('✅ SUCCESS!');
    console.log('Status:', response.status);
    console.log('Response:', JSON.stringify(response.data, null, 2));
    
  } catch (error) {
    console.error('❌ ERROR!');
    console.error('Status:', error.response?.status);
    console.error('Status Text:', error.response?.statusText);
    console.error('Response Data:', JSON.stringify(error.response?.data, null, 2));
    
    if (error.response?.data?.error?.details) {
      console.error('\n📋 Validation Errors:');
      console.error(JSON.stringify(error.response.data.error.details, null, 2));
    }
  }
}

testCreateSchedule();
