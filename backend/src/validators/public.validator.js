/**
 * Public API Validators
 * Validation rules cho public endpoints
 * Sử dụng express-validator
 * 
 * @author GitHub Copilot
 * @date 2025-11-09
 */

const { body, query, param } = require('express-validator');
const { handleValidationErrors } = require('../middlewares/validation.middleware');

/**
 * Validation cho Contact Form
 * POST /api/public/contact
 */
exports.validateContact = [
  body('name')
    .notEmpty().withMessage('Tên không được để trống')
    .isLength({ min: 2, max: 100 }).withMessage('Tên phải từ 2-100 ký tự')
    .trim(),
  
  body('email')
    .notEmpty().withMessage('Email không được để trống')
    .isEmail().withMessage('Email không hợp lệ')
    .normalizeEmail(),
  
  body('phone')
    .optional()
    .matches(/^[0-9]{10,11}$/).withMessage('Số điện thoại phải có 10-11 chữ số')
    .trim(),
  
  body('subject')
    .notEmpty().withMessage('Chủ đề không được để trống')
    .isLength({ min: 5, max: 200 }).withMessage('Chủ đề phải từ 5-200 ký tự')
    .trim(),
  
  body('message')
    .notEmpty().withMessage('Nội dung không được để trống')
    .isLength({ min: 10, max: 1000 }).withMessage('Nội dung phải từ 10-1000 ký tự')
    .trim(),
  
  handleValidationErrors
];

/**
 * Validation cho Resources Query
 * GET /api/public/resources
 */
exports.validateResourceQuery = [
  query('type')
    .optional()
    .isIn(['document', 'video', 'link', 'tool'])
    .withMessage('Loại tài nguyên không hợp lệ'),
  
  query('category')
    .optional()
    .isString().withMessage('Danh mục phải là chuỗi')
    .isLength({ max: 100 }).withMessage('Danh mục quá dài'),
  
  query('major_id')
    .optional()
    .isInt({ min: 1 }).withMessage('major_id không hợp lệ')
    .toInt(),
  
  query('page')
    .optional()
    .isInt({ min: 1 }).withMessage('Trang phải >= 1')
    .toInt(),
  
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 }).withMessage('Limit phải từ 1-100')
    .toInt(),
  
  handleValidationErrors
];

/**
 * Validation cho Testimonials Query
 * GET /api/public/testimonials
 */
exports.validateTestimonialsQuery = [
  query('limit')
    .optional()
    .isInt({ min: 1, max: 50 }).withMessage('Limit phải từ 1-50')
    .toInt(),
  
  handleValidationErrors
];

/**
 * Validation cho Programs Query
 * GET /api/public/programs
 */
exports.validateProgramsQuery = [
  query('faculty_id')
    .optional()
    .isInt({ min: 1 }).withMessage('faculty_id không hợp lệ')
    .toInt(),
  
  query('level')
    .optional()
    .isIn(['undergraduate', 'graduate', 'postgraduate'])
    .withMessage('Level không hợp lệ'),
  
  query('search')
    .optional()
    .isString()
    .isLength({ max: 100 }).withMessage('Từ khóa tìm kiếm quá dài')
    .trim(),
  
  query('page')
    .optional()
    .isInt({ min: 1 }).withMessage('Trang phải >= 1')
    .toInt(),
  
  query('limit')
    .optional()
    .isInt({ min: 1, max: 50 }).withMessage('Limit phải từ 1-50')
    .toInt(),
  
  handleValidationErrors
];

/**
 * Validation cho Program ID
 * GET /api/public/programs/:id
 */
exports.validateProgramId = [
  param('id')
    .isInt({ min: 1 }).withMessage('Program ID không hợp lệ')
    .toInt(),
  
  handleValidationErrors
];

/**
 * Validation cho Admission Query
 * GET /api/public/admission-info
 */
exports.validateAdmissionQuery = [
  query('year')
    .optional()
    .isInt({ min: 2020, max: 2030 }).withMessage('Năm không hợp lệ')
    .toInt(),
  
  handleValidationErrors
];

/**
 * Validation cho News Query (Public)
 * GET /api/public/news
 */
exports.validateNewsQuery = [
  query('category')
    .optional()
    .isString()
    .isLength({ max: 50 }).withMessage('Danh mục quá dài')
    .trim(),
  
  query('search')
    .optional()
    .isString()
    .isLength({ max: 100 }).withMessage('Từ khóa tìm kiếm quá dài')
    .trim(),
  
  query('page')
    .optional()
    .isInt({ min: 1 }).withMessage('Trang phải >= 1')
    .toInt(),
  
  query('limit')
    .optional()
    .isInt({ min: 1, max: 50 }).withMessage('Limit phải từ 1-50')
    .toInt(),
  
  handleValidationErrors
];

/**
 * Validation cho Resource Download
 * GET /api/public/resources/:id/download
 */
exports.validateResourceId = [
  param('id')
    .isInt({ min: 1 }).withMessage('Resource ID không hợp lệ')
    .toInt(),
  
  handleValidationErrors
];

/**
 * Validation cho Major ID param
 * GET /api/public/admission/scores/by-major/:majorId
 * GET /api/public/resources/by-major/:majorId
 */
exports.validateMajorId = [
  param('majorId')
    .isInt({ min: 1 }).withMessage('Major ID không hợp lệ')
    .toInt(),
  
  handleValidationErrors
];
