/**
 * ========================================
 * EXAM DATA SEEDER
 * Tạo dữ liệu mẫu cho exam module
 * ========================================
 * 
 * Tạo:
 * - Enrollments cho student test (id=12)
 * - Exam schedules với nhiều scenarios:
 *   ✅ Upcoming exams (next 30 days)
 *   ✅ Exam conflicts (same day)
 *   ✅ Different exam types (midterm, final, practical)
 *   ✅ Different semesters (HK1, HK2, HK3)
 *   ✅ Past exams (completed)
 *   ✅ Urgent exams (within 7 days)
 */

const { sequelize } = require('./src/config/database');
const { Student, Course, Enrollment, Exam } = require('./src/models');

// Test student (từ test-exam.js)
const TEST_STUDENT_ID = 12;

// Academic year hiện tại
const CURRENT_YEAR = 2024;
const CURRENT_SEMESTER = 'HK1';

// Tính ngày từ hôm nay
const addDays = (date, days) => {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
};

const formatDate = (date) => {
  return date.toISOString().split('T')[0];
};

const TODAY = new Date();

async function seedExamData() {
  console.log('🌱 Starting Exam Data Seeder...\n');

  try {
    await sequelize.authenticate();
    console.log('✅ Database connected\n');

    // ========================================
    // STEP 1: Verify student exists
    // ========================================
    console.log('▶ Step 1: Verify student exists');
    const student = await Student.findOne({ where: { id: TEST_STUDENT_ID } });
    
    if (!student) {
      throw new Error(`Student with ID ${TEST_STUDENT_ID} not found!`);
    }
    
    console.log(`✓ Student found: ID=${student.id}`);
    console.log('');

    // ========================================
    // STEP 2: Get courses for enrollment
    // ========================================
    console.log('▶ Step 2: Get courses');
    const courses = await Course.findAll({
      limit: 8,
      attributes: ['id', 'code', 'name', 'credits']
    });
    
    console.log(`✓ Found ${courses.length} courses:`);
    courses.forEach(c => {
      console.log(`  - ${c.code}: ${c.name} (${c.credits} credits)`);
    });
    console.log('');

    // ========================================
    // STEP 3: Clear existing enrollments & exams
    // ========================================
    console.log('▶ Step 3: Clear existing data');
    
    // Delete old enrollments for test student
    const deletedEnrollments = await Enrollment.destroy({
      where: { student_id: TEST_STUDENT_ID }
    });
    console.log(`✓ Deleted ${deletedEnrollments} old enrollments`);

    // Delete old exams for these courses
    const courseIds = courses.map(c => c.id);
    const deletedExams = await Exam.destroy({
      where: { course_id: courseIds }
    });
    console.log(`✓ Deleted ${deletedExams} old exams`);
    console.log('');

    // ========================================
    // STEP 4: Create enrollments
    // ========================================
    console.log('▶ Step 4: Create enrollments');
    
    const enrollmentsData = courses.map(course => ({
      student_id: TEST_STUDENT_ID,
      course_id: course.id,
      semester: CURRENT_SEMESTER,
      academic_year: CURRENT_YEAR,
      enrollment_date: new Date(),
      status: 'active'
    }));

    const createdEnrollments = await Enrollment.bulkCreate(enrollmentsData);
    console.log(`✓ Created ${createdEnrollments.length} enrollments`);
    console.log('');

    // ========================================
    // STEP 5: Create exam schedules
    // ========================================
    console.log('▶ Step 5: Create exam schedules');
    
    const examsData = [
      // ✅ TODAY - Exam happening today
      {
        course_id: courses[0].id,
        exam_type: 'midterm',
        exam_date: formatDate(TODAY),
        exam_time: '08:00:00',
        duration: 90,
        room: 'A101',
        building: 'Tòa A',
        status: 'scheduled',
        semester: CURRENT_SEMESTER,
        academic_year: CURRENT_YEAR,
        notes: 'Exam happening TODAY - Test student should see this in "Today" section'
      },
      
      // ✅ URGENT - Tomorrow (≤7 days)
      {
        course_id: courses[1].id,
        exam_type: 'quiz',
        exam_date: formatDate(addDays(TODAY, 1)),
        exam_time: '10:00:00',
        duration: 45,
        room: 'B202',
        building: 'Tòa B',
        status: 'scheduled',
        semester: CURRENT_SEMESTER,
        academic_year: CURRENT_YEAR,
        notes: 'URGENT - Tomorrow exam (daysUntil=1, isUrgent=true)'
      },

      // ✅ URGENT - In 3 days (≤7 days)
      {
        course_id: courses[2].id,
        exam_type: 'practical',
        exam_date: formatDate(addDays(TODAY, 3)),
        exam_time: '14:00:00',
        duration: 120,
        room: 'LAB301',
        building: 'Tòa C',
        status: 'scheduled',
        semester: CURRENT_SEMESTER,
        academic_year: CURRENT_YEAR,
        notes: 'URGENT - 3 days away (isUrgent=true)'
      },

      // ✅ CONFLICT - Same day as exam in 10 days
      {
        course_id: courses[3].id,
        exam_type: 'midterm',
        exam_date: formatDate(addDays(TODAY, 10)),
        exam_time: '08:00:00',
        duration: 90,
        room: 'D401',
        building: 'Tòa D',
        status: 'scheduled',
        semester: CURRENT_SEMESTER,
        academic_year: CURRENT_YEAR,
        notes: 'CONFLICT - Same day as next exam (10 days away)'
      },

      // ✅ CONFLICT - Same day as above (conflict detection test)
      {
        course_id: courses[4].id,
        exam_type: 'final',
        exam_date: formatDate(addDays(TODAY, 10)),
        exam_time: '13:00:00',
        duration: 120,
        room: 'E501',
        building: 'Tòa E',
        status: 'scheduled',
        semester: CURRENT_SEMESTER,
        academic_year: CURRENT_YEAR,
        notes: 'CONFLICT - Same day as previous exam (should trigger conflict warning)'
      },

      // ✅ UPCOMING - In 15 days
      {
        course_id: courses[5].id,
        exam_type: 'final',
        exam_date: formatDate(addDays(TODAY, 15)),
        exam_time: '08:00:00',
        duration: 120,
        room: 'F601',
        building: 'Tòa F',
        status: 'scheduled',
        semester: CURRENT_SEMESTER,
        academic_year: CURRENT_YEAR,
        notes: 'UPCOMING - 15 days away (within 30-day window)'
      },

      // ✅ UPCOMING - In 25 days
      {
        course_id: courses[6].id,
        exam_type: 'final',
        exam_date: formatDate(addDays(TODAY, 25)),
        exam_time: '10:00:00',
        duration: 120,
        room: 'G701',
        building: 'Tòa G',
        status: 'scheduled',
        semester: CURRENT_SEMESTER,
        academic_year: CURRENT_YEAR,
        notes: 'UPCOMING - 25 days away (near end of 30-day window)'
      },

      // ✅ PAST - Completed exam (last week)
      {
        course_id: courses[7].id,
        exam_type: 'midterm',
        exam_date: formatDate(addDays(TODAY, -7)),
        exam_time: '08:00:00',
        duration: 90,
        room: 'H801',
        building: 'Tòa H',
        status: 'completed',
        semester: CURRENT_SEMESTER,
        academic_year: CURRENT_YEAR,
        notes: 'PAST - Completed 7 days ago (should appear in "Past" section)'
      },

      // ✅ SEMESTER 2 - Different semester (for filtering tests)
      {
        course_id: courses[0].id,
        exam_type: 'final',
        exam_date: formatDate(addDays(TODAY, 90)),
        exam_time: '08:00:00',
        duration: 120,
        room: 'A101',
        building: 'Tòa A',
        status: 'scheduled',
        semester: 'HK2',
        academic_year: CURRENT_YEAR,
        notes: 'SEMESTER 2 - For semester filtering test (HK2)'
      },

      // ✅ NEXT YEAR - Different academic year
      {
        course_id: courses[1].id,
        exam_type: 'final',
        exam_date: formatDate(addDays(TODAY, 365)),
        exam_time: '10:00:00',
        duration: 120,
        room: 'B202',
        building: 'Tòa B',
        status: 'scheduled',
        semester: 'HK1',
        academic_year: CURRENT_YEAR + 1,
        notes: 'NEXT YEAR - For academic year filtering test'
      }
    ];

    const createdExams = await Exam.bulkCreate(examsData);
    console.log(`✓ Created ${createdExams.length} exam schedules\n`);

    // ========================================
    // STEP 6: Summary
    // ========================================
    console.log('========================================');
    console.log('✅ EXAM DATA SEEDED SUCCESSFULLY!');
    console.log('========================================\n');

    console.log('📊 Summary:');
    console.log(`   Student ID: ${TEST_STUDENT_ID}`);
    console.log(`   Enrollments: ${createdEnrollments.length}`);
    console.log(`   Exam schedules: ${createdExams.length}\n`);

    console.log('📅 Exam Timeline:');
    console.log(`   Today (${formatDate(TODAY)}): 1 exam`);
    console.log(`   Tomorrow: 1 exam (URGENT)`);
    console.log(`   In 3 days: 1 exam (URGENT)`);
    console.log(`   In 10 days: 2 exams (CONFLICT - same day!)`);
    console.log(`   In 15 days: 1 exam`);
    console.log(`   In 25 days: 1 exam`);
    console.log(`   Last week: 1 exam (completed)`);
    console.log(`   Semester 2: 1 exam`);
    console.log(`   Next year: 1 exam\n`);

    console.log('🧪 Test Scenarios Covered:');
    console.log('   ✅ Today\'s exams');
    console.log('   ✅ Urgent exams (≤7 days)');
    console.log('   ✅ Upcoming exams (30-day window)');
    console.log('   ✅ Exam conflicts (same day)');
    console.log('   ✅ Past/completed exams');
    console.log('   ✅ Different exam types (midterm, final, practical, quiz)');
    console.log('   ✅ Semester filtering (HK1, HK2)');
    console.log('   ✅ Academic year filtering\n');

    console.log('🚀 Next Steps:');
    console.log('   1. Run: node test-exam.js');
    console.log('   2. Check results with actual data');
    console.log('   3. Verify conflict detection works');
    console.log('   4. Test calendar grouping by month\n');

  } catch (error) {
    console.error('❌ ERROR:', error.message);
    console.error(error);
    process.exit(1);
  } finally {
    await sequelize.close();
    console.log('✅ Database connection closed');
  }
}

// Run seeder
seedExamData();
