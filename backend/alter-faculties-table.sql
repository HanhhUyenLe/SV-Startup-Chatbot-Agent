-- =====================================================
-- ALTER FACULTIES TABLE - ADD MISSING COLUMNS
-- =====================================================
-- File: alter-faculties-table.sql
-- Purpose: Add missing columns to faculties table
-- Date: November 11, 2025
-- =====================================================

ALTER TABLE faculties
  ADD COLUMN dean_name VARCHAR(100) NULL AFTER description,
  ADD COLUMN email VARCHAR(100) NULL AFTER dean_name,
  ADD COLUMN phone VARCHAR(20) NULL AFTER email,
  ADD COLUMN office_location VARCHAR(200) NULL AFTER phone,
  ADD COLUMN website VARCHAR(200) NULL AFTER office_location;

-- Verify changes
DESCRIBE faculties;
