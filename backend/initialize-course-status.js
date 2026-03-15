/**
 * Initialize Course Status Field
 * 
 * This script ensures all courses have a proper status field set.
 * Default: 'active' for existing courses
 */

const { Course } = require('./src/models');

async function initializeCourseStatus() {
  try {
    console.log('🔄 Initializing course status field...');

    // Update all courses without status to 'active'
    const [updatedCount] = await Course.update(
      { status: 'active' },
      {
        where: {
          status: null
        }
      }
    );

    console.log(`✅ Updated ${updatedCount} courses to 'active' status`);

    // Get summary
    const totalCourses = await Course.count();
    const activeCourses = await Course.count({ where: { status: 'active' } });
    const inactiveCourses = await Course.count({ where: { status: 'inactive' } });

    console.log('\n📊 Course Status Summary:');
    console.log(`   Total courses: ${totalCourses}`);
    console.log(`   Active: ${activeCourses}`);
    console.log(`   Inactive: ${inactiveCourses}`);

    console.log('\n✨ Course status initialization complete!');
  } catch (error) {
    console.error('❌ Error initializing course status:', error);
    throw error;
  }
}

// Run if called directly
if (require.main === module) {
  initializeCourseStatus()
    .then(() => {
      process.exit(0);
    })
    .catch((error) => {
      console.error('Script failed:', error);
      process.exit(1);
    });
}

module.exports = initializeCourseStatus;
