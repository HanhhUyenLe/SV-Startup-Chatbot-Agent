/**
 * Student Dashboard Routes
 * Routes for dashboard-specific data using course_schedules, attendance_records, exams, tuition tables
 */

const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/student-dashboard.controller');
const { authenticate } = require('../middlewares/auth.middleware');

/**
 * @route   GET /api/student/dashboard/schedule
 * @desc    Get student's weekly course schedule
 * @access  Private (Student only)
 * @query   {number} semester - Semester number (default: 1)
 * @query   {number} year - Academic year (default: 2024)
 */
router.get('/schedule', authenticate, dashboardController.getWeeklySchedule);

/**
 * @route   GET /api/student/dashboard/attendance
 * @desc    Get student's attendance summary with statistics
 * @access  Private (Student only)
 * @query   {number} semester - Semester number (default: 1)
 * @query   {number} year - Academic year (default: 2024)
 */
router.get('/attendance', authenticate, dashboardController.getAttendanceSummary);

/**
 * @route   GET /api/student/dashboard/exams
 * @desc    Get upcoming exams for student's enrolled courses
 * @access  Private (Student only)
 * @query   {string} semester - Semester (default: '1')
 * @query   {number} year - Academic year (default: 2024)
 * @query   {number} limit - Maximum number of exams to return (default: 10)
 */
router.get('/exams', authenticate, dashboardController.getUpcomingExams);

/**
 * @route   GET /api/student/dashboard/tuition
 * @desc    Get tuition payment status and summary
 * @access  Private (Student only)
 * @query   {string} semester - Semester (default: '1')
 * @query   {number} year - Academic year (default: 2024)
 */
router.get('/tuition', authenticate, dashboardController.getTuitionStatus);

/**
 * @route   GET /api/student/dashboard/grades
 * @desc    Get student's grades and GPA
 * @access  Private (Student only)
 * @query   {number} semester - Semester number (optional)
 * @query   {number} year - Academic year (optional)
 */
router.get('/grades', authenticate, dashboardController.getStudentGrades);

module.exports = router;
