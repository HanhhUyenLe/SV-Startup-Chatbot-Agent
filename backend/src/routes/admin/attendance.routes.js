const express = require('express');

const router = express.Router();
const { query, body, param } = require('express-validator');
const { handleValidationErrors } = require('../../middlewares/validation.middleware');
const { authenticate, isAdmin } = require('../../middlewares/auth.middleware');
const attendanceController = require('../../controllers/admin/attendance.controller');

/**
 * @swagger
 * /api/admin/attendance:
 *   get:
 *     summary: List attendance records with filters
 *     tags: [Admin - Attendance]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *         description: Records per page
 *       - in: query
 *         name: schedule_id
 *         schema:
 *           type: integer
 *         description: Filter by schedule ID
 *       - in: query
 *         name: student_id
 *         schema:
 *           type: integer
 *         description: Filter by student ID
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [present, absent, late, excused]
 *         description: Filter by status
 *       - in: query
 *         name: date_from
 *         schema:
 *           type: string
 *           format: date
 *         description: Start date (YYYY-MM-DD)
 *       - in: query
 *         name: date_to
 *         schema:
 *           type: string
 *           format: date
 *         description: End date (YYYY-MM-DD)
 *       - in: query
 *         name: recorded_by
 *         schema:
 *           type: integer
 *         description: Filter by recorder user ID
 *     responses:
 *       200:
 *         description: Attendance records retrieved successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Admin only
 */
router.get(
  '/',
  authenticate,
  isAdmin,
  [
    query('page').optional().isInt({ min: 1 }).toInt(),
    query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
    query('schedule_id').optional().isInt({ min: 1 }).toInt(),
    query('student_id').optional().isInt({ min: 1 }).toInt(),
    query('status').optional().isIn(['present', 'absent', 'late', 'excused']),
    query('date_from').optional().isDate().withMessage('date_from must be YYYY-MM-DD'),
    query('date_to').optional().isDate().withMessage('date_to must be YYYY-MM-DD'),
    query('recorded_by').optional().isInt({ min: 1 }).toInt()
  ],
  handleValidationErrors,
  attendanceController.getAttendance
);

/**
 * @swagger
 * /api/admin/attendance/report:
 *   get:
 *     summary: Generate attendance report with statistics
 *     tags: [Admin - Attendance]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: schedule_id
 *         schema:
 *           type: integer
 *         description: Filter by schedule ID
 *       - in: query
 *         name: course_id
 *         schema:
 *           type: integer
 *         description: Filter by course ID
 *       - in: query
 *         name: student_id
 *         schema:
 *           type: integer
 *         description: Filter by student ID
 *       - in: query
 *         name: date_from
 *         schema:
 *           type: string
 *           format: date
 *         description: Start date (YYYY-MM-DD)
 *       - in: query
 *         name: date_to
 *         schema:
 *           type: string
 *           format: date
 *         description: End date (YYYY-MM-DD)
 *       - in: query
 *         name: semester
 *         schema:
 *           type: string
 *         description: Filter by semester
 *     responses:
 *       200:
 *         description: Attendance report generated successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Admin only
 */
router.get(
  '/report',
  authenticate,
  isAdmin,
  [
    query('schedule_id').optional().isInt({ min: 1 }).toInt(),
    query('course_id').optional().isInt({ min: 1 }).toInt(),
    query('student_id').optional().isInt({ min: 1 }).toInt(),
    query('date_from').optional().isDate().withMessage('date_from must be YYYY-MM-DD'),
    query('date_to').optional().isDate().withMessage('date_to must be YYYY-MM-DD'),
    query('semester').optional().isString().trim()
  ],
  handleValidationErrors,
  attendanceController.generateReport
);

/**
 * @swagger
 * /api/admin/attendance/bulk:
 *   post:
 *     summary: Bulk record attendance for entire class
 *     tags: [Admin - Attendance]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - schedule_id
 *               - date
 *               - attendance_list
 *             properties:
 *               schedule_id:
 *                 type: integer
 *                 description: Schedule ID
 *               date:
 *                 type: string
 *                 format: date
 *                 description: Date (YYYY-MM-DD)
 *               attendance_list:
 *                 type: array
 *                 items:
 *                   type: object
 *                   required:
 *                     - student_id
 *                     - status
 *                   properties:
 *                     student_id:
 *                       type: integer
 *                     status:
 *                       type: string
 *                       enum: [present, absent, late, excused]
 *                     notes:
 *                       type: string
 *     responses:
 *       200:
 *         description: Bulk attendance processed successfully
 *       400:
 *         description: Invalid request
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Admin only
 *       404:
 *         description: Schedule not found
 */
router.post(
  '/bulk',
  authenticate,
  isAdmin,
  [
    body('schedule_id')
      .isInt({ min: 1 })
      .withMessage('schedule_id must be a positive integer'),
    body('date')
      .isDate()
      .withMessage('date must be in YYYY-MM-DD format'),
    body('attendance_list')
      .isArray({ min: 1 })
      .withMessage('attendance_list must be a non-empty array'),
    body('attendance_list.*.student_id')
      .isInt({ min: 1 })
      .withMessage('Each item must have a valid student_id'),
    body('attendance_list.*.status')
      .isIn(['present', 'absent', 'late', 'excused'])
      .withMessage('Each item must have valid status'),
    body('attendance_list.*.notes')
      .optional()
      .isString()
      .trim()
  ],
  handleValidationErrors,
  attendanceController.bulkRecordAttendance
);

