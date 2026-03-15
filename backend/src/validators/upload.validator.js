const { body, query } = require('express-validator');

/**
 * Upload Validators
 * Validation rules cho file upload endpoints
 */

// ============================================
// PHOTO UPLOAD VALIDATION
// ============================================

/**
 * Validate photo upload request
 * Note: File type validation được handle bởi multer middleware
 */
const photoUploadValidation = [
  // File validation được handle bởi multer config trong routes
  // Chỉ validate các fields khác nếu cần
];

// ============================================
// EXCEL IMPORT VALIDATION
// ============================================

/**
 * Validate Excel import query parameters
 */
const excelImportValidation = [
  query('mode')
    .optional()
    .isIn(['validate', 'import'])
    .withMessage('mode must be either "validate" or "import"'),
  
  query('skip_errors')
    .optional()
    .isBoolean()
    .withMessage('skip_errors must be a boolean value'),
  
  query('update_existing')
    .optional()
    .isBoolean()
    .withMessage('update_existing must be a boolean value')
];

// ============================================
// EXCEL EXPORT VALIDATION
// ============================================

/**
 * Validate Excel export query parameters
 */
const excelExportValidation = [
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
    .withMessage('status must be: active, inactive, graduated, or suspended'),
  
  query('enrollment_year')
    .optional()
    .isInt({ min: 2000, max: new Date().getFullYear() + 1 })
    .withMessage('Invalid enrollment year'),
  
  query('include_fields')
    .optional()
    .isString()
    .withMessage('include_fields must be a comma-separated string'),
  
  query('exclude_fields')
    .optional()
    .isString()
    .withMessage('exclude_fields must be a comma-separated string')
];

// ============================================
// FILE SIZE & TYPE CONSTANTS
// ============================================

const UPLOAD_LIMITS = {
  PHOTO: {
    MAX_SIZE: 5 * 1024 * 1024, // 5MB
    ALLOWED_TYPES: ['image/jpeg', 'image/png', 'image/gif', 'image/jpg'],
    ALLOWED_EXTENSIONS: ['.jpg', '.jpeg', '.png', '.gif']
  },
  EXCEL: {
    MAX_SIZE: 5 * 1024 * 1024, // 5MB
    ALLOWED_TYPES: [
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', // .xlsx
      'application/vnd.ms-excel', // .xls
      'application/octet-stream' // Some systems
    ],
    ALLOWED_EXTENSIONS: ['.xlsx', '.xls']
  },
  DOCUMENT: {
    MAX_SIZE: 10 * 1024 * 1024, // 10MB
    ALLOWED_TYPES: [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ],
    ALLOWED_EXTENSIONS: ['.pdf', '.doc', '.docx']
  }
};

// ============================================
// EXPORTS
// ============================================

module.exports = {
  photoUploadValidation,
  excelImportValidation,
  excelExportValidation,
  UPLOAD_LIMITS
};
