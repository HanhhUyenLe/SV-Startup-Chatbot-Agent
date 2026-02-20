const mysql = require('mysql2/promise');

async function removeDuplicateNames() {
  try {
    const conn = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: '',
      database: 'ntt_student_support'
    });

    const [courses] = await conn.execute(`
      SELECT id, code, name, credits 
      FROM courses 
      ORDER BY name, id
    `);

    const grouped = {};
    courses.forEach(c => {
      if (!grouped[c.name]) {
        grouped[c.name] = [];
      }
      grouped[c.name].push(c);
    });

    console.log('\n=== XÓA CÁC MÔN HỌC TRÙNG TÊN ===\n');

    let keptCount = 0;
    let deletedCount = 0;

    for (const [name, items] of Object.entries(grouped)) {
      if (items.length > 1) {
        const keep = items[0]; // Giữ môn đầu tiên
        const toDelete = items.slice(1);

        console.log(`📚 "${name}":`);
        console.log(`   ✅ Giữ lại: ${keep.code} (ID: ${keep.id}) - ${keep.credits} TC`);
        
        for (const course of toDelete) {
          console.log(`   ❌ Xóa: ${course.code} (ID: ${course.id}) - ${course.credits} TC`);
          
          // Xóa enrollments liên quan
          await conn.execute('DELETE FROM enrollments WHERE course_id = ?', [course.id]);
          
          // Xóa schedules liên quan
          await conn.execute('DELETE FROM schedules WHERE course_id = ?', [course.id]);
          
          // Xóa course
          await conn.execute('DELETE FROM courses WHERE id = ?', [course.id]);
          
          deletedCount++;
        }
        console.log('');
        keptCount++;
      } else {
        keptCount++;
      }
    }

    console.log(`📊 Kết quả:`);
    console.log(`   - Số môn học còn lại: ${keptCount}`);
    console.log(`   - Số môn đã xóa: ${deletedCount}`);

    // Kiểm tra lại
    const [remaining] = await conn.execute(`
      SELECT id, code, name, credits 
      FROM courses 
      ORDER BY code
    `);

    console.log(`\n=== DANH SÁCH MÔN HỌC SAU KHI XÓA (${remaining.length} môn) ===\n`);
    remaining.forEach(c => {
      console.log(`✅ ${c.code} - ${c.name} (${c.credits} TC)`);
    });

    await conn.end();
    console.log('\n✅ Hoàn tất!\n');
  } catch (err) {
    console.error('❌ Lỗi:', err.message);
    process.exit(1);
  }
}

removeDuplicateNames();
