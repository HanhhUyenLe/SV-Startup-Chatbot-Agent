-- ===================================================================
-- SCRIPT TẠO THỜI KHÓA BIỂU CHO CÁC NGÀNH
-- Tạo schedules mẫu cho các courses trong database
-- ===================================================================

USE ntt_student_support;

-- Bước 1: Kiểm tra số lượng courses và schedules hiện tại
SELECT 
    'Courses hiện có' as info,
    COUNT(*) as total 
FROM courses WHERE status = 'active';

SELECT 
    'Schedules hiện có' as info,
    COUNT(*) as total 
FROM schedules;

-- Bước 2: Xóa schedules cũ (TÙY CHỌN - CHỈ CHẠY NẾU MUỐN BẮT ĐẦU LẠI)
-- UNCOMMENT dòng dưới nếu muốn xóa tất cả schedules cũ
-- DELETE FROM schedules;

-- Bước 3: Tạo schedules cho các courses
-- Mỗi course sẽ có 2-3 buổi học/tuần

-- ===================================================================
-- SCHEDULES CHO CÁC KHÓA HỌC HỌC KỲ 1
-- ===================================================================

-- IT101 - Lập trình căn bản (3 tín chỉ) - Thứ 2, Thứ 4
INSERT INTO schedules (course_id, instructor_id, room, day_of_week, start_time, end_time, semester, academic_year, max_students, enrolled_count, status, created_at, updated_at)
SELECT 
    id, NULL, 'A101', 'monday', '08:00:00', '10:00:00', 1, 2024, 40, 0, 'scheduled', NOW(), NOW()
FROM courses WHERE code = 'IT101' AND NOT EXISTS (
    SELECT 1 FROM schedules WHERE course_id = courses.id AND day_of_week = 'monday'
);

INSERT INTO schedules (course_id, instructor_id, room, day_of_week, start_time, end_time, semester, academic_year, max_students, enrolled_count, status, created_at, updated_at)
SELECT 
    id, NULL, 'A101', 'thursday', '08:00:00', '10:00:00', 1, 2024, 40, 0, 'scheduled', NOW(), NOW()
FROM courses WHERE code = 'IT101' AND NOT EXISTS (
    SELECT 1 FROM schedules WHERE course_id = courses.id AND day_of_week = 'thursday'
);

-- IT102 - Cấu trúc dữ liệu (3 tín chỉ) - Thứ 3, Thứ 5
INSERT INTO schedules (course_id, instructor_id, room, day_of_week, start_time, end_time, semester, academic_year, max_students, enrolled_count, status, created_at, updated_at)
SELECT 
    id, NULL, 'A102', 'tuesday', '10:00:00', '12:00:00', 2, 2024, 40, 0, 'scheduled', NOW(), NOW()
FROM courses WHERE code = 'IT102';

INSERT INTO schedules (course_id, instructor_id, room, day_of_week, start_time, end_time, semester, academic_year, max_students, enrolled_count, status, created_at, updated_at)
SELECT 
    id, NULL, 'A102', 'friday', '10:00:00', '12:00:00', 2, 2024, 40, 0, 'scheduled', NOW(), NOW()
FROM courses WHERE code = 'IT102';

-- IT201 - Lập trình hướng đối tượng (3 tín chỉ) - Thứ 2, Thứ 4
INSERT INTO schedules (course_id, instructor_id, room, day_of_week, start_time, end_time, semester, academic_year, max_students, enrolled_count, status, created_at, updated_at)
SELECT 
    id, NULL, 'B101', 'monday', '13:00:00', '15:00:00', 3, 2024, 40, 0, 'scheduled', NOW(), NOW()
FROM courses WHERE code = 'IT201';

INSERT INTO schedules (course_id, instructor_id, room, day_of_week, start_time, end_time, semester, academic_year, max_students, enrolled_count, status, created_at, updated_at)
SELECT 
    id, NULL, 'B101', 'thursday', '13:00:00', '15:00:00', 3, 2024, 40, 0, 'scheduled', NOW(), NOW()
FROM courses WHERE code = 'IT201';

-- IT202 - Cơ sở dữ liệu (3 tín chỉ) - Thứ 3, Thứ 5
INSERT INTO schedules (course_id, instructor_id, room, day_of_week, start_time, end_time, semester, academic_year, max_students, enrolled_count, status, created_at, updated_at)
SELECT 
    id, NULL, 'Lab1', 'tuesday', '14:00:00', '16:00:00', 3, 2024, 35, 0, 'scheduled', NOW(), NOW()
FROM courses WHERE code = 'IT202';

INSERT INTO schedules (course_id, instructor_id, room, day_of_week, start_time, end_time, semester, academic_year, max_students, enrolled_count, status, created_at, updated_at)
SELECT 
    id, NULL, 'Lab1', 'friday', '14:00:00', '16:00:00', 3, 2024, 35, 0, 'scheduled', NOW(), NOW()
