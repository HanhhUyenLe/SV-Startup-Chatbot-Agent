// ========================================
// TUITION ROUTES
// Student tuition and payment endpoints
// ========================================

const express = require('express');
const router = express.Router();
const tuitionController = require('../controllers/tuition.controller');
const { authenticate, isStudent } = require('../middlewares/auth.middleware');

/**
 * @route   GET /api/students/tuition
 * @desc    Get all tuition information for student
 * @query   semester, year, status
 * @access  Private (Student)
 */
router.get(
  '/',
  authenticate,
  isStudent,
  tuitionController.getMyTuition
);

/**
 * @route   GET /api/students/tuition/payments
 * @desc    Get payment history
 * @query   semester, year, limit, offset
 * @access  Private (Student)
 */
router.get(
  '/payments',
  authenticate,
  isStudent,
  tuitionController.getPaymentHistory
);

/**
 * @route   GET /api/students/tuition/debt
 * @desc    Get current debt/outstanding balance
 * @access  Private (Student)
 */
router.get(
  '/debt',
  authenticate,
  isStudent,
  tuitionController.getCurrentDebt
);

/**
 * @route   GET /api/students/tuition/semester/:semester
 * @desc    Get tuition for specific semester
 * @param   semester - Semester number (1, 2, 3)
 * @query   year - Academic year (e.g., 2024)
 * @access  Private (Student)
 */
router.get(
  '/semester/:semester',
  authenticate,
  isStudent,
  tuitionController.getTuitionBySemester
);

/**
 * @route   POST /api/students/tuition/payment/initiate
 * @desc    Initiate online payment (VNPay/MoMo)
 * @body    tuitionId, amount, paymentMethod
 * @access  Private (Student)
 */
router.post(
  '/payment/initiate',
  authenticate,
  isStudent,
  tuitionController.initiatePayment
);

module.exports = router;
