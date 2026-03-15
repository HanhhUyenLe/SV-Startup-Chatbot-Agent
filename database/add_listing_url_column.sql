-- Add listing_url column to rentals table
-- Date: 2025-10-26
-- Purpose: Store Chotot listing URL for each rental

USE ntt_student_support;

-- Check if column exists first
SELECT COUNT(*) 
FROM INFORMATION_SCHEMA.COLUMNS 
WHERE TABLE_SCHEMA = 'ntt_student_support' 
  AND TABLE_NAME = 'rentals' 
  AND COLUMN_NAME = 'listing_url';

-- Add column if not exists
ALTER TABLE rentals 
ADD COLUMN IF NOT EXISTS listing_url VARCHAR(255) NULL 
AFTER images;

-- Verify
DESCRIBE rentals;

SELECT 'Column listing_url added successfully!' as status;