FROM courses WHERE code = 'IT202';

-- IT301 - Lập trình Web (4 tín chỉ) - Thứ 2, Thứ 4, Thứ 6
INSERT INTO schedules (course_id, instructor_id, room, day_of_week, start_time, end_time, semester, academic_year, max_students, enrolled_count, status, created_at, updated_at)
SELECT 
    id, NULL, 'Lab2', 'monday', '07:00:00', '11:00:00', 5, 2024, 35, 0, 'scheduled', NOW(), NOW()
FROM courses WHERE code = 'IT301';

INSERT INTO schedules (course_id, instructor_id, room, day_of_week, start_time, end_time, semester, academic_year, max_students, enrolled_count, status, created_at, updated_at)
SELECT 
    id, NULL, 'Lab2', 'thursday', '07:00:00', '09:00:00', 5, 2024, 35, 0, 'scheduled', NOW(), NOW()
FROM courses WHERE code = 'IT301';

-- IT302 - Lập trình di động (4 tín chỉ)
INSERT INTO schedules (course_id, instructor_id, room, day_of_week, start_time, end_time, semester, academic_year, max_students, enrolled_count, status, created_at, updated_at)
SELECT 
    id, NULL, 'Lab3', 'tuesday', '07:00:00', '11:00:00', 5, 2024, 30, 0, 'scheduled', NOW(), NOW()
FROM courses WHERE code = 'IT302';

INSERT INTO schedules (course_id, instructor_id, room, day_of_week, start_time, end_time, semester, academic_year, max_students, enrolled_count, status, created_at, updated_at)
SELECT 
    id, NULL, 'Lab3', 'friday', '07:00:00', '09:00:00', 5, 2024, 30, 0, 'scheduled', NOW(), NOW()
FROM courses WHERE code = 'IT302';

-- IT303 - Trí tuệ nhân tạo (3 tín chỉ)
INSERT INTO schedules (course_id, instructor_id, room, day_of_week, start_time, end_time, semester, academic_year, max_students, enrolled_count, status, created_at, updated_at)
SELECT 
    id, NULL, 'A203', 'wednesday', '13:00:00', '15:00:00', 6, 2024, 40, 0, 'scheduled', NOW(), NOW()
FROM courses WHERE code = 'IT303';

INSERT INTO schedules (course_id, instructor_id, room, day_of_week, start_time, end_time, semester, academic_year, max_students, enrolled_count, status, created_at, updated_at)
SELECT 
    id, NULL, 'A203', 'saturday', '08:00:00', '10:00:00', 6, 2024, 40, 0, 'scheduled', NOW(), NOW()
FROM courses WHERE code = 'IT303';

-- ===================================================================
-- BUSINESS COURSES - Quản trị kinh doanh
-- ===================================================================

-- BUS101 - Kinh tế vi mô
INSERT INTO schedules (course_id, instructor_id, room, day_of_week, start_time, end_time, semester, academic_year, max_students, enrolled_count, status, created_at, updated_at)
SELECT 
    id, NULL, 'C101', 'monday', '13:00:00', '15:00:00', 1, 2024, 50, 0, 'scheduled', NOW(), NOW()
FROM courses WHERE code = 'BUS101';

INSERT INTO schedules (course_id, instructor_id, room, day_of_week, start_time, end_time, semester, academic_year, max_students, enrolled_count, status, created_at, updated_at)
SELECT 
    id, NULL, 'C101', 'wednesday', '13:00:00', '15:00:00', 1, 2024, 50, 0, 'scheduled', NOW(), NOW()
FROM courses WHERE code = 'BUS101';

-- BUS102 - Quản trị học
INSERT INTO schedules (course_id, instructor_id, room, day_of_week, start_time, end_time, semester, academic_year, max_students, enrolled_count, status, created_at, updated_at)
SELECT 
    id, NULL, 'C102', 'tuesday', '08:00:00', '10:00:00', 1, 2024, 50, 0, 'scheduled', NOW(), NOW()
FROM courses WHERE code = 'BUS102';

INSERT INTO schedules (course_id, instructor_id, room, day_of_week, start_time, end_time, semester, academic_year, max_students, enrolled_count, status, created_at, updated_at)
SELECT 
    id, NULL, 'C102', 'thursday', '08:00:00', '10:00:00', 1, 2024, 50, 0, 'scheduled', NOW(), NOW()
FROM courses WHERE code = 'BUS102';

-- ===================================================================
-- SCHEDULES CHO CÁC COURSES KTPM (Kỹ thuật phần mềm)
-- ===================================================================

