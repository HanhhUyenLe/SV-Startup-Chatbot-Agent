const axios = require('axios');

(async () => {
  try {
    // Login first
    const loginRes = await axios.post('http://localhost:3000/api/auth/login', {
      email: 'vu@gmail.com',
      password: '123123'
    });
    
    const token = loginRes.data.data.token;
    console.log('✅ Logged in successfully\n');
    
    // Test current week (week_offset = 0)
    console.log('=== TUẦN HIỆN TẠI (week_offset=0) ===');
    const currentWeek = await axios.get('http://localhost:3000/api/student/schedule?semester=1&week_offset=0', {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    console.log('Week Info:', currentWeek.data.data.week_info);
    console.log('Total classes:', currentWeek.data.data.statistics.total_classes);
    console.log();
    
    // Test previous week (week_offset = -1)
    console.log('=== TUẦN TRƯỚC (week_offset=-1) ===');
    const prevWeek = await axios.get('http://localhost:3000/api/student/schedule?semester=1&week_offset=-1', {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    console.log('Week Info:', prevWeek.data.data.week_info);
    console.log('Total classes:', prevWeek.data.data.statistics.total_classes);
    console.log();
    
    // Test next week (week_offset = 1)
    console.log('=== TUẦN SAU (week_offset=1) ===');
    const nextWeek = await axios.get('http://localhost:3000/api/student/schedule?semester=1&week_offset=1', {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    console.log('Week Info:', nextWeek.data.data.week_info);
    console.log('Total classes:', nextWeek.data.data.statistics.total_classes);
    console.log();
    
    // Test 2 weeks later (week_offset = 2)
    console.log('=== 2 TUẦN SAU (week_offset=2) ===');
    const twoWeeksLater = await axios.get('http://localhost:3000/api/student/schedule?semester=1&week_offset=2', {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    console.log('Week Info:', twoWeeksLater.data.data.week_info);
    console.log('Total classes:', twoWeeksLater.data.data.statistics.total_classes);
    
  } catch (error) {
    console.error('Error:', error.response?.data || error.message);
  }
})();
