const mysql = require('mysql2/promise');

async function checkDuplicates() {
  try {
    const conn = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: '',
      database: 'ntt_student_support'
    });

    console.log('\n=== Kiểm tra môn học trùng lặp ===\n');

    const [schedules] = await conn.execute(`
      SELECT 
        s.id, s.course_id, c.code, c.name, 
        s.day_of_week, s.start_time, s.end_time, 
        s.room, s.instructor_id
      FROM schedules s
      JOIN courses c ON s.course_id = c.id
      WHERE s.semester = 1 
        AND s.status != 'cancelled'
      ORDER BY c.code, s.day_of_week, s.start_time
    `);

    const grouped = {};
    schedules.forEach(s => {
      const key = `${s.code} - ${s.name}`;
      if (!grouped[key]) grouped[key] = [];
      grouped[key].push(s);
    });

    let totalSchedules = 0;
    let duplicateCount = 0;

    Object.entries(grouped).forEach(([course, items]) => {
      totalSchedules += items.length;
      console.log(`📚 ${course} (${items.length} lịch):`);
      items.forEach(item => {
        console.log(`   - ${item.day_of_week} ${item.start_time.substring(0,5)}-${item.end_time.substring(0,5)} | ${item.room} | GV_ID: ${item.instructor_id} (ID: ${item.id})`);
      });
      console.log('');
      
      if (items.length > 1) {
        duplicateCount += items.length - 1;
      }
    });

    console.log(`\n📊 Tổng kết:`);
    console.log(`   - Tổng số lịch: ${totalSchedules}`);
    console.log(`   - Số môn học: ${Object.keys(grouped).length}`);
    console.log(`   - Số lịch trùng: ${duplicateCount}`);

    // Tìm các lịch trùng day + time
    console.log('\n=== Kiểm tra lịch trùng thời gian ===\n');
    const timeConflicts = {};
    schedules.forEach(s => {
      const timeKey = `${s.day_of_week}-${s.start_time}-${s.end_time}`;
      if (!timeConflicts[timeKey]) timeConflicts[timeKey] = [];
      timeConflicts[timeKey].push(s);
    });

    Object.entries(timeConflicts).forEach(([timeSlot, items]) => {
      if (items.length > 1) {
        console.log(`⚠️ Trùng lặp: ${timeSlot}`);
        items.forEach(item => {
          console.log(`   - ${item.code}: ${item.name} | ${item.room} (ID: ${item.id})`);
        });
        console.log('');
      }
    });

    await conn.end();
  } catch (err) {
    console.error('❌ Lỗi:', err.message);
    process.exit(1);
  }
}

checkDuplicates();
