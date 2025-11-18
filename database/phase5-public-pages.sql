-- =====================================================
-- PHASE 5: PUBLIC PAGES SCHEMA
-- Database schema cho các trang công khai
-- Ngày: 9/11/2025
-- =====================================================

USE ntt_student_support;

-- =====================================================
-- 1. ADMISSION METHODS (Phương thức tuyển sinh)
-- =====================================================
CREATE TABLE IF NOT EXISTS admission_methods (
  id INT PRIMARY KEY AUTO_INCREMENT,
  title VARCHAR(255) NOT NULL COMMENT 'Tên phương thức (VD: Xét điểm thi THPT)',
  icon VARCHAR(50) COMMENT 'Material icon name',
  description TEXT COMMENT 'Mô tả chi tiết',
  requirements JSON COMMENT 'Mảng yêu cầu: ["Yêu cầu 1", "Yêu cầu 2"]',
  subjects JSON COMMENT 'Mảng tổ hợp môn: ["A00: Toán, Lý, Hóa", "D01: Toán, Văn, Anh"]',
  display_order INT DEFAULT 0 COMMENT 'Thứ tự hiển thị',
  status ENUM('active', 'inactive') DEFAULT 'active',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_status (status),
  INDEX idx_order (display_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='Phương thức tuyển sinh (xét học bạ, thi THPT, tuyển thẳng...)';

-- =====================================================
-- 2. ADMISSION TIMELINE (Lịch tuyển sinh)
-- =====================================================
CREATE TABLE IF NOT EXISTS admission_timeline (
  id INT PRIMARY KEY AUTO_INCREMENT,
  year INT NOT NULL COMMENT 'Năm tuyển sinh (2025, 2026)',
  month VARCHAR(50) NOT NULL COMMENT 'Tháng (VD: Tháng 3, Tháng 4-5)',
  title VARCHAR(255) NOT NULL COMMENT 'Tiêu đề sự kiện',
  description TEXT COMMENT 'Mô tả chi tiết',
  status ENUM('completed', 'active', 'upcoming') DEFAULT 'upcoming',
  event_order INT DEFAULT 0 COMMENT 'Thứ tự sự kiện (1, 2, 3...)',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_year (year),
  INDEX idx_status (status),
  INDEX idx_order (event_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='Lịch trình tuyển sinh theo năm';

-- =====================================================
-- 3. ADMISSION SCORES (Điểm chuẩn)
-- =====================================================
CREATE TABLE IF NOT EXISTS admission_scores (
  id INT PRIMARY KEY AUTO_INCREMENT,
  major_id INT NOT NULL COMMENT 'ID ngành học',
  year INT NOT NULL COMMENT 'Năm tuyển sinh',
  min_score DECIMAL(4,2) NOT NULL COMMENT 'Điểm chuẩn (VD: 24.50)',
  combination_code VARCHAR(10) NOT NULL COMMENT 'Khối thi (A00, A01, D01, D07)',
  notes TEXT COMMENT 'Ghi chú',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (major_id) REFERENCES majors(id) ON DELETE CASCADE,
  INDEX idx_major_year (major_id, year),
  INDEX idx_year (year),
  UNIQUE KEY unique_major_year_combo (major_id, year, combination_code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='Điểm chuẩn các năm';

-- =====================================================
-- 4. UNIVERSITY INFO (Thông tin trường)
-- =====================================================
CREATE TABLE IF NOT EXISTS university_info (
  id INT PRIMARY KEY AUTO_INCREMENT,
  key_name VARCHAR(100) UNIQUE NOT NULL COMMENT 'Key: about_description, mission, vision, history...',
  value TEXT COMMENT 'Giá trị tương ứng',
  data_type ENUM('text', 'number', 'json') DEFAULT 'text' COMMENT 'Kiểu dữ liệu',
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_key (key_name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='Thông tin chung về trường (giới thiệu, sứ mệnh, tầm nhìn...)';

-- =====================================================
-- 5. LEADERS (Ban lãnh đạo)
-- =====================================================
CREATE TABLE IF NOT EXISTS leaders (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(255) NOT NULL COMMENT 'Họ tên',
  position VARCHAR(255) NOT NULL COMMENT 'Chức vụ (Hiệu trưởng, Phó Hiệu trưởng)',
  bio TEXT COMMENT 'Tiểu sử, kinh nghiệm',
  photo_url VARCHAR(500) COMMENT 'URL ảnh',
  display_order INT DEFAULT 0 COMMENT 'Thứ tự hiển thị',
  status ENUM('active', 'inactive') DEFAULT 'active',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_status (status),
  INDEX idx_order (display_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='Ban lãnh đạo nhà trường';

-- =====================================================
-- 6. FACILITIES (Cơ sở vật chất)
-- =====================================================
CREATE TABLE IF NOT EXISTS facilities (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(255) NOT NULL COMMENT 'Tên cơ sở (Thư viện, Phòng Lab...)',
  icon VARCHAR(50) COMMENT 'Material icon name',
  description TEXT COMMENT 'Mô tả chi tiết',
  photo_url VARCHAR(500) COMMENT 'URL ảnh',
  display_order INT DEFAULT 0,
  status ENUM('active', 'inactive') DEFAULT 'active',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_status (status),
  INDEX idx_order (display_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='Cơ sở vật chất của trường';

-- =====================================================
-- 7. PARTNERS (Đối tác doanh nghiệp)
-- =====================================================
CREATE TABLE IF NOT EXISTS partners (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(255) NOT NULL COMMENT 'Tên đối tác',
  type VARCHAR(100) COMMENT 'Loại (Công nghệ, Tài chính, Viễn thông...)',
  logo_url VARCHAR(500) COMMENT 'URL logo',
  website VARCHAR(500) COMMENT 'Website đối tác',
  description TEXT COMMENT 'Mô tả hợp tác',
  display_order INT DEFAULT 0,
  status ENUM('active', 'inactive') DEFAULT 'active',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_status (status),
  INDEX idx_type (type),
  INDEX idx_order (display_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='Đối tác doanh nghiệp';

-- =====================================================
-- 8. TESTIMONIALS (Lời chứng thực từ sinh viên)
-- =====================================================
CREATE TABLE IF NOT EXISTS testimonials (
  id INT PRIMARY KEY AUTO_INCREMENT,
  student_name VARCHAR(255) NOT NULL COMMENT 'Tên sinh viên',
  avatar_url VARCHAR(500) COMMENT 'URL ảnh đại diện',
  quote TEXT NOT NULL COMMENT 'Lời nhận xét, cảm nhận',
  major VARCHAR(255) COMMENT 'Ngành học',
  graduation_year INT COMMENT 'Năm tốt nghiệp',
  current_position VARCHAR(255) COMMENT 'Vị trí hiện tại (VD: Software Engineer at Google)',
  display_order INT DEFAULT 0,
  status ENUM('active', 'inactive') DEFAULT 'active',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_status (status),
  INDEX idx_order (display_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='Lời chứng thực, đánh giá từ sinh viên';

-- =====================================================
-- 9. RESOURCES (Tài nguyên học tập)
-- =====================================================
CREATE TABLE IF NOT EXISTS resources (
  id INT PRIMARY KEY AUTO_INCREMENT,
  title VARCHAR(255) NOT NULL COMMENT 'Tiêu đề tài liệu',
  description TEXT COMMENT 'Mô tả',
  type ENUM('document', 'video', 'link', 'tool') NOT NULL COMMENT 'Loại tài nguyên',
  category VARCHAR(100) COMMENT 'Danh mục (Học tập, Nghiên cứu, Công cụ...)',
  url VARCHAR(500) NOT NULL COMMENT 'Link tài nguyên',
  thumbnail_url VARCHAR(500) COMMENT 'URL ảnh thumbnail',
  file_size VARCHAR(50) COMMENT 'Dung lượng file (VD: 2.5 MB)',
  downloads INT DEFAULT 0 COMMENT 'Số lượt tải',
  major_id INT COMMENT 'ID ngành học (nếu có)',
  status ENUM('active', 'inactive') DEFAULT 'active',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (major_id) REFERENCES majors(id) ON DELETE SET NULL,
  INDEX idx_type (type),
  INDEX idx_major (major_id),
  INDEX idx_status (status),
  INDEX idx_category (category)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='Tài nguyên học tập';

-- =====================================================
-- 10. CONTACT SUBMISSIONS (Liên hệ từ người dùng)
-- =====================================================
CREATE TABLE IF NOT EXISTS contact_submissions (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(255) NOT NULL COMMENT 'Họ tên người liên hệ',
  email VARCHAR(255) NOT NULL COMMENT 'Email',
  phone VARCHAR(20) COMMENT 'Số điện thoại',
  subject VARCHAR(255) NOT NULL COMMENT 'Chủ đề',
  message TEXT NOT NULL COMMENT 'Nội dung',
  status ENUM('new', 'processing', 'resolved') DEFAULT 'new' COMMENT 'Trạng thái xử lý',
  admin_notes TEXT COMMENT 'Ghi chú của admin',
  resolved_by INT COMMENT 'ID admin xử lý',
  resolved_at DATETIME COMMENT 'Thời gian xử lý',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (resolved_by) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_status (status),
  INDEX idx_created (created_at),
  INDEX idx_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='Liên hệ từ người dùng qua contact form';

-- =====================================================
-- 11. PLATFORM FEATURES (Tính năng nền tảng)
-- =====================================================
CREATE TABLE IF NOT EXISTS platform_features (
  id INT PRIMARY KEY AUTO_INCREMENT,
  icon VARCHAR(50) NOT NULL COMMENT 'Material icon name',
  title VARCHAR(255) NOT NULL COMMENT 'Tiêu đề tính năng',
  description TEXT COMMENT 'Mô tả chi tiết',
  demo_link VARCHAR(500) COMMENT 'Link demo (nếu có)',
  display_order INT DEFAULT 0,
  status ENUM('active', 'inactive', 'coming_soon') DEFAULT 'active',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_status (status),
  INDEX idx_order (display_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='Các tính năng của nền tảng (Chatbot, Tìm phòng trọ, Tra cứu điểm...)';

-- =====================================================
-- SHOW CREATED TABLES
-- =====================================================
SELECT 'Phase 5 tables created successfully!' AS Status;

SHOW TABLES LIKE '%admission%';
SHOW TABLES LIKE '%university%';
SHOW TABLES LIKE '%leaders%';
SHOW TABLES LIKE '%facilities%';
SHOW TABLES LIKE '%partners%';
SHOW TABLES LIKE '%testimonials%';
SHOW TABLES LIKE '%resources%';
SHOW TABLES LIKE '%contact%';
SHOW TABLES LIKE '%platform%';