/**
 * @swagger
 * /api/admin/attendance/course/{course_id}:
 *   get:
 *     summary: Get attendance records by course
 *     tags: [Admin - Attendance]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: course_id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Course ID
 *       - in: query
 *         name: date_from
 *         schema:
 *           type: string
 *           format: date
 *         description: Start date (YYYY-MM-DD)
 *       - in: query
 *         name: date_to
 *         schema:
 *           type: string
 *           format: date
 *         description: End date (YYYY-MM-DD)
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [present, absent, late, excused]
 *         description: Filter by status
 *       - in: query
 *         name: semester
 *         schema:
 *           type: string
 *         description: Filter by semester
 *     responses:
 *       200:
 *         description: Course attendance retrieved successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Admin only
 *       404:
 *         description: Course not found
 */
router.get(
  '/course/:course_id',
  authenticate,
  isAdmin,
  [
    param('course_id').isInt({ min: 1 }).withMessage('course_id must be a positive integer'),
    query('date_from').optional().isDate().withMessage('date_from must be YYYY-MM-DD'),
    query('date_to').optional().isDate().withMessage('date_to must be YYYY-MM-DD'),
    query('status').optional().isIn(['present', 'absent', 'late', 'excused']),
    query('semester').optional().isString().trim()
  ],
  handleValidationErrors,
  attendanceController.getAttendanceByCourse
);

/**
 * @swagger
 * /api/admin/attendance/student/{student_id}:
 *   get:
 *     summary: Get attendance records by student
 *     tags: [Admin - Attendance]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: student_id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Student ID
 *       - in: query
 *         name: date_from
 *         schema:
 *           type: string
 *           format: date
 *         description: Start date (YYYY-MM-DD)
 *       - in: query
 *         name: date_to
 *         schema:
 *           type: string
 *           format: date
 *         description: End date (YYYY-MM-DD)
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [present, absent, late, excused]
 *         description: Filter by status
 *       - in: query
 *         name: semester
 *         schema:
 *           type: string
 *         description: Filter by semester
 *     responses:
 *       200:
 *         description: Student attendance retrieved successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Admin only
 *       404:
 *         description: Student not found
 */
router.get(
  '/student/:student_id',
  authenticate,
  isAdmin,
  [
    param('student_id').isInt({ min: 1 }).withMessage('student_id must be a positive integer'),
    query('date_from').optional().isDate().withMessage('date_from must be YYYY-MM-DD'),
    query('date_to').optional().isDate().withMessage('date_to must be YYYY-MM-DD'),
    query('status').optional().isIn(['present', 'absent', 'late', 'excused']),
    query('semester').optional().isString().trim()
  ],
  handleValidationErrors,
  attendanceController.getAttendanceByStudent
);

/**
 * @swagger
 * /api/admin/attendance/{id}:
 *   get:
 *     summary: Get attendance record by ID
 *     tags: [Admin - Attendance]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Attendance record ID
 *     responses:
 *       200:
 *         description: Attendance record retrieved successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Admin only
 *       404:
 *         description: Attendance record not found
 */
// Note: This would need a controller method (not implemented yet)
// router.get('/:id', authenticate, isAdmin, ...);

/**
 * @swagger
 * /api/admin/attendance:
 *   post:
 *     summary: Record single attendance
 *     tags: [Admin - Attendance]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - schedule_id
 *               - student_id
 *               - date
 *               - status
 *             properties:
 *               schedule_id:
 *                 type: integer
 *                 description: Schedule ID
 *               student_id:
 *                 type: integer
 *                 description: Student ID
 *               date:
 *                 type: string
 *                 format: date
 *                 description: Date (YYYY-MM-DD)
 *               status:
 *                 type: string
 *                 enum: [present, absent, late, excused]
 *                 description: Attendance status
 *               notes:
 *                 type: string
 *                 description: Additional notes
 *     responses:
 *       201:
 *         description: Attendance recorded successfully
 *       400:
 *         description: Invalid request
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Admin only
 *       404:
 *         description: Schedule or student not found
 *       409:
 *         description: Attendance already exists
 */
router.post(
  '/',
  authenticate,
  isAdmin,
  [
    body('schedule_id')
      .isInt({ min: 1 })
      .withMessage('schedule_id must be a positive integer'),
    body('student_id')
      .isInt({ min: 1 })
      .withMessage('student_id must be a positive integer'),
    body('date')
      .isDate()
      .withMessage('date must be in YYYY-MM-DD format'),
    body('status')
      .isIn(['present', 'absent', 'late', 'excused'])
      .withMessage('status must be one of: present, absent, late, excused'),
    body('notes')
      .optional()
      .isString()
      .trim()
      .withMessage('notes must be a string')
  ],
  handleValidationErrors,
  attendanceController.recordAttendance
);

/**
 * @swagger
 * /api/admin/attendance/{id}:
 *   put:
 *     summary: Update attendance record
 *     tags: [Admin - Attendance]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Attendance record ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [present, absent, late, excused]
 *                 description: Attendance status
 *               notes:
 *                 type: string
 *                 description: Additional notes
 *     responses:
 *       200:
 *         description: Attendance updated successfully
 *       400:
 *         description: Invalid request
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Admin only
 *       404:
 *         description: Attendance record not found
 */
router.put(
  '/:id',
  authenticate,
  isAdmin,
  [
    param('id').isInt({ min: 1 }).withMessage('id must be a positive integer'),
    body('status')
      .optional()
      .isIn(['present', 'absent', 'late', 'excused'])
      .withMessage('status must be one of: present, absent, late, excused'),
    body('notes')
      .optional()
      .isString()
      .trim()
      .withMessage('notes must be a string')
  ],
  handleValidationErrors,
  attendanceController.updateAttendance
);

module.exports = router;
