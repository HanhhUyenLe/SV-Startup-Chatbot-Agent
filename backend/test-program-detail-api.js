#!/usr/bin/env node
/**
 * Test Program Detail API
 */

const axios = require('axios');

const API_URL = 'http://localhost:3000/api/public';

async function testProgramDetailAPI() {
  console.log('='.repeat(60));
  console.log('TEST PROGRAM DETAIL API');
  console.log('='.repeat(60));

  try {
    // Test 1: Lấy chi tiết ngành có ID = 5 (major_id)
    console.log('\n📌 Test 1: GET /api/public/program-detail/5');
    const response1 = await axios.get(`${API_URL}/program-detail/5`);
    console.log('✓ Status:', response1.status);
    console.log('✓ Success:', response1.data.success);
    
    if (response1.data.data) {
      const data = response1.data.data;
      console.log(`✓ Program: ${data.major_name} (${data.major_code})`);
      console.log(`✓ Faculty: ${data.faculty_name}`);
      console.log(`✓ Degree: ${data.degree_type}`);
      console.log(`✓ Duration: ${data.duration}`);
      console.log(`✓ Tuition: ${data.tuition_fee}`);
      console.log(`✓ Views: ${data.views_count}`);
      console.log(`✓ Specializations: ${data.specializations?.length || 0}`);
      console.log(`✓ Images: ${data.images?.length || 0}`);
    }

    // Test 2: Lấy danh sách programs
    console.log('\n📌 Test 2: GET /api/public/program-details-list?page=1&limit=5');
    const response2 = await axios.get(`${API_URL}/program-details-list`, {
      params: { page: 1, limit: 5 }
    });
    console.log('✓ Status:', response2.status);
    console.log('✓ Success:', response2.data.success);
    console.log('✓ Total programs:', response2.data.data.pagination.total);
    console.log('✓ Programs returned:', response2.data.data.programs.length);
    
    response2.data.data.programs.forEach((program, index) => {
      console.log(`  ${index + 1}. ${program.major_name} (ID: ${program.id})`);
    });

    // Test 3: Lấy program không tồn tại
    console.log('\n📌 Test 3: GET /api/public/program-detail/99999 (không tồn tại)');
    try {
      await axios.get(`${API_URL}/program-detail/99999`);
    } catch (error) {
      if (error.response) {
        console.log('✓ Status:', error.response.status);
        console.log('✓ Error message:', error.response.data.message);
      }
    }

    console.log('\n' + '='.repeat(60));
    console.log('✅ TẤT CẢ TESTS HOÀN THÀNH!');
    console.log('='.repeat(60));

  } catch (error) {
    console.error('\n❌ Lỗi:', error.message);
    if (error.response) {
      console.error('Response:', error.response.data);
    }
  }
}

// Run tests
testProgramDetailAPI();
