#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
Tạo bảng program_details trong database
"""

import mysql.connector
from mysql.connector import Error

DB_CONFIG = {
    'host': 'localhost',
    'user': 'root',
    'password': '',
    'database': 'ntt_student_support'
}

# SQL để tạo bảng
CREATE_TABLE_SQL = """
CREATE TABLE IF NOT EXISTS `program_details` (
  `id` INT(11) NOT NULL AUTO_INCREMENT,
  `major_id` INT(11) NOT NULL,
  `major_code` VARCHAR(20) NOT NULL COMMENT 'Mã ngành',
  `major_name` VARCHAR(255) NOT NULL COMMENT 'Tên ngành',
  
  `faculty_name` VARCHAR(100) DEFAULT NULL COMMENT 'Tên khoa',
  `faculty_phone` VARCHAR(20) DEFAULT NULL COMMENT 'Số điện thoại khoa',
  `faculty_website` VARCHAR(255) DEFAULT NULL COMMENT 'Website khoa',
  `degree_type` VARCHAR(50) DEFAULT NULL COMMENT 'Loại văn bằng',
  `duration` VARCHAR(50) DEFAULT NULL COMMENT 'Thời gian đào tạo',
  `campus_location` VARCHAR(100) DEFAULT NULL COMMENT 'Địa điểm học',
  `tuition_fee` VARCHAR(100) DEFAULT NULL COMMENT 'Học phí trung bình',
  
  `introduction` TEXT DEFAULT NULL COMMENT 'Giới thiệu chung',
  `program_description` TEXT DEFAULT NULL COMMENT 'Mô tả chương trình',
  `specializations` TEXT DEFAULT NULL COMMENT 'Các chuyên ngành (JSON)',
  `career_opportunities` TEXT DEFAULT NULL COMMENT 'Cơ hội nghề nghiệp',
  `learning_environment` TEXT DEFAULT NULL COMMENT 'Môi trường học tập',
  
  `admission_methods` TEXT DEFAULT NULL COMMENT 'Phương thức xét tuyển (JSON)',
  `admission_criteria` TEXT DEFAULT NULL COMMENT 'Tiêu chí xét tuyển',
  
  `images` TEXT DEFAULT NULL COMMENT 'Danh sách hình ảnh (JSON)',
  `videos` TEXT DEFAULT NULL COMMENT 'Danh sách video (JSON)',
  
  `status` ENUM('active', 'inactive', 'draft') DEFAULT 'active',
  `views_count` INT(11) DEFAULT 0,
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
"""

try:
    print("="*60)
    print("TẠO BẢNG PROGRAM_DETAILS")
    print("="*60)
    
    conn = mysql.connector.connect(**DB_CONFIG)
    cursor = conn.cursor()
    
    print("\n📝 Đang tạo bảng program_details...")
    cursor.execute(CREATE_TABLE_SQL)
    conn.commit()
    print("✓ Tạo bảng thành công!")
    
    # Kiểm tra
    cursor.execute("SHOW TABLES LIKE 'program_details'")
    result = cursor.fetchone()
    if result:
        print("\n✅ Bảng program_details đã được tạo!")
        
        # Xem cấu trúc
        cursor.execute("DESCRIBE program_details")
        columns = cursor.fetchall()
        print(f"\nBảng có {len(columns)} cột:")
        for col in columns[:10]:  # Hiển thị 10 cột đầu
            print(f"  • {col[0]}: {col[1]}")
        if len(columns) > 10:
            print(f"  ... và {len(columns)-10} cột khác")
    
    cursor.close()
    conn.close()
    
    print("\n✅ HOÀN THÀNH!")
    
except Error as e:
    print(f"\n❌ Lỗi: {e}")
    if 'already exists' in str(e).lower() or 'table' in str(e).lower():
        print("⚠️  Bảng có thể đã tồn tại")
