// backend/src/routes/student-schedule.routes.js
const express = require('express');
const router = express.Router();
const scheduleController = require('../controllers/student/schedule.controller');
const { authenticate, isStudent } = require('../middlewares/auth.middleware');

/**
 * @route   GET /api/student/schedule
 * @desc    Get student's weekly class schedule
 * @access  Private (Student only)
 */
router.get('/', authenticate, isStudent, scheduleController.getStudentSchedule);

module.exports = router;
