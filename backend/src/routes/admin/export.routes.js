const express = require('express');
const router = express.Router();
const { query } = require('express-validator');
const { authenticate, authorize } = require('../../middlewares/auth.middleware');
const { handleValidationErrors } = require('../../middlewares/validation.middleware');

const exportController = require('../../controllers/admin/export.controller');

/**
 * All routes require admin authentication
 */
router.use(authenticate);
router.use(authorize(['admin']));

/**
 * @route   GET /api/admin/export/students
 * @desc    Export all students to Excel
 * @access  Private (Admin)
 */
router.get(
  '/students',
  [
    query('status').optional().isIn(['active', 'inactive', 'graduated', 'suspended']),
    query('major_id').optional().isInt(),
    query('enrollment_year').optional().isInt(),
    handleValidationErrors
  ],
  exportController.exportStudents
);

/**
 * @route   GET /api/admin/export/grades
 * @desc    Export grade report to Excel
 * @access  Private (Admin)
 */
router.get(
  '/grades',
  [
    query('course_id').optional().isInt(),
    query('semester').optional().isString(),
    query('academic_year').optional().isInt(),
    handleValidationErrors
  ],
  exportController.exportGrades
);

/**
 * @route   GET /api/admin/export/tuition
 * @desc    Export tuition report to Excel
 * @access  Private (Admin)
 */
router.get(
  '/tuition',
  [
    query('semester').optional().isString(),
    query('academic_year').optional().isInt(),
    query('status').optional().isIn(['unpaid', 'partial', 'paid', 'overdue']),
    handleValidationErrors
  ],
  exportController.exportTuition
);

/**
 * @route   GET /api/admin/export/scholarships
 * @desc    Export scholarship applications to Excel
 * @access  Private (Admin)
 */
router.get(
  '/scholarships',
  [
    query('scholarship_id').optional().isInt(),
    query('status').optional().isIn(['pending', 'approved', 'rejected', 'awarded']),
    query('academic_year').optional().isInt(),
    handleValidationErrors
  ],
  exportController.exportScholarships
);

module.exports = router;
