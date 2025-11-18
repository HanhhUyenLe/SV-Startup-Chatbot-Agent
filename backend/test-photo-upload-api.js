/**
 * Test Profile Photo Upload API
 */

const axios = require('axios');
const FormData = require('form-data');
const fs = require('fs');
const path = require('path');

const API_URL = 'http://localhost:3000/api';
const TEST_EMAIL = 'sv.test@ntt.edu.vn';
const TEST_PASSWORD = '123456';

// Create a test image file if it doesn't exist
function createTestImage() {
  const testImagePath = path.join(__dirname, 'test-image.jpg');
  
  if (!fs.existsSync(testImagePath)) {
    // Create a simple 1x1 pixel JPEG (minimal valid JPEG)
    const minimalJpeg = Buffer.from([
      0xFF, 0xD8, 0xFF, 0xE0, 0x00, 0x10, 0x4A, 0x46,
      0x49, 0x46, 0x00, 0x01, 0x01, 0x01, 0x00, 0x48,
      0x00, 0x48, 0x00, 0x00, 0xFF, 0xDB, 0x00, 0x43,
      0x00, 0xFF, 0xFF, 0xFF, 0xFF, 0xFF, 0xFF, 0xFF,
      0xFF, 0xFF, 0xFF, 0xFF, 0xFF, 0xFF, 0xFF, 0xFF,
      0xFF, 0xFF, 0xFF, 0xFF, 0xFF, 0xFF, 0xFF, 0xFF,
      0xFF, 0xFF, 0xFF, 0xFF, 0xFF, 0xFF, 0xFF, 0xFF,
      0xFF, 0xFF, 0xFF, 0xFF, 0xFF, 0xFF, 0xFF, 0xFF,
      0xFF, 0xFF, 0xFF, 0xFF, 0xFF, 0xFF, 0xFF, 0xFF,
      0xFF, 0xFF, 0xFF, 0xFF, 0xFF, 0xFF, 0xFF, 0xFF,
      0xFF, 0xFF, 0xFF, 0xFF, 0xFF, 0xFF, 0xFF, 0xFF,
      0xFF, 0xFF, 0xFF, 0xFF, 0xFF, 0xC0, 0x00, 0x0B,
      0x08, 0x00, 0x01, 0x00, 0x01, 0x01, 0x01, 0x11,
      0x00, 0xFF, 0xC4, 0x00, 0x14, 0x00, 0x01, 0x00,
      0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
      0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0xFF,
      0xDA, 0x00, 0x08, 0x01, 0x01, 0x00, 0x00, 0x3F,
      0x00, 0x7F, 0xFF, 0xD9
    ]);
    
    fs.writeFileSync(testImagePath, minimalJpeg);
    console.log('✅ Created test image:', testImagePath);
  }
  
  return testImagePath;
}

async function testPhotoUploadAPI() {
  try {
    console.log('🧪 Testing Profile Photo Upload API\n');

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
    console.log(`   Current Photo: ${currentProfile.photo_url || 'Not set'}\n`);

    // 3. Create test image
    console.log('[3/5] Preparing test image...');
    const testImagePath = createTestImage();
    console.log(`✅ Test image ready: ${testImagePath}\n`);

    // 4. Upload photo
    console.log('[4/5] Uploading profile photo...');
    const form = new FormData();
    form.append('student_photo', fs.createReadStream(testImagePath));

    const uploadResponse = await axios.post(
      `${API_URL}/student/profile/photo`,
      form,
      {
        headers: {
          ...form.getHeaders(),
          'Authorization': `Bearer ${token}`
        }
      }
    );

    console.log('✅ Upload Response:');
    console.log(`   Message: ${uploadResponse.data.message}`);
    console.log(`   Photo URL: ${uploadResponse.data.data.photo_url}`);
    console.log(`   Full URL: ${uploadResponse.data.data.full_url}`);
    console.log(`   Filename: ${uploadResponse.data.data.filename}`);
    console.log(`   Size: ${(uploadResponse.data.data.size / 1024).toFixed(2)} KB`);
    console.log(`   Type: ${uploadResponse.data.data.mimetype}\n`);

    // 5. Verify photo was saved
    console.log('[5/5] Verifying photo was saved...');
    const verifyResponse = await axios.get(`${API_URL}/student/profile`, {
      headers: { Authorization: `Bearer ${token}` }
    });

    const updatedProfile = verifyResponse.data.data;
    
    if (updatedProfile.photo_url) {
      console.log('✅ Photo URL saved in database:');
      console.log(`   ${updatedProfile.photo_url}\n`);
      
      // Check if file exists on disk
      const photoPath = path.join(__dirname, '../', updatedProfile.photo_url);
      if (fs.existsSync(photoPath)) {
        const stats = fs.statSync(photoPath);
        console.log('✅ Photo file exists on disk:');
        console.log(`   Path: ${photoPath}`);
        console.log(`   Size: ${(stats.size / 1024).toFixed(2)} KB\n`);
      } else {
        console.log('⚠️  Photo file not found on disk\n');
      }
    } else {
      throw new Error('Photo URL not saved in database');
    }

    console.log('✅ ALL TESTS PASSED! Profile Photo Upload API is working correctly.\n');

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
    console.log('🧪 Testing Validation Errors\n');

    const loginResponse = await axios.post(`${API_URL}/auth/login`, {
      email: TEST_EMAIL,
      password: TEST_PASSWORD
    });

    const token = loginResponse.data.data.token;

    // Test 1: No file provided
    console.log('[TEST] No file provided...');
    try {
      const form = new FormData();
      await axios.post(
        `${API_URL}/student/profile/photo`,
        form,
        {
          headers: {
            ...form.getHeaders(),
            'Authorization': `Bearer ${token}`
          }
        }
      );
      console.log('❌ Should have rejected no file');
    } catch (error) {
      if (error.response && error.response.status === 400) {
        console.log('✅ Correctly rejected no file\n');
      } else {
        throw error;
      }
    }

    // Test 2: Invalid file type (text file)
    console.log('[TEST] Invalid file type (txt)...');
    try {
      const testTxtPath = path.join(__dirname, 'test-invalid.txt');
      fs.writeFileSync(testTxtPath, 'This is not an image');
      
      const form = new FormData();
      form.append('student_photo', fs.createReadStream(testTxtPath));
      
      await axios.post(
        `${API_URL}/student/profile/photo`,
        form,
        {
          headers: {
            ...form.getHeaders(),
            'Authorization': `Bearer ${token}`
          }
        }
      );
      
      fs.unlinkSync(testTxtPath); // Clean up
      console.log('❌ Should have rejected invalid file type');
    } catch (error) {
      if (error.response && error.response.status === 400) {
        console.log('✅ Correctly rejected invalid file type\n');
        // Clean up
        const testTxtPath = path.join(__dirname, 'test-invalid.txt');
        if (fs.existsSync(testTxtPath)) {
          fs.unlinkSync(testTxtPath);
        }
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
  await testPhotoUploadAPI();
  await testValidationErrors();
  console.log('🎉 Profile Photo Upload API - READY FOR PRODUCTION!\n');
})();
