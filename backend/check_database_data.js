/**
 * Check courses and schedules in database
 */

const { sequelize } = require('./src/config/database');
const Course = require('./src/models/course.model');
const Schedule = require('./src/models/schedule.model');

async function checkData() {
  try {
    await sequelize.authenticate();
    console.log('✅ Database connected\n');
    
    // Check courses
    const courses = await Course.findAll({
      attributes: ['id', 'code', 'name', 'credits'],
      limit: 10
    });
    
    console.log('📚 COURSES IN DATABASE:');
    console.log('Total courses:', courses.length);
    if (courses.length > 0) {
      console.table(courses.map(c => ({
        ID: c.id,
        Code: c.code,
        Name: c.name,
        Credits: c.credits
      })));
    } else {
      console.log('⚠️  NO COURSES FOUND!');
    }
    
    // Check schedules
    const schedules = await Schedule.findAll({
      attributes: ['id', 'course_id', 'room', 'day_of_week', 'semester'],
      limit: 10
    });
    
    console.log('\n📅 SCHEDULES IN DATABASE:');
    console.log('Total schedules:', schedules.length);
    if (schedules.length > 0) {
      console.table(schedules.map(s => ({
        ID: s.id,
        CourseID: s.course_id,
        Room: s.room,
        Day: s.day_of_week,
        Semester: s.semester
      })));
    }
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

checkData();
