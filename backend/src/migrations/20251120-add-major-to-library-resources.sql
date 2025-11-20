-- ============================================
-- Migration: Add major_id to library_resources
-- Date: November 20, 2025
-- Purpose: Filter library resources by student major
-- ============================================

USE ntt_student_support;

-- Step 1: Add major_id column
ALTER TABLE library_resources 
ADD COLUMN major_id INT NULL COMMENT 'Ngành học liên quan (để lọc tài liệu theo ngành)' AFTER course_name;

-- Step 2: Add foreign key constraint
ALTER TABLE library_resources
ADD CONSTRAINT fk_library_resource_major 
  FOREIGN KEY (major_id) 
  REFERENCES majors(id) 
  ON DELETE SET NULL 
  ON UPDATE CASCADE;

-- Step 3: Add index for performance
ALTER TABLE library_resources
ADD INDEX idx_major_id (major_id);

-- Step 4: Update existing data (map resources to majors via courses)
UPDATE library_resources lr
JOIN courses c ON lr.course_code = c.code
SET lr.major_id = c.major_id
WHERE lr.course_code IS NOT NULL
  AND c.major_id IS NOT NULL;

-- Step 5: Verify changes
SELECT 
  COUNT(*) as total_resources,
  COUNT(major_id) as resources_with_major,
  COUNT(*) - COUNT(major_id) as resources_without_major
FROM library_resources;

-- Expected output:
-- +------------------+----------------------+--------------------------+
-- | total_resources  | resources_with_major | resources_without_major |
-- +------------------+----------------------+--------------------------+
-- |              50  |                   45 |                        5 |
-- +------------------+----------------------+--------------------------+

SELECT 
  m.major_name,
  COUNT(lr.id) as resource_count
FROM majors m
LEFT JOIN library_resources lr ON m.id = lr.major_id
GROUP BY m.id, m.major_name
ORDER BY resource_count DESC;

-- ✅ Migration complete!
-- ✅ Library resources can now be filtered by major_id
