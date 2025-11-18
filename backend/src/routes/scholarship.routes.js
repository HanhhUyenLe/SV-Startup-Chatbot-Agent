/**
 * ========================================
 * SCHOLARSHIP ROUTES
 * Student scholarship viewing and application endpoints
 * ========================================
 */

const express = require('express');
const router = express.Router();
const scholarshipController = require('../controllers/scholarship.controller');
const { authenticate, isStudent } = require('../middlewares/auth.middleware');

/**
 * @route   GET /api/students/scholarships
 * @desc    Get all available scholarships
 * @query   type, status, min_amount, max_amount
 * @access  Private (Student)
 */
router.get(
  '/',
  authenticate,
  isStudent,
  scholarshipController.getAvailableScholarships
);

/**
 * @route   GET /api/students/scholarships/my-applications
 * @desc    Get student's scholarship applications
 * @access  Private (Student)
 */
router.get(
  '/my-applications',
  authenticate,
  isStudent,
  scholarshipController.getMyApplications
);

/**
 * @route   GET /api/students/scholarships/statistics
 * @desc    Get scholarship statistics
 * @access  Private (Student)
 */
router.get(
  '/statistics',
  authenticate,
  isStudent,
  scholarshipController.getScholarshipStatistics
);

/**
 * @route   GET /api/students/scholarships/:id
 * @desc    Get scholarship details
 * @access  Private (Student)
 */
router.get(
  '/:id',
  authenticate,
  isStudent,
  scholarshipController.getScholarshipById
);

/**
 * @route   POST /api/students/scholarships/:id/apply
 * @desc    Apply for scholarship
 * @access  Private (Student)
 */
router.post(
  '/:id/apply',
  authenticate,
  isStudent,
  scholarshipController.applyForScholarship
);

/**
 * @route   DELETE /api/students/scholarships/applications/:id
 * @desc    Withdraw scholarship application
 * @access  Private (Student)
 */
router.delete(
  '/applications/:id',
  authenticate,
  isStudent,
  scholarshipController.withdrawApplication
);

module.exports = router;
