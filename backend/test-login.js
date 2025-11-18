/**
 * Test Login Script
 * =================
 * Test đăng nhập với tài khoản đã hash password
 */

const axios = require('axios');

async function testLogin() {
  try {
    console.log('🔐 Testing login...\n');
    
    const testCredentials = [
      { email: 'gv.nguyen@ntt.edu.vn', password: '123456', name: 'TS. Nguyễn Văn An' },
      { email: 'gv.tran@ntt.edu.vn', password: '123456', name: 'ThS. Trần Thị Bình' },
      { email: 'gv.le@ntt.edu.vn', password: '123456', name: 'PGS.TS. Lê Văn Cường' }
    ];
    
    for (const cred of testCredentials) {
      console.log(`📧 Testing: ${cred.email} (${cred.name})`);
      console.log(`   Password: ${cred.password}`);
      
      try {
        const response = await axios.post('http://localhost:3000/api/auth/login', {
          email: cred.email,
          password: cred.password
        });
        
        if (response.status === 200) {
          console.log('   ✅ Login successful!');
          console.log(`   Token: ${response.data.data.token.substring(0, 30)}...`);
          console.log(`   User ID: ${response.data.data.user.id}`);
          console.log(`   Full Name: ${response.data.data.user.full_name}`);
          console.log(`   Role: ${response.data.data.user.role}\n`);
        }
      } catch (error) {
        if (error.response) {
          console.log(`   ❌ Login failed!`);
          console.log(`   Status: ${error.response.status}`);
          console.log(`   Error: ${error.response.data.message || error.response.data.error}\n`);
        } else {
          console.log(`   ❌ Request failed: ${error.message}\n`);
        }
      }
    }
    
    console.log('✅ Test completed!');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

// Run test
testLogin();
