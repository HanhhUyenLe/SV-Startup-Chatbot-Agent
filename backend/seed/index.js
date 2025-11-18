/**
 * Main Seed Runner
 * Chạy tất cả seed files để populate database với dữ liệu mẫu
 * 
 * Sử dụng:
 *   node backend/seed/index.js                    - Chạy tất cả seeds
 *   node backend/seed/index.js --only=leaders     - Chỉ chạy seed leaders
 *   node backend/seed/index.js --skip=admission   - Chạy tất cả trừ admission
 */

require('dotenv').config();
const readline = require('readline');

// Import các seed functions
const seedUniversityInfo = require('./seedUniversityInfo');
const seedLeaders = require('./seedLeaders');
const seedFacilities = require('./seedFacilities');
const seedPartners = require('./seedPartners');
const seedTestimonials = require('./seedTestimonials');
const seedAdmission = require('./seedAdmission');
const seedResources = require('./seedResources');
const seedFeatures = require('./seedFeatures');

// Danh sách các seeds có sẵn
const AVAILABLE_SEEDS = {
  universityInfo: {
    name: 'University Info',
    func: seedUniversityInfo,
    description: '14 thông tin cơ bản về trường'
  },
  leaders: {
    name: 'Leaders',
    func: seedLeaders,
    description: '3 lãnh đạo trường'
  },
  facilities: {
    name: 'Facilities',
    func: seedFacilities,
    description: '6 cơ sở vật chất'
  },
  partners: {
    name: 'Partners',
    func: seedPartners,
    description: '12 đối tác doanh nghiệp'
  },
  testimonials: {
    name: 'Testimonials',
    func: seedTestimonials,
    description: '6 lời chứng thực sinh viên'
  },
  admission: {
    name: 'Admission',
    func: seedAdmission,
    description: '4 phương thức + 6 lịch + 32 điểm chuẩn'
  },
  resources: {
    name: 'Resources',
    func: seedResources,
    description: '23 tài nguyên học tập'
  },
  features: {
    name: 'Platform Features',
    func: seedFeatures,
    description: '12 tính năng nền tảng'
  }
};

// Hàm hỏi người dùng có muốn tiếp tục không
function askToContinue() {
  return new Promise((resolve) => {
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout
    });

    rl.question('⚠️  Seed sẽ ghi đè dữ liệu hiện có. Bạn có chắc chắn muốn tiếp tục? (y/n): ', (answer) => {
      rl.close();
      resolve(answer.toLowerCase() === 'y' || answer.toLowerCase() === 'yes');
    });
  });
}

// Hàm chạy seed với error handling
async function runSeed(seedKey, seedConfig) {
  console.log(`\n${'='.repeat(70)}`);
  console.log(`🌱 Đang chạy: ${seedConfig.name}`);
  console.log(`📝 Mô tả: ${seedConfig.description}`);
  console.log(`${'='.repeat(70)}`);
  
  try {
    await seedConfig.func();
    return { success: true, name: seedConfig.name };
  } catch (error) {
    console.error(`\n❌ Lỗi khi chạy ${seedConfig.name}:`, error.message);
    return { success: false, name: seedConfig.name, error: error.message };
  }
}

// Main function
async function main() {
  console.log('\n' + '='.repeat(70));
  console.log('🌱 PHASE 5 SEED DATA RUNNER - NTT Student Support Platform');
  console.log('='.repeat(70));
  
  // Parse command line arguments
  const args = process.argv.slice(2);
  const onlyArg = args.find(arg => arg.startsWith('--only='));
  const skipArg = args.find(arg => arg.startsWith('--skip='));
  const forceArg = args.includes('--force');
  
  let seedsToRun = Object.keys(AVAILABLE_SEEDS);
  
  if (onlyArg) {
    const only = onlyArg.split('=')[1].split(',');
    seedsToRun = seedsToRun.filter(key => only.includes(key));
    console.log(`\n🎯 Chỉ chạy seeds: ${only.join(', ')}`);
  }
  
  if (skipArg) {
    const skip = skipArg.split('=')[1].split(',');
    seedsToRun = seedsToRun.filter(key => !skip.includes(key));
    console.log(`\n⏭️  Bỏ qua seeds: ${skip.join(', ')}`);
  }
  
  // Hiển thị danh sách seeds sẽ chạy
  console.log('\n📋 Danh sách Seeds sẽ chạy:');
  seedsToRun.forEach((key, index) => {
    const seed = AVAILABLE_SEEDS[key];
    console.log(`  ${index + 1}. ${seed.name} - ${seed.description}`);
  });
  
  console.log(`\n📊 Tổng số: ${seedsToRun.length} seed files\n`);
  
  // Hỏi xác nhận (trừ khi dùng --force)
  if (!forceArg) {
    const shouldContinue = await askToContinue();
    if (!shouldContinue) {
      console.log('❌ Hủy bỏ seed process.\n');
      process.exit(0);
    }
  }
  
  // Bắt đầu chạy seeds
  console.log('\n🚀 Bắt đầu seed process...\n');
  const startTime = Date.now();
  
  const results = [];
  
  for (const seedKey of seedsToRun) {
    const result = await runSeed(seedKey, AVAILABLE_SEEDS[seedKey]);
    results.push(result);
  }
  
  // Tổng kết
  const endTime = Date.now();
  const duration = ((endTime - startTime) / 1000).toFixed(2);
  
  console.log('\n' + '='.repeat(70));
  console.log('📊 TỔNG KẾT SEED PROCESS');
  console.log('='.repeat(70));
  
  const successCount = results.filter(r => r.success).length;
  const failCount = results.filter(r => !r.success).length;
  
  console.log(`\n✅ Thành công: ${successCount}/${results.length} seeds`);
  if (failCount > 0) {
    console.log(`❌ Thất bại: ${failCount}/${results.length} seeds`);
    console.log('\nDanh sách seeds thất bại:');
    results.filter(r => !r.success).forEach(r => {
      console.log(`  - ${r.name}: ${r.error}`);
    });
  }
  
  console.log(`\n⏱️  Thời gian: ${duration}s`);
  console.log('\n' + '='.repeat(70));
  
  if (successCount === results.length) {
    console.log('🎉 HOÀN THÀNH! Tất cả seeds đã được chạy thành công.');
    console.log('\n💡 Bước tiếp theo:');
    console.log('   1. Kiểm tra database: SELECT * FROM university_info, leaders, etc.');
    console.log('   2. Tạo backend controllers cho các endpoints');
    console.log('   3. Test APIs với Postman');
    console.log('   4. Tích hợp vào frontend\n');
    process.exit(0);
  } else {
    console.log('⚠️  Một số seeds thất bại. Vui lòng kiểm tra lại.\n');
    process.exit(1);
  }
}

// Chạy main function
main().catch(error => {
  console.error('\n❌ Lỗi nghiêm trọng:', error);
  process.exit(1);
});

// Export để có thể import
module.exports = {
  seedUniversityInfo,
  seedLeaders,
  seedFacilities,
  seedPartners,
  seedTestimonials,
  seedAdmission,
  seedResources,
  seedFeatures
};
