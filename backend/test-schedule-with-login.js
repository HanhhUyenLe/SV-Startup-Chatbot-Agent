const http = require('http');

// Step 1: Login to get token
function login() {
  return new Promise((resolve, reject) => {
    const loginData = JSON.stringify({
      email: 'vu@gmail.com',
      password: '123123'
    });

    const options = {
      hostname: 'localhost',
      port: 3000,
      path: '/api/auth/login',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': loginData.length
      }
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        console.log('Login response status:', res.statusCode);
        console.log('Login response:', data.substring(0, 200));
        const cookies = res.headers['set-cookie'];
        console.log('Cookies:', cookies);
        const sessionCookie = cookies?.find(c => c.startsWith('connect.sid'));
        if (sessionCookie) {
          resolve(sessionCookie.split(';')[0]);
        } else {
          reject(new Error('No session cookie'));
        }
      });
    });

    req.on('error', reject);
    req.write(loginData);
    req.end();
  });
}

// Step 2: Get schedule with token
function getSchedule(cookie) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: 3000,
      path: '/api/student/schedule?semester=1',
      method: 'GET',
      headers: { 'Cookie': cookie }
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        resolve({ status: res.statusCode, data: JSON.parse(data) });
      });
    });

    req.on('error', reject);
    req.end();
  });
}

// Main test
(async () => {
  try {
    console.log('🔐 Logging in...');
    const cookie = await login();
    console.log('✅ Login successful! Cookie:', cookie.substring(0, 50) + '...');
    
    console.log('\n📅 Fetching schedule...');
    const { status, data } = await getSchedule(cookie);
    
    console.log(`Status: ${status}`);
    console.log(`Success: ${data.success}`);
    
    if (data.success && data.data?.schedules) {
      const schedules = data.data.schedules;
      console.log(`\n✅ Found ${schedules.length} schedule entries!\n`);
      
      // Group by day
      const byDay = {};
      const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
      
      schedules.forEach(s => {
        if (!byDay[s.day_of_week]) byDay[s.day_of_week] = [];
        byDay[s.day_of_week].push(s);
      });
      
      console.log('=== WEEKLY SCHEDULE ===\n');
      days.forEach(day => {
        if (byDay[day] && byDay[day].length > 0) {
          console.log(`📌 ${day.toUpperCase()}`);
          byDay[day]
            .sort((a, b) => a.start_time.localeCompare(b.start_time))
            .forEach(s => {
              const code = (s.course_code || 'N/A').padEnd(10);
              const name = (s.course_name || 'N/A').substring(0, 30).padEnd(30);
              console.log(`   ${s.start_time}-${s.end_time} | ${code} | ${name} | Room ${s.room}`);
            });
          console.log('');
        }
      });
      
      console.log(`\n📊 Total courses: ${new Set(schedules.map(s => s.course_code)).size}`);
      
    } else {
      console.log('\n❌ No schedules or error:');
      console.log(JSON.stringify(data, null, 2));
    }
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error('Stack:', error.stack);
  }
})();
