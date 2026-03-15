const { sequelize } = require('./src/config/database');

(async () => {
  try {
    await sequelize.authenticate();
    console.log('✅ Connected to database\n');

    // Delete all existing schedules
    await sequelize.query('DELETE FROM schedules');
    console.log('🗑️  Deleted all existing schedules\n');

    // Define time slots (no overlaps)
    const timeSlots = [
      // Sáng - chủ yếu
      { start: '07:00:00', end: '09:00:00', period: 'morning' },
      { start: '09:30:00', end: '11:30:00', period: 'morning' },
      // Chiều - chủ yếu
      { start: '13:00:00', end: '15:00:00', period: 'afternoon' },
      { start: '15:30:00', end: '17:30:00', period: 'afternoon' }
    ];

    const daysOfWeek = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    const rooms = ['A101', 'A102', 'A103', 'A104', 'A105', 'B101', 'B102', 'B103', 'B104', 'B105', 
                   'C101', 'C102', 'C103', 'Lab1', 'Lab2', 'Lab3', 'Lab4', 'Lab5'];

    // Get courses for semester 1
    const [courses] = await sequelize.query(`
      SELECT DISTINCT c.id, c.code, c.credits 
      FROM courses c 
      JOIN enrollments e ON c.id = e.course_id 
      WHERE e.student_id = 1 AND e.semester = '1' AND e.status = 'enrolled'
    `);

    console.log(`📚 Found ${courses.length} courses for semester 1:`);
    courses.forEach(c => console.log(`   - ${c.code} (${c.credits} credits)`));
    console.log();

    let scheduleCount = 0;
    const schedules = [];
    
    // Track used time slots to avoid conflicts: "day-time" => course_id
    const usedSlots = new Map();

    // For each course, create sessions per week (based on credits)
    courses.forEach(course => {
      const sessionsPerWeek = course.credits; // 3 credits = 3 sessions/week
      let sessionsCreated = 0;
      let attempts = 0;
      const maxAttempts = 100;
      
      while (sessionsCreated < sessionsPerWeek && attempts < maxAttempts) {
        attempts++;
        
        // Pick a random day and time slot
        const day = daysOfWeek[Math.floor(Math.random() * daysOfWeek.length)];
        const timeSlot = timeSlots[Math.floor(Math.random() * timeSlots.length)];
        const slotKey = `${day}-${timeSlot.start}`;
        
        // Check if this slot is already used
        if (usedSlots.has(slotKey)) {
          continue; // Skip to next attempt
        }
        
        // Mark slot as used
        usedSlots.set(slotKey, course.id);
        
        // Pick a random room
        const room = rooms[Math.floor(Math.random() * rooms.length)];
        
        schedules.push({
          course_id: course.id,
          course_code: course.code,
          day_of_week: day,
          start_time: timeSlot.start,
          end_time: timeSlot.end,
          room: room,
          semester: '1',
          academic_year: '2024-2025',
          max_students: Math.floor(Math.random() * 20) + 30, // 30-50 students
          enrolled_count: Math.floor(Math.random() * 30) + 10, // 10-40 enrolled
          status: 'scheduled'
        });
        
        sessionsCreated++;
      }
      
      if (sessionsCreated < sessionsPerWeek) {
        console.log(`⚠️  Warning: Only created ${sessionsCreated}/${sessionsPerWeek} sessions for ${course.code}`);
      }
    });

    // Insert schedules
    for (const schedule of schedules) {
      await sequelize.query(`
        INSERT INTO schedules 
        (course_id, day_of_week, start_time, end_time, room, semester, academic_year, 
         max_students, enrolled_count, status, created_at, updated_at)
        VALUES 
        (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())
      `, {
        replacements: [
          schedule.course_id,
          schedule.day_of_week,
          schedule.start_time,
          schedule.end_time,
          schedule.room,
          schedule.semester,
          schedule.academic_year,
          schedule.max_students,
          schedule.enrolled_count,
          schedule.status
        ]
      });
      scheduleCount++;
    }

    console.log(`\n✅ Created ${scheduleCount} schedules with non-overlapping times\n`);

    // Display created schedules
    const [createdSchedules] = await sequelize.query(`
      SELECT s.id, c.code, s.day_of_week, s.start_time, s.end_time, s.room, s.status
      FROM schedules s
      JOIN courses c ON s.course_id = c.id
      WHERE s.semester = '1'
      ORDER BY 
        FIELD(s.day_of_week, 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'),
        s.start_time
    `);

    console.log('📅 Created schedules:\n');
    console.table(createdSchedules);

    // Show time slots used
    console.log('\n⏰ Time slots used (no overlaps):');
    timeSlots.forEach(slot => {
      console.log(`   ${slot.start.substring(0,5)} - ${slot.end.substring(0,5)} (${slot.period})`);
    });

    await sequelize.close();
    console.log('\n✅ Done!');
  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error(error.stack);
    process.exit(1);
  }
})();
