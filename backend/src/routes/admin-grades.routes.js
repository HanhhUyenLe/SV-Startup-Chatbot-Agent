/**
 * Admin Grades Routes
 * Routes for grade management by administrators
 * Base path: /api/admin/grades
 */

const express = require('express');
const { body, param, query } = require('express-validator');

const router = express.Router();

const gradesController = require('../controllers/admin-grades.controller');
const { authenticate, isAdmin } = require('../middlewares/auth.middleware');
const { handleValidationErrors } = require('../middlewares/validation.middleware');

/**
 * @swagger
 * /api/admin/grades:
 *   get:
 *     summary: Get all grades (Admin only)
 *     tags: [Admin - Grades]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: student_id
 *         schema:
 *           type: integer
 *       - in: query
 *         name: course_code
 *         schema:
 *           type: string
 *       - in: query
 *         name: semester
 *         schema:
 *           type: string
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [passed, failed, in_progress, incomplete]
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 50
 *     responses:
 *       200:
 *         description: Grades retrieved successfully
 */
router.get(
  '/',
  authenticate,
  isAdmin,
  gradesController.getAllGrades
);

/**
 * @swagger
 * /api/admin/grades/student/{student_id}:
 *   get:
 *     summary: Get all grades for a specific student
 *     tags: [Admin - Grades]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: student_id
 *         required: true
 *         schema:
 *           type: integer
 *       - in: query
 *         name: semester
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Student grades retrieved successfully
 *       404:
 *         description: Student not found
 */
router.get(
  '/student/:student_id',
  authenticate,
  isAdmin,
  [
    param('student_id').isInt({ min: 1 }).withMessage('Student ID phải là số nguyên dương'),
    handleValidationErrors
  ],
  gradesController.getGradesByStudent
);

/**
 * @swagger
 * /api/admin/grades:
 *   post:
 *     summary: Create new grade (Admin only)
 *     tags: [Admin - Grades]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - student_id
 *               - course_code
 *               - course_name
 *               - semester
 *             properties:
 *               student_id:
 *                 type: integer
 *               course_code:
 *                 type: string
 *               course_name:
 *                 type: string
 *               semester:
 *                 type: string
 *               credits:
 *                 type: integer
 *                 default: 3
 *               attendance_score:
 *                 type: number
 *                 minimum: 0
 *                 maximum: 10
 *               midterm_score:
 *                 type: number
 *                 minimum: 0
 *                 maximum: 10
 *               final_score:
 *                 type: number
 *                 minimum: 0
 *                 maximum: 10
 *               notes:
 *                 type: string
 *     responses:
 *       201:
 *         description: Grade created successfully
 *       400:
 *         description: Validation error or duplicate grade
 *       404:
 *         description: Student not found
 */
router.post(
  '/',
  authenticate,
  isAdmin,
  [
    body('student_id')
      .isInt({ min: 1 })
      .withMessage('Student ID phải là số nguyên dương'),
    body('course_code')
      .notEmpty()
      .withMessage('Mã môn học là bắt buộc')
      .isLength({ max: 20 })
      .withMessage('Mã môn học không được quá 20 ký tự'),
    body('course_name')
      .notEmpty()
      .withMessage('Tên môn học là bắt buộc'),
    body('semester')
      .notEmpty()
      .withMessage('Kỳ học là bắt buộc'),
    body('credits')
      .optional()
      .isInt({ min: 1, max: 10 })
      .withMessage('Số tín chỉ phải từ 1-10'),
    body('attendance_score')
      .optional()
      .isFloat({ min: 0, max: 10 })
      .withMessage('Điểm chuyên cần phải từ 0-10'),
    body('midterm_score')
      .optional()
      .isFloat({ min: 0, max: 10 })
      .withMessage('Điểm giữa kỳ phải từ 0-10'),
    body('final_score')
      .optional()
      .isFloat({ min: 0, max: 10 })
      .withMessage('Điểm cuối kỳ phải từ 0-10'),
    handleValidationErrors
  ],
  gradesController.createGrade
);

/**
 * @swagger
 * /api/admin/grades/{id}:
 *   put:
 *     summary: Update grade (Admin only)
 *     tags: [Admin - Grades]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               attendance_score:
 *                 type: number
 *               midterm_score:
 *                 type: number
 *               final_score:
 *                 type: number
 *               notes:
 *                 type: string
 *               status:
 *                 type: string
 *                 enum: [passed, failed, in_progress, incomplete]
 *     responses:
 *       200:
 *         description: Grade updated successfully
 *       404:
 *         description: Grade not found
 */
router.put(
  '/:id',
  authenticate,
  isAdmin,
  [
    param('id').isInt({ min: 1 }).withMessage('Grade ID phải là số nguyên dương'),
    body('attendance_score')
      .optional()
      .isFloat({ min: 0, max: 10 })
      .withMessage('Điểm chuyên cần phải từ 0-10'),
    body('midterm_score')
      .optional()
      .isFloat({ min: 0, max: 10 })
      .withMessage('Điểm giữa kỳ phải từ 0-10'),
    body('final_score')
      .optional()
      .isFloat({ min: 0, max: 10 })
      .withMessage('Điểm cuối kỳ phải từ 0-10'),
    body('status')
      .optional()
      .isIn(['passed', 'failed', 'in_progress', 'incomplete'])
      .withMessage('Status không hợp lệ'),
    handleValidationErrors
  ],
  gradesController.updateGrade
);

/**
 * @swagger
 * /api/admin/grades/{id}:
 *   delete:
 *     summary: Delete grade (Admin only)
 *     tags: [Admin - Grades]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Grade deleted successfully
 *       404:
 *         description: Grade not found
 */
router.delete(
  '/:id',
  authenticate,
  isAdmin,
  [
    param('id').isInt({ min: 1 }).withMessage('Grade ID phải là số nguyên dương'),
    handleValidationErrors
  ],
  gradesController.deleteGrade
);

/**
 * @swagger
 * /api/admin/grades/batch:
 *   put:
 *     summary: Batch update grades (Admin only)
 *     tags: [Admin - Grades]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - grades
 *             properties:
 *               grades:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: integer
 *                     attendance_score:
 *                       type: number
 *                     midterm_score:
 *                       type: number
 *                     final_score:
 *                       type: number
 *     responses:
 *       200:
 *         description: Batch update completed
 */
router.put(
  '/batch',
  authenticate,
  isAdmin,
  [
    body('grades')
      .isArray({ min: 1 })
      .withMessage('grades phải là mảng không rỗng'),
    handleValidationErrors
  ],
  gradesController.batchUpdateGrades
);

/**
 * @swagger
 * /api/admin/grades/recalculate-gpa/{student_id}:
 *   post:
 *     summary: Recalculate GPA for a specific student (Admin only)
 *     tags: [Admin - Grades]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: student_id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: GPA recalculated successfully
 *       404:
 *         description: Student not found
 */
router.post(
  '/recalculate-gpa/:student_id',
  authenticate,
  isAdmin,
  [
    param('student_id').isInt({ min: 1 }).withMessage('Student ID phải là số nguyên dương'),
    handleValidationErrors
  ],
  gradesController.recalculateStudentGPA
);

/**
 * @swagger
 * /api/admin/grades/recalculate-all-gpa:
 *   post:
 *     summary: Recalculate GPA for all students (Admin only)
 *     tags: [Admin - Grades]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: GPA recalculated for all students
 */
router.post(
  '/recalculate-all-gpa',
  authenticate,
  isAdmin,
  gradesController.recalculateAllGPA
);

module.exports = router;
