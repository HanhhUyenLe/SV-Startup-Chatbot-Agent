-- Migration: Thêm bảng program_details để lưu thông tin chi tiết ngành học
-- Ngày tạo: 2025-11-10

-- Tạo bảng program_details
CREATE TABLE IF NOT EXISTS `program_details` (
  `id` INT(11) NOT NULL AUTO_INCREMENT,
  `major_id` INT(11) NOT NULL,
  `major_code` VARCHAR(20) NOT NULL COMMENT 'Mã ngành (7480201, 7720201, ...)',
  `major_name` VARCHAR(255) NOT NULL COMMENT 'Tên ngành (Công nghệ thông tin, Dược học, ...)',
  
  -- Thông tin cơ bản
  `faculty_name` VARCHAR(100) DEFAULT NULL COMMENT 'Tên khoa (Khoa Công nghệ thông tin, Khoa Dược, ...)',
  `faculty_phone` VARCHAR(20) DEFAULT NULL COMMENT 'Số điện thoại khoa',
  `faculty_website` VARCHAR(255) DEFAULT NULL COMMENT 'Website khoa',
  `degree_type` VARCHAR(50) DEFAULT NULL COMMENT 'Loại văn bằng (Cử nhân/Kĩ sư, Dược sĩ, ...)',
  `duration` VARCHAR(50) DEFAULT NULL COMMENT 'Thời gian đào tạo (CN: 3 năm - KS: 3.5 năm, ...)',
  `campus_location` VARCHAR(100) DEFAULT NULL COMMENT 'Địa điểm học (Q12, Q4-Q7, ...)',
  `tuition_fee` VARCHAR(100) DEFAULT NULL COMMENT 'Học phí trung bình (46.3 triệu/năm, ...)',
  
  -- Nội dung chi tiết
  `introduction` TEXT DEFAULT NULL COMMENT 'Giới thiệu chung về ngành',
  `program_description` TEXT DEFAULT NULL COMMENT 'Mô tả chương trình đào tạo',
  `specializations` TEXT DEFAULT NULL COMMENT 'Các chuyên ngành đào tạo (JSON array)',
  `career_opportunities` TEXT DEFAULT NULL COMMENT 'Cơ hội nghề nghiệp',
  `learning_environment` TEXT DEFAULT NULL COMMENT 'Môi trường học tập',
  
  -- Phương thức xét tuyển
  `admission_methods` TEXT DEFAULT NULL COMMENT 'Phương thức xét tuyển (JSON array)',
  `admission_criteria` TEXT DEFAULT NULL COMMENT 'Tiêu chí xét tuyển',
  
  -- Media
  `images` TEXT DEFAULT NULL COMMENT 'Danh sách hình ảnh (JSON array)',
  `videos` TEXT DEFAULT NULL COMMENT 'Danh sách video (JSON array)',
  
  -- Metadata
  `status` ENUM('active', 'inactive', 'draft') DEFAULT 'active',
  `views_count` INT(11) DEFAULT 0 COMMENT 'Số lượt xem',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_major_code` (`major_code`),
  KEY `idx_major_id` (`major_id`),
  KEY `idx_status` (`status`),
  KEY `idx_views` (`views_count`),
  
  CONSTRAINT `fk_program_details_major` 
    FOREIGN KEY (`major_id`) 
    REFERENCES `majors` (`id`) 
    ON DELETE CASCADE 
    ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci 
COMMENT='Chi tiết thông tin ngành học cho trang program-detail';

-- Thêm index cho tìm kiếm
CREATE FULLTEXT INDEX `ft_search` ON `program_details` 
  (`major_name`, `introduction`, `program_description`, `career_opportunities`);

-- Thống kê
SELECT 
  'program_details table created successfully!' as message,
  COUNT(*) as total_majors 
FROM majors;
