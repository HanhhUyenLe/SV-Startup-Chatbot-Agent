require('dotenv').config();
const mysql = require('mysql2/promise');

async function check() {
  const c = await mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
  });
  
  const [sunday] = await c.query(`
    SELECT cs.id, cs.day_of_week, cs.start_time, cs.end_time, c.name 
    FROM course_schedules cs 
    JOIN courses c ON cs.course_id = c.id 
    WHERE cs.student_id = 12 AND cs.day_of_week = 'sunday'
  `);
  
  console.log('Sunday schedules for student 12:');
  console.table(sunday);
  
  const [monday] = await c.query(`
    SELECT cs.id, cs.day_of_week, cs.start_time, cs.end_time, c.name 
    FROM course_schedules cs 
    JOIN courses c ON cs.course_id = c.id 
    WHERE cs.student_id = 12 AND cs.day_of_week = 'monday'
  `);
  
  console.log('\nMonday schedules for student 12:');
  console.table(monday);
  
  await c.end();
}

check();
