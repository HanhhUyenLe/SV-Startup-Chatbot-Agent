const { sequelize } = require('./src/config/database');

async function createSampleSchedules() {
  try {
    await sequelize.authenticate();
    
    console.log('=== CREATING SAMPLE SCHEDULES ===\n');
    
    // Danh sách thời gian học phổ biến
    const timeSlots = [
      { start: '07:00', end: '09:00' },
      { start: '09:15', end: '11:15' },
      { start: '13:00', end: '15:00' },
      { start: '15:15', end: '17:15' }
    ];
    
    const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'];
    const rooms = ['A101', 'A102', 'A103', 'B201', 'B202', 'Lab1', 'Lab2', 'Lab3'];
    
    // Lấy danh sách courses với enrollments
    const [courses] = await sequelize.query(`
      SELECT DISTINCT c.id, c.code, c.name
      FROM courses c
      INNER JOIN enrollments e ON c.id = e.course_id
      WHERE e.status IN ('enrolled', 'completed')
      ORDER BY c.code
    `);
    
    console.log(`Creating schedules for ${courses.length} courses...\n`);
    
    let scheduleCount = 0;
    
    for (let i = 0; i < courses.length; i++) {
      const course = courses[i];
      
      // Mỗi môn có 2-3 buổi học mỗi tuần
      const numSessions = Math.random() > 0.5 ? 2 : 3;
      
      for (let j = 0; j < numSessions; j++) {
        const dayIndex = (i * 2 + j) % days.length;
        const timeIndex = Math.floor((i + j) / 2) % timeSlots.length;
        const roomIndex = (i + j) % rooms.length;
        
        const day = days[dayIndex];
        const timeSlot = timeSlots[timeIndex];
        const room = rooms[roomIndex];
        
        await sequelize.query(`
          INSERT INTO schedules (
            course_id, 
            day_of_week, 
            start_time, 
            end_time, 
            room,
            status,
            created_at,
            updated_at
          ) VALUES (?, ?, ?, ?, ?, 'active', NOW(), NOW())
        `, {
          replacements: [
            course.id,
            day,
            timeSlot.start,
            timeSlot.end,
            room
          ]
        });
        
        scheduleCount++;
        console.log(`  ✅ ${course.code} - ${day} ${timeSlot.start}-${timeSlot.end} | Room ${room}`);
      }
    }
    
    console.log(`\n✅ Created ${scheduleCount} schedule entries!`);
    
    console.log('\n=== VERIFICATION ===\n');
    
    const [verification] = await sequelize.query(`
      SELECT 
        s.id,
        c.code,
        c.name,
        s.day_of_week,
        s.start_time,
        s.end_time,
        s.room
      FROM schedules s
      JOIN courses c ON s.course_id = c.id
      WHERE s.status = 'active'
      ORDER BY s.day_of_week, s.start_time
      LIMIT 20
    `);
    
    console.log(`Total active schedules: ${verification.length}`);
    verification.forEach(s => {
      console.log(`  ${s.code.padEnd(10)} | ${s.day_of_week.padEnd(10)} | ${s.start_time}-${s.end_time} | ${s.room}`);
    });
    
    await sequelize.close();
    console.log('\n✅ Done!');
    
  } catch (error) {
    console.error('Error:', error);
    await sequelize.close();
    process.exit(1);
  }
}

createSampleSchedules();
