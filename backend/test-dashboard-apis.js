/**
 * Simple test script for Student Home Dashboard APIs
 * Run: node test-dashboard-apis.js
 * 
 * Requirements:
 * - Backend server running on port 3000
 * - Valid student JWT token (login first)
 */

const axios = require('axios');

// Configuration
const BASE_URL = 'http://localhost:3000/api/student-home';
const TEST_TOKEN = 'YOUR_JWT_TOKEN_HERE'; // Replace with actual token from login

// Colors for console output
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  cyan: '\x1b[36m'
};

// Test results tracker
const results = {
  passed: 0,
  failed: 0,
  total: 0
};

/**
 * Test helper function
 */
async function testEndpoint(name, url, method = 'GET', data = null) {
  results.total++;
  console.log(`\n${colors.cyan}▶ Testing: ${name}${colors.reset}`);
  console.log(`  URL: ${method} ${url}`);

  try {
    const config = {
      method,
      url,
      headers: {
        'Authorization': `Bearer ${TEST_TOKEN}`,
        'Content-Type': 'application/json'
      }
    };

    if (data && method !== 'GET') {
      config.data = data;
    }

    const response = await axios(config);

    if (response.status === 200 && response.data.success) {
      console.log(`  ${colors.green}✓ PASSED${colors.reset}`);
      console.log(`  Response:`, JSON.stringify(response.data, null, 2));
      results.passed++;
      return response.data;
    } else {
      console.log(`  ${colors.yellow}⚠ UNEXPECTED RESPONSE${colors.reset}`);
      console.log(`  Status: ${response.status}`);
      console.log(`  Data:`, response.data);
      results.failed++;
      return null;
    }
  } catch (error) {
    console.log(`  ${colors.red}✗ FAILED${colors.reset}`);
    
    if (error.response) {
      console.log(`  Status: ${error.response.status}`);
      console.log(`  Error:`, error.response.data);
    } else {
      console.log(`  Error: ${error.message}`);
    }
    
    results.failed++;
    return null;
  }
}

/**
 * Main test suite
 */
async function runTests() {
  console.log(`${colors.cyan}═══════════════════════════════════════════════════════${colors.reset}`);
  console.log(`${colors.cyan}  Student Home Dashboard API Tests${colors.reset}`);
  console.log(`${colors.cyan}═══════════════════════════════════════════════════════${colors.reset}`);

  // Check if token is set
  if (TEST_TOKEN === 'YOUR_JWT_TOKEN_HERE') {
    console.log(`\n${colors.red}ERROR: Please set TEST_TOKEN with valid JWT token!${colors.reset}`);
    console.log(`\n${colors.yellow}To get token:${colors.reset}`);
    console.log(`1. Login as student: POST http://localhost:3000/api/auth/login`);
    console.log(`2. Copy "token" from response`);
    console.log(`3. Paste it into TEST_TOKEN variable in this script`);
    console.log(`\nExample login request:`);
    console.log(`curl -X POST http://localhost:3000/api/auth/login \\`);
    console.log(`  -H "Content-Type: application/json" \\`);
    console.log(`  -d '{"username": "student1", "password": "password123"}'`);
    process.exit(1);
  }

  // Test 1: Get Today's Schedule
  await testEndpoint(
    'Get Today\'s Schedule',
    `${BASE_URL}/schedule/today`
  );

  // Test 2: Get Attendance Stats
  await testEndpoint(
    'Get Attendance Statistics',
    `${BASE_URL}/attendance/stats`
  );

  // Test 3: Get Upcoming Exams (default limit)
  await testEndpoint(
    'Get Upcoming Exams (default limit)',
    `${BASE_URL}/exams/upcoming`
  );

  // Test 4: Get Upcoming Exams (custom limit)
  await testEndpoint(
    'Get Upcoming Exams (limit=2)',
    `${BASE_URL}/exams/upcoming?limit=2`
  );

  // Test 5: Get Tuition Status
  await testEndpoint(
    'Get Tuition Status',
    `${BASE_URL}/tuition/status`
  );

  // Print summary
  console.log(`\n${colors.cyan}═══════════════════════════════════════════════════════${colors.reset}`);
  console.log(`${colors.cyan}  Test Summary${colors.reset}`);
  console.log(`${colors.cyan}═══════════════════════════════════════════════════════${colors.reset}`);
  console.log(`Total Tests:  ${results.total}`);
  console.log(`${colors.green}Passed:       ${results.passed}${colors.reset}`);
  console.log(`${colors.red}Failed:       ${results.failed}${colors.reset}`);
  console.log(`Success Rate: ${((results.passed / results.total) * 100).toFixed(1)}%`);
  console.log();

  // Exit with appropriate code
  process.exit(results.failed > 0 ? 1 : 0);
}

// Run tests
runTests().catch(error => {
  console.error(`\n${colors.red}FATAL ERROR:${colors.reset}`, error.message);
  process.exit(1);
});