-- KTPM101 - Lập trình căn bản
INSERT INTO schedules (course_id, instructor_id, room, day_of_week, start_time, end_time, semester, academic_year, max_students, enrolled_count, status, created_at, updated_at)
SELECT 
    id, NULL, 'A105', 'monday', '15:00:00', '17:00:00', 1, 2024, 40, 0, 'scheduled', NOW(), NOW()
FROM courses WHERE code = 'KTPM101';

INSERT INTO schedules (course_id, instructor_id, room, day_of_week, start_time, end_time, semester, academic_year, max_students, enrolled_count, status, created_at, updated_at)
SELECT 
    id, NULL, 'A105', 'wednesday', '15:00:00', '17:00:00', 1, 2024, 40, 0, 'scheduled', NOW(), NOW()
FROM courses WHERE code = 'KTPM101';

-- KTPM102 - Lập trình hướng đối tượng
INSERT INTO schedules (course_id, instructor_id, room, day_of_week, start_time, end_time, semester, academic_year, max_students, enrolled_count, status, created_at, updated_at)
SELECT 
    id, NULL, 'B203', 'tuesday', '15:00:00', '17:00:00', 2, 2024, 40, 0, 'scheduled', NOW(), NOW()
FROM courses WHERE code = 'KTPM102';

INSERT INTO schedules (course_id, instructor_id, room, day_of_week, start_time, end_time, semester, academic_year, max_students, enrolled_count, status, created_at, updated_at)
SELECT 
    id, NULL, 'B203', 'thursday', '15:00:00', '17:00:00', 2, 2024, 40, 0, 'scheduled', NOW(), NOW()
FROM courses WHERE code = 'KTPM102';

-- KTPM103 - Cơ sở dữ liệu
INSERT INTO schedules (course_id, instructor_id, room, day_of_week, start_time, end_time, semester, academic_year, max_students, enrolled_count, status, created_at, updated_at)
SELECT 
    id, NULL, 'Lab4', 'monday', '10:00:00', '12:00:00', 2, 2024, 35, 0, 'scheduled', NOW(), NOW()
FROM courses WHERE code = 'KTPM103';

INSERT INTO schedules (course_id, instructor_id, room, day_of_week, start_time, end_time, semester, academic_year, max_students, enrolled_count, status, created_at, updated_at)
SELECT 
    id, NULL, 'Lab4', 'wednesday', '10:00:00', '12:00:00', 2, 2024, 35, 0, 'scheduled', NOW(), NOW()
FROM courses WHERE code = 'KTPM103';

-- KTPM104 - Lập trình Web
INSERT INTO schedules (course_id, instructor_id, room, day_of_week, start_time, end_time, semester, academic_year, max_students, enrolled_count, status, created_at, updated_at)
SELECT 
    id, NULL, 'Lab5', 'tuesday', '13:00:00', '17:00:00', 3, 2024, 35, 0, 'scheduled', NOW(), NOW()
FROM courses WHERE code = 'KTPM104';

INSERT INTO schedules (course_id, instructor_id, room, day_of_week, start_time, end_time, semester, academic_year, max_students, enrolled_count, status, created_at, updated_at)
SELECT 
    id, NULL, 'Lab5', 'friday', '13:00:00', '15:00:00', 3, 2024, 35, 0, 'scheduled', NOW(), NOW()
FROM courses WHERE code = 'KTPM104';

-- ===================================================================
-- GENERAL COURSES - Môn chung
-- ===================================================================

-- ENG101 - Tiếng Anh 1
INSERT INTO schedules (course_id, instructor_id, room, day_of_week, start_time, end_time, semester, academic_year, max_students, enrolled_count, status, created_at, updated_at)
SELECT 
    id, NULL, 'A204', 'monday', '07:30:00', '09:30:00', 1, 2024, 45, 0, 'scheduled', NOW(), NOW()
FROM courses WHERE code = 'ENG101';

INSERT INTO schedules (course_id, instructor_id, room, day_of_week, start_time, end_time, semester, academic_year, max_students, enrolled_count, status, created_at, updated_at)
SELECT 
    id, NULL, 'A204', 'wednesday', '07:30:00', '09:30:00', 1, 2024, 45, 0, 'scheduled', NOW(), NOW()
FROM courses WHERE code = 'ENG101';

-- MATH201 - Toán rời rạc
INSERT INTO schedules (course_id, instructor_id, room, day_of_week, start_time, end_time, semester, academic_year, max_students, enrolled_count, status, created_at, updated_at)
SELECT 
    id, NULL, 'B105', 'tuesday', '07:30:00', '09:30:00', 1, 2024, 40, 0, 'scheduled', NOW(), NOW()
FROM courses WHERE code = 'MATH201';

