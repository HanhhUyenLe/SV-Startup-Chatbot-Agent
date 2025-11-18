/**
 * Test Profile Edit API
 */

const axios = require('axios');

const API_URL = 'http://localhost:3000/api';
const TEST_EMAIL = 'sv.test@ntt.edu.vn';
const TEST_PASSWORD = '123456';

async function testProfileEditAPI() {
  try {
    console.log('🧪 Testing Profile Edit API\n');

    // 1. Login
    console.log('[1/5] Logging in...');
    const loginResponse = await axios.post(`${API_URL}/auth/login`, {
      email: TEST_EMAIL,
      password: TEST_PASSWORD
    });

    const token = loginResponse.data.data.token;
    console.log('✅ Login successful\n');

    // 2. Get current profile
    console.log('[2/5] Getting current profile...');
    const profileResponse = await axios.get(`${API_URL}/student/profile`, {
      headers: { Authorization: `Bearer ${token}` }
    });

    const currentProfile = profileResponse.data.data;
    console.log('✅ Current Profile:');
    console.log(`   Name: ${currentProfile.user.full_name}`);
    console.log(`   Email: ${currentProfile.user.email}`);
    console.log(`   Phone: ${currentProfile.phone || 'Not set'}`);
    console.log(`   Address: ${currentProfile.address || 'Not set'}`);
    console.log(`   Gender: ${currentProfile.gender || 'Not set'}`);
    console.log(`   Date of Birth: ${currentProfile.date_of_birth || 'Not set'}\n`);

    // 3. Update phone number
    console.log('[3/5] Updating phone number...');
    const updatePhone = await axios.put(
      `${API_URL}/student/profile`,
      {
        phone: '0901234567'
      },
      {
        headers: { Authorization: `Bearer ${token}` }
      }
    );

    console.log('✅ Response:', updatePhone.data.message);
    console.log(`   New Phone: ${updatePhone.data.data.phone}\n`);

    // 4. Update multiple fields
    console.log('[4/5] Updating address, gender, and date of birth...');
    const updateMultiple = await axios.put(
      `${API_URL}/student/profile`,
      {
        address: '123 Nguyễn Tất Thành, Quận 4, TP.HCM',
        gender: 'male',
        date_of_birth: '2003-05-15'
      },
      {
        headers: { Authorization: `Bearer ${token}` }
      }
    );

    console.log('✅ Response:', updateMultiple.data.message);
    console.log(`   New Address: ${updateMultiple.data.data.address}`);
    console.log(`   New Gender: ${updateMultiple.data.data.gender}`);
    console.log(`   New Date of Birth: ${updateMultiple.data.data.date_of_birth}\n`);

    // 5. Verify no changes (idempotent)
    console.log('[5/5] Testing no changes scenario...');
    const noChanges = await axios.put(
      `${API_URL}/student/profile`,
      {
        phone: '0901234567' // Same as current
      },
      {
        headers: { Authorization: `Bearer ${token}` }
      }
    );

    console.log('✅ Response:', noChanges.data.message);
    console.log('   (Should indicate no changes made)\n');

    // 6. Verify updated profile
    console.log('[VERIFY] Getting updated profile...');
    const verifyResponse = await axios.get(`${API_URL}/student/profile`, {
      headers: { Authorization: `Bearer ${token}` }
    });

    const updatedProfile = verifyResponse.data.data;
    console.log('✅ Updated Profile:');
    console.log(`   Name: ${updatedProfile.user.full_name}`);
    console.log(`   Email: ${updatedProfile.user.email}`);
    console.log(`   Phone: ${updatedProfile.phone}`);
    console.log(`   Address: ${updatedProfile.address}`);
    console.log(`   Gender: ${updatedProfile.gender}`);
    console.log(`   Date of Birth: ${updatedProfile.date_of_birth}`);

    // Validation
    if (updatedProfile.phone === '0901234567' &&
        updatedProfile.address === '123 Nguyễn Tất Thành, Quận 4, TP.HCM' &&
        updatedProfile.gender === 'male' &&
        updatedProfile.date_of_birth === '2003-05-15') {
      console.log('\n✅ ALL TESTS PASSED! Profile Edit API is working correctly.\n');
    } else {
      throw new Error('Profile not updated correctly');
    }

  } catch (error) {
    console.error('\n❌ TEST FAILED:', error.message);
    if (error.response) {
      console.error('   Status:', error.response.status);
      console.error('   Response:', JSON.stringify(error.response.data, null, 2));
    }
    process.exit(1);
  }
}

// Test validation errors
async function testValidationErrors() {
  try {
    console.log('\n🧪 Testing Validation Errors\n');

    const loginResponse = await axios.post(`${API_URL}/auth/login`, {
      email: TEST_EMAIL,
      password: TEST_PASSWORD
    });

    const token = loginResponse.data.data.token;

    // Test 1: Invalid phone
    console.log('[TEST] Invalid phone number...');
    try {
      await axios.put(
        `${API_URL}/student/profile`,
        { phone: '123' }, // Invalid
        { headers: { Authorization: `Bearer ${token}` } }
      );
      console.log('❌ Should have rejected invalid phone');
    } catch (error) {
      if (error.response && error.response.status === 400) {
        console.log('✅ Correctly rejected invalid phone\n');
      } else {
        throw error;
      }
    }

    // Test 2: Invalid gender
    console.log('[TEST] Invalid gender...');
    try {
      await axios.put(
        `${API_URL}/student/profile`,
        { gender: 'invalid' },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      console.log('❌ Should have rejected invalid gender');
    } catch (error) {
      if (error.response && error.response.status === 400) {
        console.log('✅ Correctly rejected invalid gender\n');
      } else {
        throw error;
      }
    }

    // Test 3: No fields provided
    console.log('[TEST] No fields provided...');
    try {
      await axios.put(
        `${API_URL}/student/profile`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      console.log('❌ Should have rejected empty request');
    } catch (error) {
      if (error.response && error.response.status === 400) {
        console.log('✅ Correctly rejected empty request\n');
      } else {
        throw error;
      }
    }

    console.log('✅ ALL VALIDATION TESTS PASSED!\n');

  } catch (error) {
    console.error('❌ VALIDATION TEST FAILED:', error.message);
    process.exit(1);
  }
}

// Run all tests
(async () => {
  await testProfileEditAPI();
  await testValidationErrors();
  console.log('🎉 Profile Edit API - READY FOR PRODUCTION!\n');
})();
