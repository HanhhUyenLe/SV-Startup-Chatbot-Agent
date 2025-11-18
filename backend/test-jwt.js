const axios = require('axios');

const BASE_URL = 'http://localhost:3000';

async function testAuth() {
  console.log('🧪 Testing JWT Authentication...\n');
  
  try {
    // Test 1: Student Login
    console.log('1️⃣ Testing Student Login...');
    const studentLogin = await axios.post(`${BASE_URL}/api/auth/login`, {
      email: 'student1@ntt.edu.vn',
      password: 'Password123!'
    });
    
    if (studentLogin.data.success && studentLogin.data.data.token) {
      console.log('✅ Student Login SUCCESS!');
      console.log('   Token received:', studentLogin.data.data.token.substring(0, 50) + '...');
    } else {
      console.log('❌ Student Login FAILED - No token received');
    }
  } catch (error) {
    console.log('❌ Student Login FAILED:', error.response?.data?.error?.message || error.message);
  }
  
  console.log('');
  
  try {
    // Test 2: Admin Login
    console.log('2️⃣ Testing Admin Login...');
    const adminLogin = await axios.post(`${BASE_URL}/api/auth/login`, {
      email: 'admin@ntt.edu.vn',
      password: 'Admin123!'
    });
    
    if (adminLogin.data.success && adminLogin.data.data.token) {
      console.log('✅ Admin Login SUCCESS!');
      console.log('   Token received:', adminLogin.data.data.token.substring(0, 50) + '...');
      
      // Test 3: Use token to access protected endpoint
      console.log('\n3️⃣ Testing Protected Endpoint with Token...');
      const protectedTest = await axios.get(`${BASE_URL}/api/admin/faculties`, {
        headers: {
          Authorization: `Bearer ${adminLogin.data.data.token}`
        }
      });
      
      console.log('✅ Protected Endpoint SUCCESS!');
      console.log('   Status:', protectedTest.status);
      console.log('   Data type:', typeof protectedTest.data);
    } else {
      console.log('❌ Admin Login FAILED - No token received');
    }
  } catch (error) {
    console.log('❌ Admin Login/Protected Endpoint FAILED:', error.response?.data?.error?.message || error.message);
  }
  
  console.log('\n🎉 JWT Authentication Test Complete!\n');
}

testAuth();