INSERT INTO schedules (course_id, instructor_id, room, day_of_week, start_time, end_time, semester, academic_year, max_students, enrolled_count, status, created_at, updated_at)
SELECT 
    id, NULL, 'B105', 'thursday', '07:30:00', '09:30:00', 1, 2024, 40, 0, 'scheduled', NOW(), NOW()
FROM courses WHERE code = 'MATH201';

-- GDTC101 / PE101 - Giáo dục thể chất
INSERT INTO schedules (course_id, instructor_id, room, day_of_week, start_time, end_time, semester, academic_year, max_students, enrolled_count, status, created_at, updated_at)
SELECT 
    id, NULL, 'Sân TD', 'wednesday', '06:30:00', '08:30:00', 1, 2024, 60, 0, 'scheduled', NOW(), NOW()
FROM courses WHERE code IN ('PE101', 'GDTC101');

INSERT INTO schedules (course_id, instructor_id, room, day_of_week, start_time, end_time, semester, academic_year, max_students, enrolled_count, status, created_at, updated_at)
SELECT 
    id, NULL, 'Sân TD', 'friday', '06:30:00', '08:30:00', 1, 2024, 60, 0, 'scheduled', NOW(), NOW()
FROM courses WHERE code IN ('PE101', 'GDTC101');

-- ===================================================================
-- TẠO SCHEDULES TỰ ĐỘNG CHO TẤT CẢ COURSES CHƯA CÓ SCHEDULES
-- ===================================================================

-- Tạo schedules cho các courses còn lại (chưa có schedules)
INSERT INTO schedules (course_id, instructor_id, room, day_of_week, start_time, end_time, semester, academic_year, max_students, enrolled_count, status, created_at, updated_at)
SELECT 
    c.id,
    NULL,
    CONCAT('A', FLOOR(1 + RAND() * 5), FLOOR(1 + RAND() * 5)),  -- Random room A11-A55
    ELT(FLOOR(1 + RAND() * 5), 'monday', 'tuesday', 'wednesday', 'thursday', 'friday'),  -- Random day
    '08:00:00',
    '10:00:00',
    COALESCE(c.semester, 1),
    2024,
    40,
    0,
    'scheduled',
    NOW(),
    NOW()
FROM courses c
WHERE c.status = 'active'
AND NOT EXISTS (
    SELECT 1 FROM schedules s WHERE s.course_id = c.id
)
LIMIT 50;

-- Tạo buổi học thứ 2 cho các courses vừa tạo
INSERT INTO schedules (course_id, instructor_id, room, day_of_week, start_time, end_time, semester, academic_year, max_students, enrolled_count, status, created_at, updated_at)
SELECT 
    c.id,
    NULL,
    CONCAT('B', FLOOR(1 + RAND() * 5), FLOOR(1 + RAND() * 5)),  -- Random room B11-B55
    ELT(FLOOR(1 + RAND() * 5), 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'),  -- Random day
    '14:00:00',
    '16:00:00',
    COALESCE(c.semester, 1),
    2024,
    40,
    0,
    'scheduled',
    NOW(),
    NOW()
FROM courses c
WHERE c.status = 'active'
AND EXISTS (
    SELECT 1 FROM schedules s WHERE s.course_id = c.id
)
AND (
    SELECT COUNT(*) FROM schedules s WHERE s.course_id = c.id
) < 2
LIMIT 50;

-- ===================================================================
-- KIỂM TRA KẾT QUẢ
-- ===================================================================

-- Đếm tổng số schedules
SELECT 'Tổng số schedules' as info, COUNT(*) as total FROM schedules;

-- Xem schedules theo ngày
SELECT 
    day_of_week,
    COUNT(*) as total_classes
FROM schedules
GROUP BY day_of_week
ORDER BY FIELD(day_of_week, 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday');

-- Xem chi tiết 20 schedules đầu tiên
SELECT 
    s.id,
    c.code as course_code,
    c.name as course_name,
    c.credits,
    s.room,
    s.day_of_week,
    s.start_time,
    s.end_time,
    s.semester,
    s.max_students,
    s.status
FROM schedules s
LEFT JOIN courses c ON s.course_id = c.id
ORDER BY s.day_of_week, s.start_time
LIMIT 20;

-- Xem các courses chưa có schedules
SELECT 
    c.id,
    c.code,
    c.name,
    c.credits,
    'Chưa có schedules' as note
FROM courses c
WHERE c.status = 'active'
AND NOT EXISTS (
    SELECT 1 FROM schedules s WHERE s.course_id = c.id
)
LIMIT 10;

-- ===================================================================
-- HOÀN THÀNH!
-- ===================================================================
-- Script đã tạo thời khóa biểu cho các courses
-- Bạn có thể kiểm tra dữ liệu bằng các query bên trên
-- ===================================================================
