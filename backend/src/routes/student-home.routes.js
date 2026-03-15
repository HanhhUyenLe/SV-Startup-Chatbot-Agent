const express = require('express');
const router = express.Router();
const { query } = require('express-validator');
const { authenticate } = require('../middlewares/auth.middleware');
const { handleValidationErrors } = require('../middlewares/validation.middleware');
const studentHomeController = require('../controllers/student-home.controller');

/**
 * @swagger
 * tags:
 *   name: Student Home Dashboard
 *   description: APIs for student home dashboard (today schedule, attendance, exams, tuition)
 */

/**
 * @swagger
 * /api/student-home/schedule/today:
 *   get:
 *     summary: Get today's class schedule
 *     description: Returns today's classes for the logged-in student
 *     tags: [Student Home Dashboard]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Today's schedule retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     date:
 *                       type: string
 *                       format: date
 *                       example: "2024-11-14"
 *                     day_of_week:
 *                       type: string
 *                       example: "monday"
 *                     schedules:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           id:
 *                             type: integer
 *                           course_code:
 *                             type: string
 *                             example: "CNTT101"
 *                           course_name:
 *                             type: string
 *                             example: "Lập trình căn bản"
 *                           room:
 *                             type: string
 *                             example: "A201"
 *                           building:
 *                             type: string
 *                             example: "Tòa nhà A"
 *                           instructor:
 *                             type: string
 *                             example: "TS. Nguyễn Văn A"
 *                           start_time:
 *                             type: string
 *                             example: "07:30"
 *                           end_time:
 *                             type: string
 *                             example: "10:00"
 *                           period:
 *                             type: string
 *                             example: "1-3"
 *                           credits:
 *                             type: integer
 *                             example: 3
 *                     total_classes:
 *                       type: integer
 *                       example: 2
 *                 message:
 *                   type: string
 *                   example: "Bạn có 2 lớp học hôm nay"
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Student record not found
 */
router.get('/schedule/today', authenticate, studentHomeController.getTodaySchedule);

/**
 * @swagger
 * /api/student-home/attendance/stats:
 *   get:
 *     summary: Get attendance statistics
 *     description: Returns attendance stats for current semester and by course
 *     tags: [Student Home Dashboard]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Attendance stats retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     current_semester:
 *                       type: object
 *                       properties:
 *                         semester:
 *                           type: integer
 *                           example: 1
 *                         year:
 *                           type: integer
 *                           example: 2024
 *                         total_sessions:
 *                           type: integer
 *                           example: 30
 *                         attended:
 *                           type: integer
 *                           example: 24
 *                         absent:
 *                           type: integer
 *                           example: 4
 *                         late:
 *                           type: integer
 *                           example: 2
 *                         attendance_rate:
 *                           type: number
 *                           format: float
 *                           example: 80.0
 *                         status:
 *                           type: string
 *                           enum: [good, warning, danger]
 *                           example: "warning"
 *                     by_course:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           course_code:
 *                             type: string
 *                           course_name:
 *                             type: string
 *                           total_sessions:
 *                             type: integer
 *                           attended:
 *                             type: integer
 *                           absent:
 *                             type: integer
 *                           late:
 *                             type: integer
 *                           attendance_rate:
 *                             type: number
 *                           status:
 *                             type: string
 *                     alerts:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           course_code:
 *                             type: string
 *                           course_name:
 *                             type: string
 *                           message:
 *                             type: string
 *                           severity:
 *                             type: string
 *                 message:
 *                   type: string
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Student record not found
 */
router.get('/attendance/stats', authenticate, studentHomeController.getAttendanceStats);

/**
 * @swagger
 * /api/student-home/exams/upcoming:
 *   get:
 *     summary: Get upcoming exams
 *     description: Returns list of upcoming exams sorted by date
 *     tags: [Student Home Dashboard]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 5
 *           minimum: 1
 *           maximum: 20
 *         description: Number of exams to return
 *     responses:
 *       200:
 *         description: Upcoming exams retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     exams:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           id:
 *                             type: integer
 *                           course_code:
 *                             type: string
 *                           course_name:
 *                             type: string
 *                           exam_type:
 *                             type: string
 *                             enum: [midterm, final]
 *                           exam_date:
 *                             type: string
 *                             format: date
 *                           exam_time:
 *                             type: string
 *                           duration_minutes:
 *                             type: integer
 *                           room:
 *                             type: string
 *                           building:
 *                             type: string
 *                           note:
 *                             type: string
 *                           days_until:
 *                             type: integer
 *                     total:
 *                       type: integer
 *                       example: 3
 *                     nearest_exam:
 *                       type: object
 *                       nullable: true
 *                 message:
 *                   type: string
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Student record not found
 */
router.get(
  '/exams/upcoming',
  authenticate,
  [
    query('limit').optional().isInt({ min: 1, max: 20 }).toInt().withMessage('Limit must be between 1 and 20'),
    handleValidationErrors
  ],
  studentHomeController.getUpcomingExams
);

/**
 * @swagger
 * /api/student-home/tuition/status:
 *   get:
 *     summary: Get tuition payment status
 *     description: Returns current semester tuition status and payment history
 *     tags: [Student Home Dashboard]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Tuition status retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     current_semester:
 *                       type: object
 *                       properties:
 *                         semester:
 *                           type: integer
 *                         year:
 *                           type: integer
 *                         total_fee:
 *                           type: integer
 *                         paid:
 *                           type: integer
 *                         debt:
 *                           type: integer
 *                         payment_deadline:
 *                           type: string
 *                           format: date
 *                         days_until_deadline:
 *                           type: integer
 *                         status:
 *                           type: string
 *                           enum: [paid, partial, unpaid, overdue]
 *                         payment_history:
 *                           type: array
 *                           items:
 *                             type: object
 *                     total_debt:
 *                       type: integer
 *                       example: 10000000
 *                     upcoming_deadline:
 *                       type: object
 *                       nullable: true
 *                     alerts:
 *                       type: array
 *                       items:
 *                         type: object
 *                 message:
 *                   type: string
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Student record not found
 */
router.get('/tuition/status', authenticate, studentHomeController.getTuitionStatus);

module.exports = router;
