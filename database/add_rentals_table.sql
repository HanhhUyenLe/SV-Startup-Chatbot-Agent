-- Migration: Add rentals table for scraped rental listings
-- Date: 2025-10-25
-- Purpose: Store scraped rental data from Chotot and manual entries

USE ntt_student_support;

-- =====================================================
-- TABLE: rentals
-- Description: Rental listings for students
-- =====================================================
CREATE TABLE IF NOT EXISTS rentals (
  id INT AUTO_INCREMENT PRIMARY KEY,
  
  -- Basic Information
  title VARCHAR(255) NOT NULL,
  price DECIMAL(12, 2) NOT NULL COMMENT 'Monthly rent in VND',
  area DECIMAL(6, 2) NOT NULL COMMENT 'Area in m2',
  
  -- Location
  address VARCHAR(255),
  district VARCHAR(100) NOT NULL,
  ward VARCHAR(100),
  latitude DECIMAL(10, 7) COMMENT 'GPS latitude',
  longitude DECIMAL(10, 7) COMMENT 'GPS longitude',
  
  -- Details
  description TEXT,
  amenities TEXT COMMENT 'JSON array of amenities',
  images TEXT COMMENT 'JSON array of image URLs',
  
  -- Contact
  phone VARCHAR(20) COMMENT 'Contact phone (optional)',
  contact_url VARCHAR(500) COMMENT 'Link to original listing',
  
  -- Source & Verification
  source_site VARCHAR(50) DEFAULT 'chotot.com' COMMENT 'Source website',
  source_url VARCHAR(500) NOT NULL UNIQUE COMMENT 'Original listing URL',
  data_source ENUM('scraped', 'manual') NOT NULL DEFAULT 'scraped',
  verified BOOLEAN DEFAULT FALSE COMMENT 'Manually verified by admin',
  
  -- Metadata
  posted_date DATETIME COMMENT 'Original posting date',
  scraped_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  is_active BOOLEAN DEFAULT TRUE COMMENT 'Still available',
  
  -- Indexes
  INDEX idx_district (district),
  INDEX idx_price (price),
  INDEX idx_area (area),
  INDEX idx_verified (verified),
  INDEX idx_data_source (data_source),
  INDEX idx_is_active (is_active),
  INDEX idx_location (latitude, longitude),
  INDEX idx_scraped_at (scraped_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Add comment to table
ALTER TABLE rentals COMMENT = 'Rental listings for NTT students (scraped + manual)';
