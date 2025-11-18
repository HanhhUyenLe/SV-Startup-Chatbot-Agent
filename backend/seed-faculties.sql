-- =====================================================
-- FACULTY SEED DATA FOR NTT STUDENT SUPPORT PLATFORM
-- =====================================================
-- File: seed-faculties.sql
-- Purpose: Populate initial faculty data
-- Date: November 11, 2025
-- =====================================================

-- Clear existing data (optional - uncomment if needed)
-- DELETE FROM faculties;
-- ALTER TABLE faculties AUTO_INCREMENT = 1;

-- =====================================================
-- INSERT FACULTIES
-- =====================================================

INSERT INTO faculties (
  name, 
  code, 
  description, 
  dean_name, 
  email, 
  phone, 
  office_location, 
  website, 
  status, 
  created_at, 
  updated_at
) VALUES

-- 1. Khoa Công nghệ Thông tin
(
  'Khoa Công nghệ Thông tin',
  'CNTT',
  'Khoa đào tạo các chuyên ngành Công nghệ thông tin, An toàn thông tin, Khoa học dữ liệu, Trí tuệ nhân tạo với chương trình đào tạo chất lượng cao theo chuẩn quốc tế.',
  'PGS.TS. Nguyễn Văn A',
  'cntt@ntt.edu.vn',
  '0283123456',
  'Cơ sở A, Tầng 3, Phòng 301',
  'https://fit.ntt.edu.vn',
  'active',
  NOW(),
  NOW()
),

-- 2. Khoa Kinh tế
(
  'Khoa Kinh tế',
  'KTE',
  'Khoa đào tạo các chuyên ngành Kinh tế, Tài chính, Ngân hàng, Kế toán với đội ngũ giảng viên giàu kinh nghiệm thực tiễn.',
  'TS. Trần Thị B',
  'kinhtế@ntt.edu.vn',
  '0283123457',
  'Cơ sở B, Tầng 2, Phòng 201',
  'https://economics.ntt.edu.vn',
  'active',
  NOW(),
  NOW()
),

-- 3. Khoa Quản trị Kinh doanh
(
  'Khoa Quản trị Kinh doanh',
  'QTKD',
  'Khoa đào tạo Quản trị kinh doanh, Marketing, Quản trị nhân lực, Logistics với phương pháp giảng dạy hiện đại tích hợp thực tế doanh nghiệp.',
  'TS. Lê Văn C',
  'qtkd@ntt.edu.vn',
  '0283123458',
  'Cơ sở A, Tầng 5, Phòng 501',
  'https://business.ntt.edu.vn',
  'active',
  NOW(),
  NOW()
),

-- 4. Khoa Ngoại ngữ
(
  'Khoa Ngoại ngữ',
  'NN',
  'Khoa đào tạo các ngôn ngữ: Tiếng Anh, Tiếng Trung, Tiếng Nhật, Tiếng Hàn với cơ sở vật chất phòng lab hiện đại và giảng viên bản ngữ.',
  'ThS. Phạm Thị D',
  'ngoaingu@ntt.edu.vn',
  '0283123459',
  'Cơ sở C, Tầng 1, Phòng 101',
  'https://languages.ntt.edu.vn',
  'active',
  NOW(),
  NOW()
),

-- 5. Khoa Kỹ thuật
(
  'Khoa Kỹ thuật',
  'KTH',
  'Khoa đào tạo các ngành Cơ khí, Điện - Điện tử, Tự động hóa, Xây dựng với phòng thí nghiệm và xưởng thực hành tiêu chuẩn.',
  'TS. Hoàng Văn E',
  'kythuat@ntt.edu.vn',
  '0283123460',
  'Cơ sở D, Tầng 2, Phòng 201',
  'https://engineering.ntt.edu.vn',
  'active',
  NOW(),
  NOW()
),

-- 6. Khoa Luật
(
  'Khoa Luật',
  'LUAT',
  'Khoa đào tạo Luật kinh tế, Luật dân sự, Luật hình sự, Luật quốc tế với đội ngũ giảng viên là các luật sư, thẩm phán, kiểm sát viên giàu kinh nghiệm.',
  'PGS.TS. Võ Thị F',
  'luat@ntt.edu.vn',
  '0283123461',
  'Cơ sở B, Tầng 4, Phòng 401',
  'https://law.ntt.edu.vn',
  'active',
  NOW(),
  NOW()
),

-- 7. Khoa Y dược (Inactive - Đình chỉ)
(
  'Khoa Y dược',
  'YD',
  'Khoa Y dược đã tạm ngưng hoạt động từ năm 2020 do không đủ điều kiện theo quy định của Bộ Y tế.',
  'TS. Đặng Văn G',
  'yd@ntt.edu.vn',
  '0283123462',
  'Cơ sở E, Tầng 1',
  NULL,
  'inactive',
  NOW(),
  NOW()
),

-- 8. Khoa Du lịch và Khách sạn
(
  'Khoa Du lịch và Khách sạn',
  'DLKS',
  'Khoa đào tạo Quản trị Du lịch, Quản trị Khách sạn với cơ sở thực hành mô phỏng khách sạn và nhà hàng thực tế.',
  'ThS. Nguyễn Thị H',
  'dulich@ntt.edu.vn',
  '0283123463',
  'Cơ sở C, Tầng 3, Phòng 301',
  'https://tourism.ntt.edu.vn',
  'active',
  NOW(),
  NOW()
);

-- =====================================================
-- VERIFY INSERTION
-- =====================================================

SELECT 
  id,
  name,
  code,
  dean_name,
  status,
  created_at
FROM faculties
ORDER BY id;

-- =====================================================
-- SUMMARY STATISTICS
-- =====================================================

SELECT 
  COUNT(*) as total_faculties,
  SUM(CASE WHEN status = 'active' THEN 1 ELSE 0 END) as active_faculties,
  SUM(CASE WHEN status = 'inactive' THEN 1 ELSE 0 END) as inactive_faculties
FROM faculties;

-- =====================================================
-- END OF SEED FILE
-- =====================================================
