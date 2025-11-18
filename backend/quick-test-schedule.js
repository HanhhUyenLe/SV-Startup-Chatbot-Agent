const axios = require('axios');

const TOKEN = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MTksImVtYWlsIjoic3YudGVzdEBudHQuZWR1LnZuIiwicm9sZSI6InN0dWRlbnQiLCJpYXQiOjE3NjMyOTY0NjUsImV4cCI6MTc2MzkwMTI2NX0.yqlj3qoFHKXsJTbe0W9JUuDw4z22RP1khs0YLG_Y0So';

axios.get('http://localhost:3000/api/students/schedule?view=week', {
  headers: {
    'Authorization': `Bearer ${TOKEN}`
  }
})
.then(r => {
  console.log('✅ GET /api/students/schedule?view=week returned 200');
  console.log(JSON.stringify(r.data, null, 2));
  process.exit(0);
})
.catch(e => {
  console.error('❌ GET /api/students/schedule?view=week FAILED');
  if (e.response) {
    console.error('Status:', e.response.status);
    console.error('Body:', JSON.stringify(e.response.data, null, 2));
  } else {
    console.error('Error:', e.message);
  }
  process.exit(1);
});
