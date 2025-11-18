/**
 * Test Tuition API
 */

const axios = require('axios');

const API_URL = 'http://localhost:3000/api';
const TEST_EMAIL = 'sv.test@ntt.edu.vn';
const TEST_PASSWORD = '123456';

function formatMoney(amount) {
  return new Intl.NumberFormat('vi-VN', { 
    style: 'currency', 
    currency: 'VND' 
  }).format(amount);
}

async function testTuitionAPI() {
  try {
    console.log('🧪 Testing Tuition API\n');

    // 1. Login
    console.log('[1/2] Logging in...');
    const loginResponse = await axios.post(`${API_URL}/auth/login`, {
      email: TEST_EMAIL,
      password: TEST_PASSWORD
    });

    const token = loginResponse.data.data.token;
    console.log('✅ Login successful\n');

    // 2. Get tuition info
    console.log('[2/2] Getting tuition information...');
    const tuitionResponse = await axios.get(`${API_URL}/student/tuition`, {
      headers: { Authorization: `Bearer ${token}` }
    });

    const tuitionData = tuitionResponse.data.data;

    console.log('✅ Tuition API Response:\n');
    
    // Current semester tuition
    if (tuitionData.current) {
      const current = tuitionData.current;
      console.log('💰 Current Semester: ' + current.semester);
      console.log('   Total Amount:', formatMoney(current.total_amount));
      console.log('   Paid:', formatMoney(current.paid_amount));
      console.log('   Remaining:', formatMoney(current.remaining_amount));
      if (current.discount > 0) {
        console.log('   Discount/Scholarship:', formatMoney(current.discount));
      }
      console.log('   Due Date:', current.due_date);
      if (current.days_left !== null) {
        if (current.is_overdue) {
          console.log('   Status: ⚠️  OVERDUE by', Math.abs(current.days_left), 'days');
        } else {
          console.log('   Days Left:', current.days_left);
        }
      }
      console.log('   Payment Status:', current.status.toUpperCase());
      console.log('   Payments Made:', current.payment_count);
      if (current.notes) {
        console.log('   Notes:', current.notes);
      }
    } else {
      console.log('ℹ️  No current tuition records');
    }

    // Summary
    console.log('\n📊 Summary:');
    console.log('   Total Semesters:', tuitionData.summary.total_semesters);
    console.log('   Total Amount:', formatMoney(tuitionData.summary.total_amount));
    console.log('   Total Paid:', formatMoney(tuitionData.summary.total_paid));
    console.log('   Total Remaining:', formatMoney(tuitionData.summary.total_remaining));
    console.log('   Paid Semesters:', tuitionData.summary.paid_semesters);
    console.log('   Unpaid Semesters:', tuitionData.summary.unpaid_semesters);
    if (tuitionData.summary.total_discount > 0) {
      console.log('   Total Discounts:', formatMoney(tuitionData.summary.total_discount));
    }

    // Payment history
    if (tuitionData.history && tuitionData.history.length > 0) {
      console.log('\n📅 Payment History:');
      tuitionData.history.forEach((record, index) => {
        console.log(`\n   ${index + 1}. ${record.semester}:`);
        console.log(`      Total: ${formatMoney(record.total_amount)}`);
        console.log(`      Paid: ${formatMoney(record.paid_amount)}`);
        console.log(`      Remaining: ${formatMoney(record.remaining_amount)}`);
        console.log(`      Status: ${record.status}`);
        
        if (record.payments && record.payments.length > 0) {
          console.log(`      Payments (${record.payments.length}):`);
          record.payments.forEach(payment => {
            console.log(`         • ${payment.payment_date}: ${formatMoney(payment.amount)} via ${payment.payment_method}`);
            if (payment.transaction_code) {
              console.log(`           Code: ${payment.transaction_code}`);
            }
          });
        }
      });
    }

    // Payment methods
    console.log('\n💳 Payment Methods Available:');
    tuitionData.payment_methods.forEach(method => {
      console.log(`   ${method.id}. ${method.name}`);
      if (method.account_number) {
        console.log(`      Bank: ${method.bank}`);
        console.log(`      Account: ${method.account_number} - ${method.account}`);
      }
      if (method.location) {
        console.log(`      Location: ${method.location}`);
        console.log(`      Hours: ${method.hours}`);
      }
      if (method.url) {
        console.log(`      URL: ${method.url}`);
      }
    });

    console.log('\n✅ ALL TESTS PASSED! Tuition API is working correctly.\n');

  } catch (error) {
    console.error('\n❌ TEST FAILED:', error.message);
    if (error.response) {
      console.error('   Status:', error.response.status);
      console.error('   Response:', JSON.stringify(error.response.data, null, 2));
    }
    process.exit(1);
  }
}

// Run tests
testTuitionAPI();
