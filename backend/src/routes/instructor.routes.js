const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../middlewares/auth.middleware');

// Import controllers
const dashboardController = require('../controllers/instructor/instructor-dashboard.controller');
const classesController = require('../controllers/instructor/instructor-classes.controller');
const scheduleController = require('../controllers/instructor/schedule.controller');
const attendanceController = require('../controllers/instructor-attendance.controller');
const gradesController = require('../controllers/instructor-grades.controller');

/**
 * All instructor routes require authentication and instructor role
 */
router.use(authenticate);
router.use(authorize(['instructor', 'admin']));

/**
 * Dashboard routes
 */
router.get('/dashboard', dashboardController.getDashboardStats);

/**
 * Classes routes
 */
router.get('/classes', classesController.getInstructorClasses);
router.get('/classes/:classId', classesController.getClassDetail);
router.get('/classes/:classId/students', classesController.getClassStudents);

/**
 * Schedule routes
 */
router.get('/schedule', scheduleController.getInstructorSchedule);

/**
 * Attendance routes
 */
router.get('/attendance', attendanceController.getAttendanceRecords);
router.post('/attendance', attendanceController.recordAttendance);
router.get('/attendance/summary', attendanceController.getAttendanceSummary);
router.get('/attendance/export/:scheduleId', attendanceController.exportAttendance);

/**
 * Grades routes
 */
router.get('/grades', gradesController.getGrades);
router.post('/grades', gradesController.inputGrades);
router.get('/grades/statistics', gradesController.getGradeStatistics);
router.get('/grades/export/:classId', gradesController.exportGrades);

module.exports = router;
