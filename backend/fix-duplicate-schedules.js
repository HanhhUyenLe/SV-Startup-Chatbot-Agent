const mysql = require('mysql2/promise');

async function fixDuplicates() {
  try {
    const conn = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: '',
      database: 'ntt_student_support'
    });

    console.log('\n=== Gộp các lịch trùng lặp ===\n');

    // Lấy tất cả schedules hiện tại
    const [schedules] = await conn.execute(`
      SELECT 
        s.id, s.course_id, c.code, c.name, 
        s.day_of_week, s.start_time, s.end_time, 
        s.room, s.instructor_id
      FROM schedules s
      JOIN courses c ON s.course_id = c.id
      WHERE s.semester = 1 
        AND s.status != 'cancelled'
      ORDER BY c.code, s.id
    `);

    // Nhóm theo course_id
    const grouped = {};
    schedules.forEach(s => {
      if (!grouped[s.course_id]) {
        grouped[s.course_id] = [];
      }
      grouped[s.course_id].push(s);
    });

    // Với mỗi môn học, giữ lại 1 lịch và xóa các lịch còn lại
    let keptCount = 0;
    let deletedCount = 0;

    for (const [courseId, items] of Object.entries(grouped)) {
      if (items.length > 1) {
        const keep = items[0]; // Giữ lại lịch đầu tiên
        const toDelete = items.slice(1); // Xóa các lịch còn lại
        
        console.log(`📚 ${keep.code} - ${keep.name}:`);
        console.log(`   ✅ Giữ lại: ID ${keep.id} (${keep.day_of_week} ${keep.start_time.substring(0,5)}-${keep.end_time.substring(0,5)} | ${keep.room})`);
        
        for (const item of toDelete) {
          console.log(`   ❌ Xóa: ID ${item.id} (${item.day_of_week} ${item.start_time.substring(0,5)}-${item.end_time.substring(0,5)} | ${item.room})`);
          await conn.execute('DELETE FROM schedules WHERE id = ?', [item.id]);
          deletedCount++;
        }
        console.log('');
        keptCount++;
      } else {
        console.log(`📚 ${items[0].code} - ${items[0].name}: ✅ Không trùng (ID ${items[0].id})`);
        keptCount++;
      }
    }

    console.log(`\n📊 Kết quả:`);
    console.log(`   - Số môn học giữ lại: ${keptCount}`);
    console.log(`   - Số lịch bị xóa: ${deletedCount}`);
    console.log(`   - Tổng lịch còn lại: ${keptCount}`);

    // Kiểm tra lại
    const [remaining] = await conn.execute(`
      SELECT 
        s.id, c.code, c.name, 
        s.day_of_week, s.start_time, s.end_time, s.room
      FROM schedules s
      JOIN courses c ON s.course_id = c.id
      WHERE s.semester = 1 AND s.status != 'cancelled'
      ORDER BY c.code
    `);

    console.log('\n=== Danh sách lịch sau khi fix ===\n');
    remaining.forEach(s => {
      console.log(`✅ ${s.code} - ${s.name}`);
      console.log(`   ${s.day_of_week} ${s.start_time.substring(0,5)}-${s.end_time.substring(0,5)} | ${s.room} (ID: ${s.id})\n`);
    });

    await conn.end();
    console.log('✅ Hoàn tất!\n');
  } catch (err) {
    console.error('❌ Lỗi:', err.message);
    process.exit(1);
  }
}

fixDuplicates();
