/**
 * Student API Routes - For authenticated students
 * Routes dành cho sinh viên đã đăng nhập
 * Base path: /api/student
 */

const express = require('express');
const { body, query } = require('express-validator');

const router = express.Router();

const studentApiController = require('../controllers/student-api.controller');
const { authenticate } = require('../middlewares/auth.middleware');
const { handleValidationErrors } = require('../middlewares/validation.middleware');

/**
 * @swagger
 * /api/student/profile:
 *   get:
 *     summary: Get current student's profile
 *     tags: [Student API]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Profile retrieved successfully
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Student not found
 */
router.get(
  '/profile',
  authenticate,
  studentApiController.getProfile
);

/**
 * @swagger
 * /api/student/profile:
 *   put:
 *     summary: Update current student's profile
 *     tags: [Student API]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               phone:
 *                 type: string
 *               address:
 *                 type: string
 *               date_of_birth:
 *                 type: string
 *                 format: date
 *               gender:
 *                 type: string
 *                 enum: [male, female, other]
 *     responses:
 *       200:
 *         description: Profile updated successfully
 */
router.put(
  '/profile',
  authenticate,
  [
    body('phone').optional().isMobilePhone('vi-VN').withMessage('Số điện thoại không hợp lệ'),
    body('date_of_birth').optional().isDate().withMessage('Ngày sinh không hợp lệ'),
    body('gender').optional().isIn(['male', 'female', 'other']).withMessage('Giới tính không hợp lệ'),
    handleValidationErrors
  ],
  studentApiController.updateProfile
);

/**
 * @swagger
 * /api/student/profile/photo:
 *   post:
 *     summary: Upload student profile photo
 *     tags: [Student API]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               student_photo:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: Photo uploaded successfully
 *       400:
 *         description: Invalid file type or size
 */
const { uploadStudentPhoto } = require('../config/upload');

router.post(
  '/profile/photo',
  authenticate,
  uploadStudentPhoto,
  studentApiController.uploadProfilePhoto
);

/**
 * @swagger
 * /api/student/profile/photo:
 *   delete:
 *     summary: Delete student profile photo
 *     tags: [Student API]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Photo deleted successfully
 *       404:
 *         description: No photo to delete
 */
router.delete(
  '/profile/photo',
  authenticate,
  studentApiController.deleteProfilePhoto
);

/**
 * @swagger
 * /api/student/profile/password:
 *   put:
 *     summary: Change student password
 *     tags: [Student API]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - current_password
 *               - new_password
 *             properties:
 *               current_password:
 *                 type: string
 *                 format: password
 *               new_password:
 *                 type: string
 *                 format: password
 *                 minLength: 6
 *     responses:
 *       200:
 *         description: Password changed successfully
 *       401:
 *         description: Current password incorrect
 */
router.put(
  '/profile/password',
  authenticate,
  [
    body('current_password').notEmpty().withMessage('Vui lòng nhập mật khẩu hiện tại'),
    body('new_password')
      .notEmpty().withMessage('Vui lòng nhập mật khẩu mới')
      .isLength({ min: 6 }).withMessage('Mật khẩu mới phải có ít nhất 6 ký tự'),
    handleValidationErrors
  ],
  studentApiController.changePassword
);

/**
 * @swagger
 * /api/student/schedule:
 *   get:
 *     summary: Get student's class schedule
 *     tags: [Student API]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: date
 *         schema:
 *           type: string
 *           format: date
 *         description: Date to get schedule (YYYY-MM-DD)
 *       - in: query
 *         name: week
 *         schema:
 *           type: string
 *           enum: [current, next]
 *         description: Get full week schedule
 *       - in: query
 *         name: semester
 *         schema:
 *           type: string
 *         description: Filter by semester (e.g., HK1, HK2, HK3)
 *       - in: query
 *         name: day_of_week
 *         schema:
 *           type: string
 *           enum: [monday, tuesday, wednesday, thursday, friday, saturday, sunday]
 *         description: Filter by specific day
 *     responses:
 *       200:
 *         description: Schedule retrieved successfully
 */
router.get(
  '/schedule',
  authenticate,
  [
    query('date').optional().isDate().withMessage('Ngày không hợp lệ'),
    query('week').optional().isIn(['current', 'next']).withMessage('Week phải là current hoặc next'),
    query('semester').optional().isString().withMessage('Semester phải là string'),
    query('day_of_week').optional().isIn(['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']).withMessage('Day of week không hợp lệ'),
    handleValidationErrors
  ],
  studentApiController.getSchedule
);

/**
 * @swagger
 * /api/student/attendance:
 *   get:
 *     summary: Get student's attendance records
 *     tags: [Student API]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: semester
 *         schema:
 *           type: string
 *         description: Filter by semester (e.g., HK1-2024)
 *       - in: query
 *         name: course_id
 *         schema:
 *           type: integer
 *         description: Filter by course ID
 *     responses:
 *       200:
 *         description: Attendance records retrieved successfully
 */
router.get(
  '/attendance',
  authenticate,
  [
    query('course_id').optional().isInt().withMessage('Course ID phải là số nguyên'),
    handleValidationErrors
  ],
  studentApiController.getAttendance
);

/**
 * @swagger
 * /api/student/academic-stats:
 *   get:
 *     summary: Get student's academic statistics (GPA, credits, semester)
 *     tags: [Student API]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Academic stats retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     gpa:
 *                       type: number
 *                     gpa_semester:
 *                       type: number
 *                     total_credits:
 *                       type: integer
 *                     required_credits:
 *                       type: integer
 *                     current_semester:
 *                       type: integer
 *                     classification:
 *                       type: string
 */
router.get(
  '/academic-stats',
  authenticate,
  studentApiController.getAcademicStats
);

/**
 * @swagger
 * /api/student/grades-v2:
 *   get:
 *     summary: Get student grades from student_grades table (NEW - Real Admin Sync)
 *     tags: [Student API]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: semester
 *         schema:
 *           type: string
 *         description: Filter by semester (e.g., HK1-2024-2025)
 *     responses:
 *       200:
 *         description: Grades retrieved successfully with real-time sync from admin updates
 */
router.get(
  '/grades-v2',
  authenticate,
  studentApiController.getStudentGrades
);

/**
 * @swagger
 * /api/student/notifications:
 *   get:
 *     summary: Get student's notifications
 *     tags: [Student API]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Notifications retrieved successfully
 */
router.get(
  '/notifications',
  authenticate,
  studentApiController.getNotifications
);

/**
 * @swagger
 * /api/student/tuition:
 *   get:
 *     summary: Get student's tuition fee information
 *     tags: [Student API]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Tuition info retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     semester:
 *                       type: string
 *                     amount:
 *                       type: number
 *                     paid:
 *                       type: boolean
 *                     deadline:
 *                       type: string
 *                     days_left:
 *                       type: integer
 */
router.get(
  '/tuition',
  authenticate,
  studentApiController.getTuition
);

/**
 * @swagger
 * /api/student/exam-schedule:
 *   get:
 *     summary: Get student's exam schedule
 *     tags: [Student API]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Exam schedule retrieved successfully
 */
router.get(
  '/exam-schedule',
  authenticate,
  studentApiController.getExamSchedule
);

module.exports = router;
