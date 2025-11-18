/**
 * Quick Guide: Create Schedule via Admin UI
 * 
 * Step-by-step instructions
 */

console.log('📋 HƯỚNG DẪN TẠO LỊCH HỌC QUA ADMIN UI\n');
console.log('=' .repeat(60));

console.log('\n🎯 BƯỚC 1: Đảm bảo Backend đang chạy');
console.log('   Terminal 1:');
console.log('   cd E:\\DATT\\chatbot_ui\\backend\\src');
console.log('   node server.js');
console.log('   ');
console.log('   Chờ thấy: ✅ Database connected successfully');
console.log('            🚀 Server running on port 3000');

console.log('\n🎯 BƯỚC 2: Đảm bảo Frontend đang chạy');
console.log('   Terminal 2:');
console.log('   cd E:\\DATT\\chatbot_ui\\frontend');
console.log('   ng serve');
console.log('   ');
console.log('   Chờ thấy: ✔ Compiled successfully');

console.log('\n🎯 BƯỚC 3: Login Admin');
console.log('   1. Mở browser: http://localhost:4200/auth/login');
console.log('   2. Nhập:');
console.log('      Email: admin1@ntt.edu.vn');
console.log('      Password: admin123');
console.log('   3. Click "Đăng nhập"');

console.log('\n🎯 BƯỚC 4: Vào trang Quản lý Lịch Học');
console.log('   1. Click menu bên trái: "Quản lý lịch học" (icon schedule)');
console.log('   2. Hoặc truy cập: http://localhost:4200/admin/schedules');
console.log('   ');
console.log('   Kết quả: Thấy trang Schedule Management');
console.log('           - Nếu empty: "Chưa có lịch học nào" ← Bình thường!');
console.log('           - Loading spinner biến mất ← Good!');

console.log('\n🎯 BƯỚC 5: Tạo Lịch Học Đầu Tiên');
console.log('   1. Click button "Tạo Lịch Học" (góc phải trên, màu xanh)');
console.log('   2. Dialog mở ra');
console.log('   3. Điền thông tin:');
console.log('   ');
console.log('   ┌─────────────────────────────────────────┐');
console.log('   │ Course ID: 1                            │ ← QUAN TRỌNG: Phải tồn tại trong DB');
console.log('   │ Instructor ID: (để trống)               │ ← Optional');
console.log('   │ Phòng học: A101                         │');
console.log('   │ Thứ: Thứ 2                              │ ← Dropdown');
console.log('   │ Giờ bắt đầu: 08:00:00                   │ ← Time picker có giây');
console.log('   │ Giờ kết thúc: 10:00:00                  │');
console.log('   │ Học kỳ: 1                               │ ← Optional (1, 2, hoặc 3)');
console.log('   │ Năm học: 2024                           │ ← Optional');
console.log('   │ Trạng thái: Đang hoạt động              │ ← Dropdown');
console.log('   └─────────────────────────────────────────┘');
console.log('   ');
console.log('   4. Click button "Tạo" (màu xanh)');

console.log('\n✅ BƯỚC 6: Xác nhận thành công');
console.log('   Nếu thành công:');
console.log('   ✅ Dialog đóng');
console.log('   ✅ Snackbar hiện: "Tạo lịch học thành công!"');
console.log('   ✅ Table reload và hiển thị lịch mới');
console.log('   ✅ Thấy 1 row với thông tin vừa nhập');

console.log('\n❌ NẾU GẶP LỖI:');
console.log('   ');
console.log('   Lỗi 1: "Không tìm thấy môn học"');
console.log('   → Course ID không tồn tại');
console.log('   → Solution: Kiểm tra courses table:');
console.log('      SELECT id, code, name FROM courses LIMIT 5;');
console.log('      Dùng ID có sẵn (ví dụ: 1, 2, 3...)');
console.log('   ');
console.log('   Lỗi 2: "Semester must be 1, 2, or 3"');
console.log('   → Nhập sai học kỳ');
console.log('   → Solution: Nhập 1, 2, hoặc 3 (hoặc để trống)');
console.log('   ');
console.log('   Lỗi 3: "Invalid format HH:MM:SS"');
console.log('   → Time format sai');
console.log('   → Solution: Dùng time picker, đảm bảo có :00 ở cuối');
console.log('   ');
console.log('   Lỗi 4: Dialog không mở');
console.log('   → Frontend chưa compile xong');
console.log('   → Solution: Check browser console (F12), restart ng serve');

console.log('\n🧪 BƯỚC 7: Test thêm tính năng');
console.log('   1. Tạo thêm 2-3 lịch nữa (khác phòng, khác thứ)');
console.log('   2. Test Edit: Click icon bút chì → sửa thông tin → Cập nhật');
console.log('   3. Test Delete: Click icon thùng rác → OK');
console.log('   4. Test Filter: Nhập tên phòng "A101" → Tìm kiếm');
console.log('   5. Test Pagination: Nếu > 20 lịch → thử đổi trang');

console.log('\n💾 BƯỚC 8: Verify Data đã lưu vào Database');
console.log('   Mở MySQL Workbench:');
console.log('   SELECT * FROM schedules ORDER BY created_at DESC LIMIT 5;');
console.log('   ');
console.log('   Sẽ thấy data vừa tạo qua UI!');

console.log('\n🎉 BƯỚC 9: Verify Student cũng thấy data');
console.log('   1. Logout admin');
console.log('   2. Login student (student1@ntt.edu.vn / student123)');
console.log('   3. Vào trang Schedule');
console.log('   4. Nếu student đã enroll course đó → Thấy lịch học!');
console.log('   ');
console.log('   ✅ PROOF: Admin và Student dùng CHUNG database!');

console.log('\n' + '=' .repeat(60));
console.log('📚 Tài liệu tham khảo:');
console.log('   - TASK6_QUICK_TEST_GUIDE.md');
console.log('   - SCHEDULE_SEMESTER_FIX.md');
console.log('   - SCHEDULE_ARCHITECTURE_EXPLAINED.md');
console.log('=' .repeat(60));

console.log('\n🚀 Bắt đầu thôi! Good luck!\n');
