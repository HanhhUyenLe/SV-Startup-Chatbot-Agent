const http = require('http');

const options = {
  hostname: 'localhost',
  port: 3000,
  path: '/api/student/schedule?semester=1',
  method: 'GET',
  headers: {
    'Cookie': 'connect.sid=s%3A3wSJYFVXJdvajEDm76SRGP0Sd9Cx7Dn4.f3PD3MWXhYkrLYlWYBo2oawPH5gNfE2c9W6vWcg1rvA'
  }
};

const req = http.request(options, (res) => {
  let data = '';
  
  res.on('data', (chunk) => {
    data += chunk;
  });
  
  res.on('end', () => {
    console.log('Status Code:', res.statusCode);
    
    try {
      const json = JSON.parse(data);
      console.log('\n=== API Response ===');
      console.log('Success:', json.success);
      console.log('Schedules found:', json.data?.schedules?.length || 0);
      
      if (json.data?.schedules && json.data.schedules.length > 0) {
        console.log('\n=== First 5 Schedules ===');
        json.data.schedules.slice(0, 5).forEach(s => {
          console.log(`${s.course_code?.padEnd(10)} | ${s.day_of_week?.padEnd(10)} | ${s.start_time}-${s.end_time} | Room ${s.room}`);
        });
        
        console.log('\n=== Schedule by Day ===');
        const byDay = {};
        json.data.schedules.forEach(s => {
          if (!byDay[s.day_of_week]) byDay[s.day_of_week] = [];
          byDay[s.day_of_week].push(s.course_code);
        });
        Object.keys(byDay).forEach(day => {
          console.log(`${day}: ${byDay[day].join(', ')}`);
        });
      } else {
        console.log('\nFull Response:', JSON.stringify(json, null, 2));
      }
    } catch (e) {
      console.error('Parse error:', e.message);
      console.log('Raw data:', data);
    }
  });
});

req.on('error', (e) => {
  console.error('Request error:', e.message);
});

req.end();
