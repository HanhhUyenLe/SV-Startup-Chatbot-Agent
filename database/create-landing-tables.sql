-- =====================================================
-- Landing Page Tables - Phase 5
-- Tạo các tables còn thiếu cho landing page
-- =====================================================

USE ntt_student_support;

-- =====================================================
-- TABLE: admission_timeline
-- Description: Lịch trình tuyển sinh
-- =====================================================
CREATE TABLE IF NOT EXISTS admission_timeline (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(200) NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NULL,
  description TEXT,
  step_order INT DEFAULT 0,
  status ENUM('upcoming', 'ongoing', 'completed') DEFAULT 'upcoming',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_status (status),
  INDEX idx_start_date (start_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- TABLE: admission_scores
-- Description: Điểm chuẩn các năm
-- =====================================================
CREATE TABLE IF NOT EXISTS admission_scores (
  id INT AUTO_INCREMENT PRIMARY KEY,
  major_id INT NULL,
  major_name VARCHAR(200) NOT NULL,
  major_code VARCHAR(50),
  admission_method VARCHAR(100),
  score DECIMAL(4,2) NOT NULL,
  year INT NOT NULL,
  note TEXT,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (major_id) REFERENCES majors(id) ON DELETE SET NULL ON UPDATE CASCADE,
  INDEX idx_year (year),
  INDEX idx_major_id (major_id),
  INDEX idx_admission_method (admission_method)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- TABLE: admission_methods
-- Description: Phương thức xét tuyển
-- =====================================================
CREATE TABLE IF NOT EXISTS admission_methods (
  id INT AUTO_INCREMENT PRIMARY KEY,
  method_code VARCHAR(50) NOT NULL UNIQUE,
  method_name VARCHAR(200) NOT NULL,
  description TEXT,
  requirements TEXT,
  application_period VARCHAR(100),
  display_order INT DEFAULT 0,
  status ENUM('active', 'inactive') DEFAULT 'active',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_status (status),
  INDEX idx_display_order (display_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- TABLE: testimonials
-- Description: Đánh giá từ sinh viên/cựu sinh viên
-- =====================================================
CREATE TABLE IF NOT EXISTS testimonials (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_name VARCHAR(100) NOT NULL,
  student_code VARCHAR(50),
  major VARCHAR(200),
  graduation_year INT,
  avatar_url VARCHAR(500),
  rating INT DEFAULT 5 CHECK (rating >= 1 AND rating <= 5),
  content TEXT NOT NULL,
  current_position VARCHAR(200),
  company VARCHAR(200),
  display_order INT DEFAULT 0,
  status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_status (status),
  INDEX idx_rating (rating),
  INDEX idx_display_order (display_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- TABLE: partners
-- Description: Đối tác của trường
-- =====================================================
CREATE TABLE IF NOT EXISTS partners (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(200) NOT NULL,
  logo_url VARCHAR(500),
  website VARCHAR(255),
  partnership_type ENUM('university', 'company', 'government', 'ngo', 'other') DEFAULT 'company',
  description TEXT,
  collaboration_details TEXT,
  start_date DATE,
  display_order INT DEFAULT 0,
  status ENUM('active', 'inactive') DEFAULT 'active',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_partnership_type (partnership_type),
  INDEX idx_status (status),
  INDEX idx_display_order (display_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- TABLE: platform_features
-- Description: Tính năng nền tảng
-- =====================================================
CREATE TABLE IF NOT EXISTS platform_features (
  id INT AUTO_INCREMENT PRIMARY KEY,
  icon VARCHAR(100),
  title VARCHAR(200) NOT NULL,
  description TEXT,
  demo_link VARCHAR(500),
  display_order INT DEFAULT 0,
  status ENUM('active', 'coming_soon', 'inactive') DEFAULT 'active',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_status (status),
  INDEX idx_display_order (display_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- TABLE: university_info
-- Description: Thông tin trường
-- =====================================================
CREATE TABLE IF NOT EXISTS university_info (
  id INT AUTO_INCREMENT PRIMARY KEY,
  section VARCHAR(50) NOT NULL UNIQUE COMMENT 'e.g., overview, history, mission, values',
  title VARCHAR(200),
  content TEXT,
  images JSON COMMENT 'Array of image URLs',
  stats JSON COMMENT 'Statistics data',
  display_order INT DEFAULT 0,
  status ENUM('active', 'draft') DEFAULT 'active',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_section (section),
  INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- TABLE: leaders
-- Description: Ban lãnh đạo trường
-- =====================================================
CREATE TABLE IF NOT EXISTS leaders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(100) NOT NULL,
  position VARCHAR(200) NOT NULL,
  degree VARCHAR(100),
  specialization VARCHAR(200),
  photo_url VARCHAR(500),
  email VARCHAR(100),
  phone VARCHAR(20),
  bio TEXT,
  display_order INT DEFAULT 0,
  status ENUM('active', 'inactive') DEFAULT 'active',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_position (position),
  INDEX idx_status (status),
  INDEX idx_display_order (display_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- TABLE: facilities
-- Description: Cơ sở vật chất
-- =====================================================
CREATE TABLE IF NOT EXISTS facilities (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(200) NOT NULL,
  category ENUM('classroom', 'lab', 'library', 'sports', 'dormitory', 'cafeteria', 'other') DEFAULT 'other',
  description TEXT,
  capacity INT,
  location VARCHAR(200),
  images JSON COMMENT 'Array of image URLs',
  amenities JSON COMMENT 'Array of amenities',
  display_order INT DEFAULT 0,
  status ENUM('active', 'inactive', 'maintenance') DEFAULT 'active',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_category (category),
  INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- TABLE: contact_submissions
-- Description: Form liên hệ từ người dùng
-- =====================================================
CREATE TABLE IF NOT EXISTS contact_submissions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL,
  phone VARCHAR(20),
  subject VARCHAR(200) NOT NULL,
  message TEXT NOT NULL,
  contact_type ENUM('inquiry', 'feedback', 'complaint', 'other') DEFAULT 'inquiry',
  status ENUM('new', 'in_progress', 'resolved', 'closed') DEFAULT 'new',
  admin_response TEXT,
  responded_at DATETIME NULL,
  responded_by INT NULL,
  ip_address VARCHAR(45),
  user_agent TEXT,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (responded_by) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_status (status),
  INDEX idx_contact_type (contact_type),
  INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- TABLE: resources (Library Resources - updated)
-- Description: Tài liệu thư viện
-- =====================================================
CREATE TABLE IF NOT EXISTS resources (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  author VARCHAR(255),
  description TEXT,
  category ENUM('book', 'journal', 'thesis', 'ebook', 'video', 'other') DEFAULT 'book',
  file_url VARCHAR(500),
  cover_image_url VARCHAR(500),
  major_id INT NULL,
  publisher VARCHAR(200),
  publication_year INT,
  isbn VARCHAR(50),
  language VARCHAR(50) DEFAULT 'Vietnamese',
  pages INT,
  tags JSON COMMENT 'Array of tags',
  download_count INT DEFAULT 0,
  view_count INT DEFAULT 0,
  status ENUM('available', 'unavailable') DEFAULT 'available',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (major_id) REFERENCES majors(id) ON DELETE SET NULL,
  INDEX idx_category (category),
  INDEX idx_major_id (major_id),
  INDEX idx_status (status),
  FULLTEXT INDEX ft_title_author (title, author)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- Insert Sample Data
-- =====================================================

-- Sample admission_timeline
INSERT INTO admission_timeline (title, start_date, end_date, description, step_order, status) VALUES
('Mở đăng ký xét tuyển', '2025-03-01', '2025-05-31', 'Thí sinh nộp hồ sơ trực tuyến', 1, 'completed'),
('Công bố điểm chuẩn', '2025-08-01', '2025-08-05', 'Công bố điểm chuẩn các ngành', 2, 'upcoming'),
('Nhập học', '2025-09-01', '2025-09-15', 'Nhập học và đăng ký lớp', 3, 'upcoming');

-- Sample admission_methods
INSERT INTO admission_methods (method_code, method_name, description, display_order, status) VALUES
('THPT', 'Xét tuyển điểm thi THPT', 'Xét tuyển dựa trên điểm thi tốt nghiệp THPT', 1, 'active'),
('HBA', 'Xét tuyển học bạ', 'Xét tuyển dựa trên điểm trung bình học bạ THPT', 2, 'active'),
('COMP', 'Xét tuyển kỳ thi riêng', 'Dự kỳ thi do trường tổ chức', 3, 'active');

-- Sample testimonials
INSERT INTO testimonials (student_name, student_code, major, graduation_year, content, rating, status, display_order) VALUES
('Nguyễn Văn A', 'NT2019001', 'Công nghệ Thông tin', 2023, 'Trường có môi trường học tập tốt, giảng viên nhiệt tình.', 5, 'approved', 1),
('Trần Thị B', 'NT2018050', 'Kinh tế', 2022, 'Đã có việc làm tốt sau khi tốt nghiệp. Cảm ơn trường!', 5, 'approved', 2);

-- Sample partners
INSERT INTO partners (name, partnership_type, description, display_order, status) VALUES
('FPT Software', 'company', 'Đối tác về đào tạo và thực tập sinh viên IT', 1, 'active'),
('RMIT University', 'university', 'Hợp tác học thuật và trao đổi sinh viên', 2, 'active'),
('Viettel', 'company', 'Tuyển dụng và thực tập sinh', 3, 'active');

-- Sample platform_features
INSERT INTO platform_features (icon, title, description, display_order, status) VALUES
('smart_toy', 'Chatbot AI Tư vấn', 'Trợ lý ảo 24/7 hỗ trợ sinh viên', 1, 'active'),
('school', 'Quản lý học tập', 'Theo dõi điểm số, lịch học, thời khóa biểu', 2, 'active'),
('menu_book', 'Thư viện số', 'Kho tài liệu học tập phong phú', 3, 'active'),
('payments', 'Thanh toán học phí', 'Thanh toán học phí trực tuyến tiện lợi', 4, 'coming_soon'),
('card_membership', 'Học bổng', 'Tra cứu và đăng ký học bổng', 5, 'coming_soon');

-- Sample university_info
INSERT INTO university_info (section, title, content, display_order, status) VALUES
('overview', 'Giới thiệu tổng quan', 'Trường Đại học Nguyễn Tất Thành là một trong những trường đại học hàng đầu tại TP.HCM...', 1, 'active'),
('history', 'Lịch sử hình thành', 'Được thành lập năm 1997, trường đã có hơn 25 năm đào tạo nguồn nhân lực chất lượng cao...', 2, 'active'),
('mission', 'Sứ mệnh', 'Đào tạo nguồn nhân lực chất lượng cao, đáp ứng nhu cầu phát triển của xã hội.', 3, 'active');

-- Sample leaders
INSERT INTO leaders (full_name, position, degree, display_order, status) VALUES
('GS.TS. Nguyễn Văn A', 'Hiệu trưởng', 'Tiến sĩ', 1, 'active'),
('PGS.TS. Trần Thị B', 'Phó Hiệu trưởng', 'Phó Giáo sư', 2, 'active'),
('TS. Lê Văn C', 'Phó Hiệu trưởng', 'Tiến sĩ', 3, 'active');

-- Sample facilities
INSERT INTO facilities (name, category, description, capacity, location, display_order, status) VALUES
('Phòng máy A101', 'lab', 'Phòng thực hành máy tính hiện đại', 50, 'Tòa A, tầng 1', 1, 'active'),
('Thư viện trung tâm', 'library', 'Thư viện với hơn 100,000 đầu sách', 300, 'Tòa C', 2, 'active'),
('Sân thể thao', 'sports', 'Sân bóng đá, bóng rổ, cầu lông', 200, 'Khu thể thao', 3, 'active');

SELECT '✅ Landing page tables created successfully!' AS Status;
