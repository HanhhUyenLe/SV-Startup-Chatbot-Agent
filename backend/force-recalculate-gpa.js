/**
 * Force recalculate GPA cho student_id=1
 */

require('dotenv').config({ path: '.env' });
const path = require('path');

// Import GradeService
const GradeService = require('./src/services/GradeService');

async function forceRecalculate() {
  try {
    console.log('\n🔄 Force recalculating GPA for student_id=1...\n');

    // Gọi trực tiếp GradeService
    await GradeService.updateStudentGPA(1);

    console.log('✅ GPA updated successfully!');
    console.log('\n📊 Checking new GPA...\n');

    // Verify
    const result = await GradeService.calculateGPA(1, null, null);
    console.log('   - Total Credits:', result.total_credits);
    console.log('   - 🎯 New GPA:', result.gpa);

    process.exit(0);

  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

forceRecalculate();
