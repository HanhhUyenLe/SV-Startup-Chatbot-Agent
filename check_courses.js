/**
 * Quick check if courses exist in database
 * Run: node check_courses.js
 */

const mysql = require('mysql2/promise');

async function checkCourses() {
  let connection;
  
  try {
    // Create connection
    connection = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: '', // Enter your MySQL password here if needed
      database: 'ntt_student_support'
    });

    console.log('✅ Connected to database');

    // Check courses
    const [courses] = await connection.execute(
      'SELECT id, code, name, credits FROM courses LIMIT 10'
    );

    console.log('\n📚 Courses in database:');
    console.log('Total courses:', courses.length);
    
    if (courses.length > 0) {
      console.log('\nFirst 10 courses:');
      courses.forEach(c => {
        console.log(`  - ID: ${c.id}, Code: ${c.code}, Name: ${c.name}, Credits: ${c.credits}`);
      });
      
      console.log('\n✅ You can use these Course IDs to create schedules!');
      console.log(`Example: Use course_id = ${courses[0].id}`);
    } else {
      console.log('\n⚠️ No courses found!');
      console.log('You need to insert courses first:');
      console.log('\nINSERT INTO courses (code, name, credits, faculty_id, status)');
      console.log("VALUES ('CS101', 'Lập trình Web', 3, 1, 'active');");
    }

    // Check schedules
    const [schedules] = await connection.execute(
      'SELECT COUNT(*) as total FROM schedules'
    );

    console.log('\n📅 Schedules in database:');
    console.log('Total schedules:', schedules[0].total);

    if (schedules[0].total === 0) {
      console.log('\n💡 Database is empty - ready to create your first schedule via Admin UI!');
    }

  } catch (error) {
    console.error('❌ Error:', error.message);
    
    if (error.code === 'ER_ACCESS_DENIED_ERROR') {
      console.log('\n💡 Fix: Update MySQL password in this script');
    } else if (error.code === 'ER_BAD_DB_ERROR') {
      console.log('\n💡 Fix: Database ntt_student_support does not exist');
    }
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

checkCourses();
