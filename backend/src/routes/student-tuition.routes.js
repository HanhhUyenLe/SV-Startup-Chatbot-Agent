// backend/src/routes/student-tuition.routes.js
const express = require('express');
const router = express.Router();
const tuitionController = require('../controllers/student/tuition.controller');
const { authenticate, isStudent } = require('../middlewares/auth.middleware');

/**
 * @route   GET /api/student/tuition
 * @desc    Get student's tuition information and payment history
 * @access  Private (Student only)
 */
router.get('/', authenticate, isStudent, tuitionController.getTuitionInfo);

module.exports = router;
