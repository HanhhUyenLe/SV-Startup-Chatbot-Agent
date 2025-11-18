// ========================================
// PERFORMANCE BENCHMARK
// Test response times for all endpoints
// ========================================

const axios = require('axios');

const API_URL = 'http://localhost:3000';
let authToken = '';

const colors = {
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  reset: '\x1b[0m'
};

async function login() {
  const response = await axios.post(`${API_URL}/api/auth/login`, {
    email: 'sv.test@ntt.edu.vn',
    password: '123456'
  });
  authToken = response.data.data.token;
}

async function benchmark(name, url, params = {}) {
  const start = Date.now();
  
  try {
    const response = await axios.get(`${API_URL}${url}`, {
      headers: { Authorization: `Bearer ${authToken}` },
      params
    });
    
    const duration = Date.now() - start;
    const status = response.status === 200 ? `${colors.green}✓${colors.reset}` : `${colors.red}✗${colors.reset}`;
    const timeColor = duration < 100 ? colors.green : duration < 300 ? colors.yellow : colors.red;
    
    console.log(`${status} ${name.padEnd(30)} ${timeColor}${duration}ms${colors.reset}`);
    
    return { name, duration, status: response.status, success: true };
  } catch (error) {
    const duration = Date.now() - start;
    console.log(`${colors.red}✗${colors.reset} ${name.padEnd(30)} ${colors.red}FAILED (${duration}ms)${colors.reset}`);
    return { name, duration, status: error.response?.status || 0, success: false };
  }
}

async function runBenchmarks() {
  console.log('\n╔════════════════════════════════════════════════════╗');
  console.log('║  SCHEDULE API - PERFORMANCE BENCHMARK             ║');
  console.log('╚════════════════════════════════════════════════════╝\n');

  console.log('🔐 Authenticating...');
  await login();
  console.log('✓ Ready\n');

  console.log('📊 Running benchmarks...\n');
  console.log('Endpoint                       Response Time');
  console.log('─────────────────────────────────────────────────────');

  const results = [];

  // Basic endpoints
  results.push(await benchmark('GET /schedule', '/api/students/schedule'));
  results.push(await benchmark('GET /schedule/today', '/api/students/schedule/today'));
  results.push(await benchmark('GET /schedule/upcoming', '/api/students/schedule/upcoming', { days: 7 }));
  results.push(await benchmark('GET /schedule/statistics', '/api/students/schedule/statistics'));
  results.push(await benchmark('GET /schedule/export', '/api/students/schedule/export', { format: 'json' }));

  // Advanced endpoints
  results.push(await benchmark('GET /schedule/conflicts', '/api/students/schedule/conflicts'));
  results.push(await benchmark('GET /schedule/current', '/api/students/schedule/current'));
  results.push(await benchmark('GET /schedule/next', '/api/students/schedule/next'));
  results.push(await benchmark('GET /schedule/attendance', '/api/students/schedule/attendance'));
  results.push(await benchmark('GET /schedule/filter', '/api/students/schedule/filter', { day: 'monday' }));

  console.log('─────────────────────────────────────────────────────\n');

  // Calculate stats
  const successful = results.filter(r => r.success);
  const failed = results.filter(r => !r.success);
  const totalTime = successful.reduce((sum, r) => sum + r.duration, 0);
  const avgTime = totalTime / successful.length;
  const minTime = Math.min(...successful.map(r => r.duration));
  const maxTime = Math.max(...successful.map(r => r.duration));

  console.log('📈 Summary:');
  console.log(`   Total Endpoints: ${results.length}`);
  console.log(`   ${colors.green}Successful: ${successful.length}${colors.reset}`);
  if (failed.length > 0) {
    console.log(`   ${colors.red}Failed: ${failed.length}${colors.reset}`);
  }
  console.log(`   Average Response Time: ${avgTime.toFixed(2)}ms`);
  console.log(`   Fastest: ${minTime}ms`);
  console.log(`   Slowest: ${maxTime}ms`);
  console.log(`   Total Time: ${totalTime}ms`);

  if (avgTime < 100) {
    console.log(`\n${colors.green}✓ Excellent performance!${colors.reset}`);
  } else if (avgTime < 300) {
    console.log(`\n${colors.yellow}⚠ Good performance${colors.reset}`);
  } else {
    console.log(`\n${colors.red}⚠ Consider optimization${colors.reset}`);
  }

  console.log('\n');
}

runBenchmarks().catch(err => {
  console.error(`\n${colors.red}Error:${colors.reset}`, err.message);
  process.exit(1);
});
