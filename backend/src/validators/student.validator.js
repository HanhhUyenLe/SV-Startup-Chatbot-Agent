const { body, param, query } = require('express-validator');

/**
 * Student Validators
 * Tất cả validation rules cho Student endpoints
 */

// ============================================
// QUERY VALIDATORS
// ============================================

/**
 * Validate pagination and filters for GET /api/students
 */
const getStudentsValidation = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),
  
  query('search')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Search query too long'),
  
  query('major_id')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Major ID must be a positive integer'),
  
  query('status')
    .optional()
    .isIn(['active', 'inactive', 'graduated', 'suspended'])
    .withMessage('Invalid status. Must be: active, inactive, graduated, or suspended'),
  
  query('enrollment_year')
    .optional()
    .isInt({ min: 2000, max: new Date().getFullYear() + 1 })
    .withMessage('Invalid enrollment year')
];

// ============================================
// PARAM VALIDATORS
// ============================================

/**
 * Validate student ID parameter
 */
const studentIdValidation = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('Student ID must be a positive integer')
];

/**
 * Validate student code parameter
 */
const studentCodeValidation = [
  param('code')
    .notEmpty()
    .withMessage('Student code is required')
    .trim()
    .isLength({ min: 5, max: 20 })
    .withMessage('Student code must be between 5 and 20 characters')
];

// ============================================
// BODY VALIDATORS
// ============================================

/**
 * Validate create student request
 */
const createStudentValidation = [
  body('email')
    .notEmpty()
    .withMessage('Email is required')
    .isEmail()
    .withMessage('Invalid email format')
    .normalizeEmail(),
  
  body('full_name')
    .notEmpty()
    .withMessage('Full name is required')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Full name must be between 2 and 100 characters'),
  
  body('student_code')
    .notEmpty()
    .withMessage('Student code is required')
    .trim()
    .isLength({ min: 5, max: 20 })
    .withMessage('Student code must be between 5 and 20 characters'),
  
  body('major_id')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Major ID must be a positive integer'),
  
  body('phone')
    .optional()
    .trim()
    .matches(/^[0-9]{10,11}$/)
    .withMessage('Phone must be 10-11 digits'),
  
  body('address')
    .optional()
    .trim()
    .isLength({ max: 255 })
    .withMessage('Address too long (max 255 characters)'),
  
  body('date_of_birth')
    .optional()
    .isISO8601()
    .withMessage('Invalid date format. Use YYYY-MM-DD'),
  
  body('gender')
    .optional()
    .isIn(['male', 'female', 'other'])
    .withMessage('Gender must be: male, female, or other'),
  
  body('status')
    .optional()
    .isIn(['active', 'inactive', 'graduated', 'suspended'])
    .withMessage('Status must be: active, inactive, graduated, or suspended'),
  
  body('gpa')
    .optional()
    .isFloat({ min: 0, max: 4 })
    .withMessage('GPA must be between 0 and 4'),
  
  body('enrollment_year')
    .optional()
    .isInt({ min: 2000, max: new Date().getFullYear() + 1 })
    .withMessage('Invalid enrollment year')
];

/**
 * Validate update student request
 */
const updateStudentValidation = [
  ...studentIdValidation,
  
  body('email')
    .optional()
    .isEmail()
    .withMessage('Invalid email format')
    .normalizeEmail(),
  
  body('full_name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Full name must be between 2 and 100 characters'),
  
  body('student_code')
    .optional()
    .trim()
    .isLength({ min: 5, max: 20 })
    .withMessage('Student code must be between 5 and 20 characters'),
  
  body('major_id')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Major ID must be a positive integer'),
  
  body('phone')
    .optional()
    .trim()
    .matches(/^[0-9]{10,11}$/)
    .withMessage('Phone must be 10-11 digits'),
  
  body('address')
    .optional()
    .trim()
    .isLength({ max: 255 })
    .withMessage('Address too long (max 255 characters)'),
  
  body('date_of_birth')
    .optional()
    .isISO8601()
    .withMessage('Invalid date format. Use YYYY-MM-DD'),
  
  body('gender')
    .optional()
    .isIn(['male', 'female', 'other'])
    .withMessage('Gender must be: male, female, or other'),
  
  body('status')
    .optional()
    .isIn(['active', 'inactive', 'graduated', 'suspended'])
    .withMessage('Status must be: active, inactive, graduated, or suspended'),
  
  body('gpa')
    .optional()
    .isFloat({ min: 0, max: 4 })
    .withMessage('GPA must be between 0 and 4'),
  
  body('enrollment_year')
    .optional()
    .isInt({ min: 2000, max: new Date().getFullYear() + 1 })
    .withMessage('Invalid enrollment year')
];

// ============================================
// BATCH OPERATION VALIDATORS
// ============================================

/**
 * Validate batch update request
 */
const batchUpdateValidation = [
  body('student_ids')
    .isArray({ min: 1 })
    .withMessage('student_ids must be a non-empty array'),
  
  body('student_ids.*')
    .isInt({ min: 1 })
    .withMessage('Each student ID must be a positive integer'),
  
  body('updates')
    .isObject()
    .withMessage('updates must be an object'),
  
  body('updates.status')
    .optional()
    .isIn(['active', 'inactive', 'graduated', 'suspended'])
    .withMessage('Invalid status'),
  
  body('updates.major_id')
    .optional()
    .isInt({ min: 1 })
    .withMessage('major_id must be a positive integer'),
  
  body('updates.enrollment_year')
    .optional()
    .isInt({ min: 2000, max: new Date().getFullYear() + 1 })
    .withMessage('Invalid enrollment year'),
  
  body('updates.gpa')
    .optional()
    .isFloat({ min: 0, max: 4 })
    .withMessage('GPA must be between 0 and 4')
];

/**
 * Validate batch delete request
 */
const batchDeleteValidation = [
  body('student_ids')
    .isArray({ min: 1 })
    .withMessage('student_ids must be a non-empty array'),
  
  body('student_ids.*')
    .isInt({ min: 1 })
    .withMessage('Each student ID must be a positive integer')
];

// ============================================
// IMPORT/EXPORT VALIDATORS
// ============================================

/**
 * Validate import query parameters
 */
const importValidation = [
  query('mode')
    .optional()
    .isIn(['validate', 'import'])
    .withMessage('mode must be either "validate" or "import"'),
  
  query('skip_errors')
    .optional()
    .isBoolean()
    .withMessage('skip_errors must be a boolean')
];

/**
 * Validate export query parameters
 */
const exportValidation = [
  query('format')
    .optional()
    .isIn(['xlsx', 'csv'])
    .withMessage('format must be either "xlsx" or "csv"'),
  
  query('major_id')
    .optional()
    .isInt({ min: 1 })
    .withMessage('major_id must be a positive integer'),
  
  query('status')
    .optional()
    .isIn(['active', 'inactive', 'graduated', 'suspended'])
    .withMessage('Invalid status'),
  
  query('enrollment_year')
    .optional()
    .isInt({ min: 2000, max: new Date().getFullYear() + 1 })
    .withMessage('Invalid enrollment year')
];

// ============================================
// EXPORTS
// ============================================

module.exports = {
  // Query validators
  getStudentsValidation,
  
  // Param validators
  studentIdValidation,
  studentCodeValidation,
  
  // Body validators
  createStudentValidation,
  updateStudentValidation,
  
  // Batch operations
  batchUpdateValidation,
  batchDeleteValidation,
  
  // Import/Export
  importValidation,
  exportValidation
};
