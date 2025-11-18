// ========================================
// QUICK CHECK - Test single endpoint
// ========================================

const axios = require('axios');

const API_URL = 'http://localhost:3000';
const endpoint = process.argv[2] || '/api/students/schedule/current';

async function quickCheck() {
  try {
    // Login
    console.log('🔐 Logging in...');
    const loginRes = await axios.post(`${API_URL}/api/auth/login`, {
      email: 'sv.test@ntt.edu.vn',
      password: '123456'
    });

    const token = loginRes.data.data.token;
    console.log('✓ Login successful\n');

    // Test endpoint
    console.log(`📡 Testing: ${endpoint}`);
    const response = await axios.get(`${API_URL}${endpoint}`, {
      headers: { Authorization: `Bearer ${token}` }
    });

    console.log(`\n✓ Status: ${response.status}`);
    console.log(`✓ Message: ${response.data.message}`);
    console.log('\n📊 Response Data:');
    console.log(JSON.stringify(response.data.data, null, 2));

  } catch (error) {
    console.error('\n❌ Error:', error.response?.data || error.message);
    process.exit(1);
  }
}

console.log('\n╔════════════════════════════════════════╗');
console.log('║  QUICK ENDPOINT CHECK                 ║');
console.log('╚════════════════════════════════════════╝\n');

quickCheck();
