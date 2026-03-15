const { body } = require('express-validator');

/**
 * Authentication Validators
 * Tất cả validation rules cho Auth endpoints
 */

// ============================================
// REGISTER VALIDATION
// ============================================

/**
 * Validate user registration request
 */
const registerValidation = [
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
    .withMessage('Password must be at least 6 characters')
    .matches(/^(?=.*[a-z])(?=.*[0-9])/)
    .withMessage('Password must contain at least 1 letter and 1 number'),
  
  body('full_name')
    .notEmpty()
    .withMessage('Full name is required')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Full name must be between 2 and 100 characters')
    .matches(/^[a-zA-ZÀ-ỹ\s]+$/)
    .withMessage('Full name can only contain letters and spaces'),
  
  body('role')
    .optional()
    .isIn(['admin', 'student', 'instructor'])
    .withMessage('Role must be either admin, student, or instructor'),
  
  body('student_code')
    .if(body('role').equals('student'))
    .notEmpty()
    .withMessage('Student code is required for student role')
    .trim()
    .isLength({ min: 5, max: 20 })
    .withMessage('Student code must be between 5 and 20 characters')
    .matches(/^[A-Z0-9]+$/i)
    .withMessage('Student code can only contain letters and numbers'),
  
  body('enrollment_year')
    .optional()
    .isInt({ min: 2000, max: new Date().getFullYear() + 1 })
    .withMessage(`Enrollment year must be between 2000 and ${new Date().getFullYear() + 1}`)
];

// ============================================
// LOGIN VALIDATION
// ============================================

/**
 * Validate login request
 */
const loginValidation = [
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
    .withMessage('Password must be at least 6 characters')
];

// ============================================
// PASSWORD CHANGE VALIDATION
// ============================================

/**
 * Validate change password request
 */
const changePasswordValidation = [
  body('current_password')
    .notEmpty()
    .withMessage('Current password is required'),
  
  body('new_password')
    .notEmpty()
    .withMessage('New password is required')
    .isLength({ min: 6 })
    .withMessage('New password must be at least 6 characters')
    .matches(/^(?=.*[a-z])(?=.*[0-9])/)
    .withMessage('New password must contain at least 1 letter and 1 number')
    .custom((value, { req }) => {
      if (value === req.body.current_password) {
        throw new Error('New password must be different from current password');
      }
      return true;
    }),
  
  body('confirm_password')
    .notEmpty()
    .withMessage('Password confirmation is required')
    .custom((value, { req }) => {
      if (value !== req.body.new_password) {
        throw new Error('Password confirmation does not match new password');
      }
      return true;
    })
];

// ============================================
// PASSWORD RESET VALIDATION
// ============================================

/**
 * Validate forgot password request
 */
const forgotPasswordValidation = [
  body('email')
    .notEmpty()
    .withMessage('Email is required')
    .isEmail()
    .withMessage('Valid email is required')
    .normalizeEmail()
];

/**
 * Validate reset password request
 */
const resetPasswordValidation = [
  body('token')
    .notEmpty()
    .withMessage('Reset token is required'),
  
  body('password')
    .notEmpty()
    .withMessage('New password is required')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters')
    .matches(/^(?=.*[a-z])(?=.*[0-9])/)
    .withMessage('Password must contain at least 1 letter and 1 number'),
  
  body('confirm_password')
    .notEmpty()
    .withMessage('Password confirmation is required')
    .custom((value, { req }) => {
      if (value !== req.body.password) {
        throw new Error('Password confirmation does not match');
      }
      return true;
    })
];

// ============================================
// PROFILE UPDATE VALIDATION
// ============================================

/**
 * Validate update profile request
 */
const updateProfileValidation = [
  body('full_name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Full name must be between 2 and 100 characters')
    .matches(/^[a-zA-ZÀ-ỹ\s]+$/)
    .withMessage('Full name can only contain letters and spaces'),
  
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
    .withMessage('Invalid date format. Use YYYY-MM-DD')
    .custom((value) => {
      const birthDate = new Date(value);
      const today = new Date();
      const age = today.getFullYear() - birthDate.getFullYear();
      if (age < 16 || age > 100) {
        throw new Error('Age must be between 16 and 100');
      }
      return true;
    }),
  
  body('gender')
    .optional()
    .isIn(['male', 'female', 'other'])
    .withMessage('Gender must be: male, female, or other')
];

// ============================================
// EXPORTS
// ============================================

module.exports = {
  registerValidation,
  loginValidation,
  changePasswordValidation,
  forgotPasswordValidation,
  resetPasswordValidation,
  updateProfileValidation
};
