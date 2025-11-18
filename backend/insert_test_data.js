/**
 * Insert Test Data for Schedules
 * This script uses Sequelize models to insert test data
 * Run: node backend/insert_test_data.js
 */

const path = require('path');
const { sequelize } = require('./src/config/database');
const Course = require('./src/models/course.model');
const Faculty = require('./src/models/faculty.model');
const Schedule = require('./src/models/schedule.model');
const logger = require('./src/config/logger');

async function insertTestData() {
  try {
    console.log('🔌 Connecting to database...');
    await sequelize.authenticate();
    console.log('✅ Database connected\n');

    // Check if faculty exists
    console.log('📚 Checking faculties...');
    let faculty = await Faculty.findByPk(1);
    
    if (!faculty) {
      console.log('Creating test faculty...');
      faculty = await Faculty.create({
        id: 1,
        name: 'Khoa Công nghệ Thông tin',
        code: 'CNTT',
        status: 'active'
      });
      console.log('✅ Faculty created: ID =', faculty.id);
    } else {
      console.log('✅ Faculty already exists: ID =', faculty.id);
    }

    // Insert test courses
    console.log('\n📖 Inserting test courses...');
    
    const testCourses = [
      { id: 1, code: 'CS101', name: 'Lập trình Web', credits: 3, faculty_id: 1, status: 'active' },
      { id: 2, code: 'CS102', name: 'Cơ sở dữ liệu', credits: 3, faculty_id: 1, status: 'active' },
      { id: 3, code: 'CS103', name: 'Cấu trúc dữ liệu', credits: 3, faculty_id: 1, status: 'active' },
      { id: 4, code: 'CS104', name: 'Lập trình hướng đối tượng', credits: 3, faculty_id: 1, status: 'active' },
      { id: 5, code: 'CS105', name: 'Mạng máy tính', credits: 3, faculty_id: 1, status: 'active' }
    ];

    for (const courseData of testCourses) {
      const existing = await Course.findByPk(courseData.id);
      if (!existing) {
        await Course.create(courseData);
        console.log(`✅ Created course: ${courseData.code} - ${courseData.name}`);
      } else {
        console.log(`⏭️  Course already exists: ${courseData.code}`);
      }
    }

    // Check existing schedules
    console.log('\n📅 Checking existing schedules...');
    const existingSchedules = await Schedule.count();
    console.log(`Found ${existingSchedules} existing schedules`);

    if (existingSchedules === 0) {
      console.log('\n📅 Inserting test schedules...');
      
      const testSchedules = [
        // Monday
        { course_id: 1, room: 'A101', day_of_week: 'monday', start_time: '08:00:00', end_time: '10:00:00', semester: 1, academic_year: 2024, status: 'active' },
        { course_id: 2, room: 'A102', day_of_week: 'monday', start_time: '10:15:00', end_time: '12:15:00', semester: 1, academic_year: 2024, status: 'active' },
        { course_id: 3, room: 'B201', day_of_week: 'monday', start_time: '14:00:00', end_time: '16:00:00', semester: 1, academic_year: 2024, status: 'active' },
        
        // Tuesday
        { course_id: 1, room: 'A101', day_of_week: 'tuesday', start_time: '08:00:00', end_time: '10:00:00', semester: 1, academic_year: 2024, status: 'active' },
        { course_id: 4, room: 'A203', day_of_week: 'tuesday', start_time: '13:00:00', end_time: '15:00:00', semester: 1, academic_year: 2024, status: 'active' },
        
        // Wednesday
        { course_id: 2, room: 'B101', day_of_week: 'wednesday', start_time: '08:00:00', end_time: '10:00:00', semester: 1, academic_year: 2024, status: 'active' },
        { course_id: 5, room: 'C301', day_of_week: 'wednesday', start_time: '14:00:00', end_time: '16:00:00', semester: 2, academic_year: 2024, status: 'active' },
        
        // Thursday
        { course_id: 3, room: 'A305', day_of_week: 'thursday', start_time: '08:00:00', end_time: '10:00:00', semester: 1, academic_year: 2024, status: 'active' },
        { course_id: 4, room: 'B205', day_of_week: 'thursday', start_time: '14:00:00', end_time: '16:00:00', semester: 2, academic_year: 2024, status: 'active' },
        
        // Friday
        { course_id: 5, room: 'C101', day_of_week: 'friday', start_time: '08:00:00', end_time: '10:00:00', semester: 2, academic_year: 2024, status: 'active' },
      ];

      for (const scheduleData of testSchedules) {
        await Schedule.create(scheduleData);
        const course = await Course.findByPk(scheduleData.course_id);
        console.log(`✅ Created schedule: ${course.name} - ${scheduleData.room} - ${scheduleData.day_of_week} ${scheduleData.start_time}`);
      }
    } else {
      console.log('⏭️  Schedules already exist, skipping insertion');
    }

    // Summary
    console.log('\n' + '='.repeat(60));
    console.log('📊 DATABASE SUMMARY:');
    console.log('='.repeat(60));
    
    const totalCourses = await Course.count();
    const totalSchedules = await Schedule.count();
    
    console.log(`Courses: ${totalCourses}`);
    console.log(`Schedules: ${totalSchedules}`);
    
    console.log('\n✅ Test data insertion complete!');
    console.log('\n💡 You can now:');
    console.log('   1. Login to Admin UI');
    console.log('   2. Go to /admin/schedules');
    console.log('   3. See existing schedules OR create new ones');
    console.log('   4. Use course_id from 1 to 5');
    
    console.log('\n📋 Sample schedule to create:');
    console.log('   Course ID: 1 (Lập trình Web)');
    console.log('   Room: D101');
    console.log('   Day: Thứ 6');
    console.log('   Time: 14:00:00 - 16:00:00');
    console.log('   Semester: 1');
    console.log('   Year: 2024');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error(error);
  } finally {
    await sequelize.close();
    console.log('\n🔌 Database connection closed');
  }
}

// Run the script
insertTestData();
