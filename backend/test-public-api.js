/**
 * Test Public API Endpoints
 * Script để test tất cả 33 public endpoints
 */

const axios = require('axios');

const BASE_URL = 'http://localhost:3000/api/public';

// ANSI Colors
const colors = {
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  reset: '\x1b[0m'
};

const testResults = {
  passed: 0,
  failed: 0,
  total: 0
};

async function testEndpoint(method, endpoint, description, data = null) {
  testResults.total++;
  try {
    const url = `${BASE_URL}${endpoint}`;
    let response;

    if (method === 'GET') {
      response = await axios.get(url);
    } else if (method === 'POST') {
      response = await axios.post(url, data);
    }

    if (response.status === 200 && response.data.success) {
      console.log(`${colors.green}✓${colors.reset} ${description}`);
      console.log(`  ${colors.blue}→${colors.reset} ${method} ${endpoint}`);
      testResults.passed++;
      return true;
    } else {
      console.log(`${colors.red}✗${colors.reset} ${description}`);
      console.log(`  ${colors.red}→${colors.reset} Unexpected response format`);
      testResults.failed++;
      return false;
    }
  } catch (error) {
    console.log(`${colors.red}✗${colors.reset} ${description}`);
    console.log(`  ${colors.red}→${colors.reset} ${error.response?.status || error.message}`);
    testResults.failed++;
    return false;
  }
}

async function runTests() {
  console.log('\n' + '='.repeat(70));
  console.log('🧪 TESTING PUBLIC API ENDPOINTS - PHASE 5');
  console.log('='.repeat(70) + '\n');

  console.log(`${colors.yellow}📍 Landing Endpoints (5)${colors.reset}\n`);
  await testEndpoint('GET', '/landing/stats', 'Get landing stats');
  await testEndpoint('GET', '/landing/about', 'Get about info');
  await testEndpoint('GET', '/landing/contact-info', 'Get contact info');
  await testEndpoint('GET', '/landing/testimonials?limit=5', 'Get testimonials');
  await testEndpoint('GET', '/landing/featured-partners?limit=10', 'Get featured partners');

  console.log(`\n${colors.yellow}📍 Admission Endpoints (5)${colors.reset}\n`);
  await testEndpoint('GET', '/admission/methods', 'Get admission methods');
  await testEndpoint('GET', '/admission/timeline?year=2025', 'Get admission timeline');
  await testEndpoint('GET', '/admission/scores?year=2024', 'Get admission scores');
  await testEndpoint('GET', '/admission/scores/by-major/1?years=3', 'Get scores by major');
  await testEndpoint('GET', '/admission/scores/comparison?years=2022,2023,2024', 'Compare scores');

  console.log(`\n${colors.yellow}📍 About Endpoints (6)${colors.reset}\n`);
  await testEndpoint('GET', '/about', 'Get complete about page');
  await testEndpoint('GET', '/about/leaders', 'Get leaders');
  await testEndpoint('GET', '/about/facilities', 'Get facilities');
  await testEndpoint('GET', '/about/partners', 'Get all partners');
  await testEndpoint('GET', '/about/partners/types', 'Get partner types');
  await testEndpoint('GET', '/about/history', 'Get history');

  console.log(`\n${colors.yellow}📍 Contact Endpoints (4)${colors.reset}\n`);
  await testEndpoint('GET', '/contact/info', 'Get contact info');
  await testEndpoint('GET', '/contact/faqs', 'Get FAQs');
  
  const contactData = {
    name: 'Nguyễn Văn Test',
    email: 'test@example.com',
    phone: '0123456789',
    subject: 'Test liên hệ',
    message: 'Đây là tin nhắn test từ script'
  };
  await testEndpoint('POST', '/contact/submit', 'Submit contact form', contactData);
  await testEndpoint('GET', '/contact/status/1', 'Check submission status');

  console.log(`\n${colors.yellow}📍 Resources Endpoints (7)${colors.reset}\n`);
  await testEndpoint('GET', '/resources?page=1&limit=10', 'Get resources list');
  await testEndpoint('GET', '/resources/1', 'Get resource by ID');
  await testEndpoint('GET', '/resources/popular?limit=10', 'Get popular resources');
  await testEndpoint('GET', '/resources/categories', 'Get resource categories');
  await testEndpoint('GET', '/resources/types', 'Get resource types');
  await testEndpoint('GET', '/resources/by-major/1?limit=10', 'Get resources by major');
  await testEndpoint('GET', '/resources?type=document&search=C++', 'Search resources');

  console.log(`\n${colors.yellow}📍 Features Endpoints (6)${colors.reset}\n`);
  await testEndpoint('GET', '/features', 'Get all features');
  await testEndpoint('GET', '/features/active', 'Get active features');
  await testEndpoint('GET', '/features/coming-soon', 'Get coming soon features');
  await testEndpoint('GET', '/features/1', 'Get feature by ID');
  await testEndpoint('GET', '/features/stats', 'Get feature stats');
  await testEndpoint('GET', '/features/highlighted?limit=4', 'Get highlighted features');

  console.log(`\n${colors.yellow}📍 Health Check${colors.reset}\n`);
  await testEndpoint('GET', '/health', 'Public API health check');

  // Summary
  console.log('\n' + '='.repeat(70));
  console.log('📊 TEST SUMMARY');
  console.log('='.repeat(70));
  console.log(`Total Tests: ${testResults.total}`);
  console.log(`${colors.green}Passed: ${testResults.passed}${colors.reset}`);
  console.log(`${colors.red}Failed: ${testResults.failed}${colors.reset}`);
  console.log(`Success Rate: ${((testResults.passed / testResults.total) * 100).toFixed(2)}%`);
  console.log('='.repeat(70) + '\n');

  if (testResults.failed === 0) {
    console.log(`${colors.green}🎉 ALL TESTS PASSED!${colors.reset}\n`);
    process.exit(0);
  } else {
    console.log(`${colors.red}⚠️  SOME TESTS FAILED${colors.reset}\n`);
    process.exit(1);
  }
}

// Check if server is running
async function checkServer() {
  try {
    await axios.get('http://localhost:3000/health');
    console.log(`${colors.green}✓ Server is running on port 3000${colors.reset}\n`);
    return true;
  } catch (error) {
    console.log(`${colors.red}✗ Server is not running on port 3000${colors.reset}`);
    console.log(`${colors.yellow}→ Please start the server first: cd backend && node src/server.js${colors.reset}\n`);
    return false;
  }
}

// Run
(async () => {
  const serverRunning = await checkServer();
  if (serverRunning) {
    await runTests();
  } else {
    process.exit(1);
  }
})();
