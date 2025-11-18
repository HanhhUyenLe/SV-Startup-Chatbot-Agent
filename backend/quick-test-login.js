const axios = require('axios');

axios.post('http://localhost:3000/api/auth/login', {
  email: 'sv.test@ntt.edu.vn',
  password: '123456'
})
.then(r => {
  console.log(JSON.stringify(r.data, null, 2));
})
.catch(e => {
  if (e.response) {
    console.error(JSON.stringify(e.response.data, null, 2));
  } else {
    console.error(e.message);
  }
  process.exit(1);
});
