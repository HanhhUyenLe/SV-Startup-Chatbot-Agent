// Quick check what's in the JWT token
const axios = require('axios');

async function checkToken() {
  try {
    // Login
    const loginRes = await axios.post('http://localhost:3000/api/auth/login', {
      email: 'sv.test@ntt.edu.vn',
      password: '123456'
    });

    const token = loginRes.data.data.token;
    const user = loginRes.data.data.user;

    console.log('Token:', token.substring(0, 50) + '...');
    console.log('\nUser object from login:');
    console.log(JSON.stringify(user, null, 2));

    // Decode token (base64)
    const parts = token.split('.');
    const payload = JSON.parse(Buffer.from(parts[1], 'base64').toString());
    
    console.log('\nToken payload:');
    console.log(JSON.stringify(payload, null, 2));

    // Test endpoint to see what req.user looks like
    const testRes = await axios.get('http://localhost:3000/api/students/schedule', {
      headers: { Authorization: `Bearer ${token}` }
    });

    console.log('\nSchedule endpoint response:');
    console.log('Status:', testRes.status);
    console.log('Message:', testRes.data.message);

  } catch (error) {
    console.error('Error:', error.response?.data || error.message);
  }
}

checkToken();
