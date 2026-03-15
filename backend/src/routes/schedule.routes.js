// ========================================
// SCHEDULE ROUTES
// Student schedule/timetable endpoints
// ========================================

const express = require('express');
const router = express.Router();
const scheduleController = require('../controllers/schedule.controller');
const { authenticate, isStudent } = require('../middlewares/auth.middleware');

/**
 * @route   GET /api/students/schedule
 * @desc    Get student schedule (week/month view)
 * @query   startDate, endDate, view (week|month|day)
 * @access  Private (Student)
 */
router.get(
  '/',
  authenticate,
  isStudent,
  scheduleController.getMySchedule
);

/**
 * @route   GET /api/students/schedule/today
 * @desc    Get today's schedule
 * @access  Private (Student)
 */
router.get(
  '/today',
  authenticate,
  isStudent,
  scheduleController.getTodaySchedule
);

/**
 * @route   GET /api/students/schedule/upcoming
 * @desc    Get upcoming classes (next 7 days)
 * @query   days (number of days to look ahead)
 * @access  Private (Student)
 */
router.get(
  '/upcoming',
  authenticate,
  isStudent,
  scheduleController.getUpcomingSchedule
);

/**
 * @route   GET /api/students/schedule/statistics
 * @desc    Get schedule statistics
 * @access  Private (Student)
 */
router.get(
  '/statistics',
  authenticate,
  isStudent,
  scheduleController.getScheduleStatistics
);

/**
 * @route   GET /api/students/schedule/export
 * @desc    Export schedule to iCal or JSON
 * @query   format (ical|json)
 * @access  Private (Student)
 */
router.get(
  '/export',
  authenticate,
  isStudent,
  scheduleController.exportSchedule
);

/**
 * @route   GET /api/students/schedule/conflicts
 * @desc    Detect schedule conflicts (overlapping times)
 * @access  Private (Student)
 */
router.get(
  '/conflicts',
  authenticate,
  isStudent,
  scheduleController.getScheduleConflicts
);

/**
 * @route   GET /api/students/schedule/current
 * @desc    Get currently active class (happening now)
 * @access  Private (Student)
 */
router.get(
  '/current',
  authenticate,
  isStudent,
  scheduleController.getCurrentClass
);

/**
 * @route   GET /api/students/schedule/next
 * @desc    Get next upcoming class from current time
 * @access  Private (Student)
 */
router.get(
  '/next',
  authenticate,
  isStudent,
  scheduleController.getNextClass
);

/**
 * @route   GET /api/students/schedule/attendance
 * @desc    Get schedule with attendance status
 * @query   week, month
 * @access  Private (Student)
 */
router.get(
  '/attendance',
  authenticate,
  isStudent,
  scheduleController.getScheduleWithAttendance
);

/**
 * @route   GET /api/students/schedule/filter
 * @desc    Filter schedule by course, instructor, room, day
 * @query   course_id, course_code, day, room, instructor
 * @access  Private (Student)
 */
router.get(
  '/filter',
  authenticate,
  isStudent,
  scheduleController.filterSchedule
);

module.exports = router;
