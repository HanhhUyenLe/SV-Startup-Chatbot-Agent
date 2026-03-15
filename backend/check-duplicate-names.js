const mysql = require('mysql2/promise');

async function checkDuplicateNames() {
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
      ORDER BY name, code
    `);

    const grouped = {};
    courses.forEach(c => {
      if (!grouped[c.name]) {
        grouped[c.name] = [];
      }
      grouped[c.name].push(c);
    });

    console.log('\n=== KIỂM TRA MÔN HỌC TRÙNG TÊN ===\n');

    let duplicateCount = 0;
    Object.entries(grouped).forEach(([name, items]) => {
      if (items.length > 1) {
        console.log(`⚠️ Tên trùng: "${name}" (${items.length} môn)`);
        items.forEach(c => {
          console.log(`   - ${c.code} (ID: ${c.id}) - ${c.credits} tín chỉ`);
        });
        console.log('');
        duplicateCount++;
      }
    });

    if (duplicateCount === 0) {
      console.log('✅ Không có môn học nào trùng tên!\n');
    } else {
      console.log(`📊 Tổng số tên môn bị trùng: ${duplicateCount}\n`);
    }

    await conn.end();
  } catch (err) {
    console.error('❌ Lỗi:', err.message);
    process.exit(1);
  }
}

checkDuplicateNames();
