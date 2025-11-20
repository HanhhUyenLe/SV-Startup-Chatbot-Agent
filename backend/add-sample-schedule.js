/**
 * Add sample course schedule for student1 for testing
 */

require('dotenv').config();
const { Sequelize } = require('sequelize');

const sequelize = new Sequelize(
  process.env.DB_NAME || 'ntt_student_support',
  process.env.DB_USER || 'root',
  process.env.DB_PASSWORD || '',
  {
    host: process.env.DB_HOST || 'localhost',
    dialect: 'mysql',
    logging: false
  }
);

const addSampleSchedule = async () => {
  try {
    await sequelize.authenticate();

    // Get student1
    const [students] = await sequelize.query(`
      SELECT s.id, s.user_id, u.email
      FROM students s
      JOIN users u ON s.user_id = u.id
      WHERE u.email = 'student1@ntt.edu.vn'
    `);

    if (students.length === 0) {
      console.log('❌ Student1 not found');
      process.exit(1);
    }

    const studentId = students[0].id;
    console.log(`✅ Found student1 - ID: ${studentId}\n`);

    // Get some courses
    const [courses] = await sequelize.query(`
      SELECT id, code, name
      FROM courses
      WHERE status = 'active'
      LIMIT 3
    `);

    console.log('📚 Available courses:');
    courses.forEach(c => console.log(`  - ${c.code}: ${c.name}`));

    // Check existing schedules
    const [existing] = await sequelize.query(`
      SELECT COUNT(*) as count
      FROM course_schedules
      WHERE student_id = ${studentId}
    `);

    if (existing[0].count > 0) {
      console.log(`\n✅ Student already has ${existing[0].count} course schedules`);
      
      const [schedules] = await sequelize.query(`
        SELECT cs.id, c.code, c.name, cs.day_of_week, cs.start_time
        FROM course_schedules cs
        JOIN courses c ON cs.course_id = c.id
        WHERE cs.student_id = ${studentId}
      `);
      
      console.log('\n📅 Current schedules:');
      schedules.forEach(s => {
        console.log(`  - ${s.code}: ${s.name} (${s.day_of_week}, ${s.start_time})`);
      });
      
      process.exit(0);
    }

    // Insert sample schedules
    console.log('\n➕ Adding sample schedules...');
    
    for (let i = 0; i < Math.min(3, courses.length); i++) {
      const course = courses[i];
      const dayOfWeek = (i % 5) + 1; // Monday to Friday
      const startHour = 8 + (i * 2);
      
      await sequelize.query(`
        INSERT INTO course_schedules (
          student_id, course_id, day_of_week, start_time, end_time,
          room, building, status, created_at, updated_at
        ) VALUES (
          ${studentId}, ${course.id}, ${dayOfWeek}, 
          '${startHour.toString().padStart(2, '0')}:00', '${(startHour + 2).toString().padStart(2, '0')}:00',
          'P.${101 + i}', 'Tòa A', 'active', NOW(), NOW()
        )
      `);
      
      console.log(`  ✅ Added: ${course.code} - Day ${dayOfWeek}, ${startHour}:00-${startHour + 2}:00`);
    }

    console.log('\n🎉 Sample schedules added successfully!');

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await sequelize.close();
    process.exit(0);
  }
};

addSampleSchedule();
