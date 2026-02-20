// Quick GPA check script
// Usage:
//   STUDENT_TOKEN="<bearer_token>" node scripts/test-gpa.js
// Optionally set API_URL (default: http://localhost:3000)

const fetch = (...args) => import('node-fetch').then(({ default: fetch }) => fetch(...args));

const API_URL = process.env.API_URL || 'http://localhost:3000';
const TOKEN = process.env.STUDENT_TOKEN;

if (!TOKEN) {
  console.error('Missing STUDENT_TOKEN env. Example: STUDENT_TOKEN="..." node scripts/test-gpa.js');
  process.exit(1);
}

async function call(path) {
  const res = await fetch(`${API_URL}${path}`, {
    headers: { Authorization: `Bearer ${TOKEN}` }
  });
  const text = await res.text();
  try {
    return { status: res.status, json: JSON.parse(text) };
  } catch (_) {
    return { status: res.status, json: null, raw: text };
  }
}

async function main() {
  console.log(`Base URL: ${API_URL}`);

  const endpoints = [
    { name: 'students/grades', path: '/api/students/grades' },
    { name: 'student/dashboard/grades', path: '/api/student/dashboard/grades' }
  ];

  for (const ep of endpoints) {
    const res = await call(ep.path);
    console.log(`\n== ${ep.name} (${ep.path}) status ${res.status} ==`);
    if (res.json) {
      console.dir(res.json, { depth: 4 });
    } else {
      console.log(res.raw);
    }
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});


