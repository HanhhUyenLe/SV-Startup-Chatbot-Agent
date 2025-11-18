/**
 * Test Student Login
 * ===================
 * Test đăng nhập với student user và API calls
 */

const axios = require('axios');

async function testStudentLogin() {
  try {
    console.log('🧪 Testing Student Login & APIs\n');
    
    // Login with student account
    console.log('[1/2] Login with student account...');
    console.log('   Email: sv.test@ntt.edu.vn');
    console.log('   Password: 123456\n');
    
    const loginResponse = await axios.post('http://localhost:3000/api/auth/login', {
      email: 'sv.test@ntt.edu.vn',
      password: '123456'
    });
    
    if (!loginResponse.data.success) {
      console.error('❌ Login failed!');
      console.error(loginResponse.data);
      return;
    }
    
    const token = loginResponse.data.data.token;
    const user = loginResponse.data.data.user;
    
    console.log('   ✅ Login successful!');
    console.log('   User ID:', user.id);
    console.log('   Full Name:', user.full_name);
    console.log('   Role:', user.role);
    console.log('   Token:', token.substring(0, 30) + '...\n');
    
    // Test student profile
    console.log('[2/2] Test GET /api/student/profile...');
    
    const headers = {
      'Authorization': `Bearer ${token}`
    };
    
    const profileResponse = await axios.get('http://localhost:3000/api/student/profile', { headers });
    
    if (profileResponse.data.success) {
      console.log('   ✅ Profile loaded successfully!');
      console.log('   Student Code:', profileResponse.data.data.student_code);
      console.log('   Major:', profileResponse.data.data.major?.name || 'N/A');
      console.log('   GPA:', profileResponse.data.data.gpa);
      console.log('   Enrollment Year:', profileResponse.data.data.enrollment_year);
    } else {
      console.log('   ❌ Failed to load profile');
    }
    
    console.log('\n✅ Test completed!\n');
    console.log('📋 Next Steps:');
    console.log('   1. Open browser: http://localhost:4200');
    console.log('   2. Clear cache (F12 → Console → localStorage.clear())');
    console.log('   3. Go to login page: http://localhost:4200/auth/login');
    console.log('   4. Login with:');
    console.log('      Email: sv.test@ntt.edu.vn');
    console.log('      Password: 123456');
    console.log('   5. Should redirect to /student/home');
    console.log('   6. Page should load without infinite loading\n');
    
  } catch (error) {
    if (error.response) {
      console.error('❌ Error:', error.response.status, error.response.data);
    } else {
      console.error('❌ Error:', error.message);
    }
    process.exit(1);
  }
}

// Run
testStudentLogin();
