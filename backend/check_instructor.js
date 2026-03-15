const {sequelize} = require('./src/config/database');

(async () => {
  try {
    await sequelize.authenticate();
    
    console.log('\n=== CHECKING INSTRUCTOR FOR IT101 ===\n');
    
    // Check schedules table
    console.log('1. Schedules table (old system):');
    const [schedules] = await sequelize.query(`
      SELECT 
        s.id as schedule_id,
        c.code as course_code,
        c.name as course_name,
        s.instructor_id,
        i.id as instructor_record_id,
        u.full_name as instructor_name,
        s.semester,
        s.academic_year
      FROM schedules s
      JOIN courses c ON s.course_id = c.id
      LEFT JOIN instructors i ON s.instructor_id = i.id
      LEFT JOIN users u ON i.user_id = u.id
      WHERE c.code = 'IT101'
      LIMIT 5;
    `);
    schedules.forEach(s => {
      console.log(`  Schedule ${s.schedule_id}: ${s.course_code} - Instructor ID: ${s.instructor_id} - Name: ${s.instructor_name || 'NULL'}`);
    });
    
    // Check attendance_records
    console.log('\n2. Attendance records with schedule_id:');
    const [records] = await sequelize.query(`
      SELECT 
        ar.id,
        ar.student_id,
        ar.course_id,
        ar.schedule_id,
        ar.attendance_date,
        ar.status,
        c.code as course_code,
        s.instructor_id,
        u.full_name as instructor_name
      FROM attendance_records ar
      JOIN courses c ON ar.course_id = c.id
      LEFT JOIN schedules s ON ar.schedule_id = s.id
      LEFT JOIN instructors i ON s.instructor_id = i.id
      LEFT JOIN users u ON i.user_id = u.id
      WHERE c.code = 'IT101' AND ar.student_id = 1
      LIMIT 10;
    `);
    console.log(`  Found ${records.length} attendance records for student_id=1`);
    records.forEach(r => {
      console.log(`  Record ${r.id}: schedule_id=${r.schedule_id} - Instructor: ${r.instructor_name || 'NULL'} - Date: ${r.attendance_date} - Status: ${r.status}`);
    });
    
    // Check all instructors
    console.log('\n3. All instructors in system:');
    const [instructors] = await sequelize.query(`
      SELECT i.id, i.user_id, u.full_name, u.email
      FROM instructors i
      JOIN users u ON i.user_id = u.id;
    `);
    instructors.forEach(i => {
      console.log(`  Instructor ${i.id}: ${i.full_name} (${i.email})`);
    });
    
    process.exit(0);
  } catch(err) {
    console.error('Error:', err.message);
    process.exit(1);
  }
})();
