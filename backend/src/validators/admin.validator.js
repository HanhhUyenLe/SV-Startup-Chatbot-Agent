const { body, param, query } = require('express-validator');

/**
 * Admin Validators
 * Validation rules cho Admin-specific endpoints
 */

// ============================================
// USER MANAGEMENT VALIDATION
// ============================================

/**
 * Validate create user request (Admin only)
 */
const createUserValidation = [
  body('email')
    .notEmpty()
    .withMessage('Email is required')
    .isEmail()
    .withMessage('Valid email is required')
    .normalizeEmail(),
  
  body('password')
    .notEmpty()
    .withMessage('Password is required')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters'),
  
  body('full_name')
    .notEmpty()
    .withMessage('Full name is required')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Full name must be between 2 and 100 characters'),
  
  body('role')
    .notEmpty()
    .withMessage('Role is required')
    .isIn(['admin', 'student', 'instructor'])
    .withMessage('Role must be either admin, student, or instructor'),
  
  body('status')
    .optional()
    .isIn(['active', 'inactive', 'suspended'])
    .withMessage('Status must be: active, inactive, or suspended')
];

/**
 * Validate update user request (Admin only)
 */
const updateUserValidation = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('User ID must be a positive integer'),
  
  body('email')
    .optional()
    .isEmail()
    .withMessage('Valid email is required')
    .normalizeEmail(),
  
  body('full_name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Full name must be between 2 and 100 characters'),
  
  body('role')
    .optional()
    .isIn(['admin', 'student', 'instructor'])
    .withMessage('Role must be either admin, student, or instructor'),
  
  body('status')
    .optional()
    .isIn(['active', 'inactive', 'suspended'])
    .withMessage('Status must be: active, inactive, or suspended')
];

/**
 * Validate delete user request (Admin only)
 */
const deleteUserValidation = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('User ID must be a positive integer')
];

// ============================================
// DASHBOARD VALIDATION
// ============================================

/**
 * Validate dashboard query parameters
 */
const dashboardValidation = [
  query('period')
    .optional()
    .isIn(['day', 'week', 'month', 'year'])
    .withMessage('period must be: day, week, month, or year'),
  
  query('start_date')
    .optional()
    .isISO8601()
    .withMessage('start_date must be a valid date (YYYY-MM-DD)'),
  
  query('end_date')
    .optional()
    .isISO8601()
    .withMessage('end_date must be a valid date (YYYY-MM-DD)')
    .custom((value, { req }) => {
      if (req.query.start_date && value < req.query.start_date) {
        throw new Error('end_date must be after start_date');
      }
      return true;
    })
];

// ============================================
// STATISTICS VALIDATION
// ============================================

/**
 * Validate statistics query parameters
 */
const statisticsValidation = [
  query('type')
    .optional()
    .isIn(['students', 'news', 'chat', 'users'])
    .withMessage('type must be: students, news, chat, or users'),
  
  query('group_by')
    .optional()
    .isIn(['major', 'status', 'year', 'month', 'day'])
    .withMessage('group_by must be: major, status, year, month, or day'),
  
  query('start_date')
    .optional()
    .isISO8601()
    .withMessage('start_date must be a valid date'),
  
  query('end_date')
    .optional()
    .isISO8601()
    .withMessage('end_date must be a valid date')
];

// ============================================
// BULK OPERATIONS VALIDATION
// ============================================

/**
 * Validate bulk action request
 */
const bulkActionValidation = [
  body('ids')
    .isArray({ min: 1 })
    .withMessage('ids must be a non-empty array'),
  
  body('ids.*')
    .isInt({ min: 1 })
    .withMessage('Each ID must be a positive integer'),
  
  body('action')
    .notEmpty()
    .withMessage('action is required')
    .isIn(['activate', 'deactivate', 'delete', 'suspend'])
    .withMessage('action must be: activate, deactivate, delete, or suspend'),
  
  body('reason')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('reason must not exceed 500 characters')
];

// ============================================
// SYSTEM SETTINGS VALIDATION
// ============================================

/**
 * Validate system settings update
 */
const updateSettingsValidation = [
  body('setting_key')
    .notEmpty()
    .withMessage('setting_key is required')
    .trim()
    .isLength({ min: 3, max: 50 })
    .withMessage('setting_key must be between 3 and 50 characters'),
  
  body('setting_value')
    .notEmpty()
    .withMessage('setting_value is required'),
  
  body('description')
    .optional()
    .trim()
    .isLength({ max: 255 })
    .withMessage('description must not exceed 255 characters')
];

// ============================================
// AUDIT LOG VALIDATION
// ============================================

/**
 * Validate audit log query parameters
 */
const auditLogValidation = [
  query('user_id')
    .optional()
    .isInt({ min: 1 })
    .withMessage('user_id must be a positive integer'),
  
  query('action')
    .optional()
    .isIn(['create', 'read', 'update', 'delete', 'login', 'logout'])
    .withMessage('action must be: create, read, update, delete, login, or logout'),
  
  query('entity_type')
    .optional()
    .isIn(['user', 'student', 'news', 'major', 'chat'])
    .withMessage('entity_type must be: user, student, news, major, or chat'),
  
  query('start_date')
    .optional()
    .isISO8601()
    .withMessage('start_date must be a valid date'),
  
  query('end_date')
    .optional()
    .isISO8601()
    .withMessage('end_date must be a valid date'),
  
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('page must be a positive integer'),
  
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('limit must be between 1 and 100')
];

// ============================================
// EXPORTS
// ============================================

module.exports = {
  // User management
  createUserValidation,
  updateUserValidation,
  deleteUserValidation,
  
  // Dashboard & stats
  dashboardValidation,
  statisticsValidation,
  
  // Bulk operations
  bulkActionValidation,
  
  // System settings
  updateSettingsValidation,
  
  // Audit logs
  auditLogValidation
};
