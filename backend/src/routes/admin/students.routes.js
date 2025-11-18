const express = require('express');

const router = express.Router();
const { body, query, param } = require('express-validator');
const { authenticate, isAdmin } = require('../../middlewares/auth.middleware');
const { handleValidationErrors } = require('../../middlewares/validation.middleware');
const studentsController = require('../../controllers/admin/students.controller');

/**
 * @swagger
 * tags:
 *   name: Admin - Students
 *   description: Admin endpoints for student management
 */

/**
 * @swagger
 * /api/admin/students:
 *   get:
 *     summary: Get list of students with filters
 *     description: Retrieve paginated list of students with advanced filtering options (Admin only)
 *     tags: [Admin - Students]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 20
 *         description: Items per page
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search by student code, name, or email
 *       - in: query
 *         name: major_id
 *         schema:
 *           type: integer
 *         description: Filter by major ID
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [active, inactive, graduated, suspended]
 *         description: Filter by student status
 *       - in: query
 *         name: enrollment_year
 *         schema:
 *           type: integer
 *         description: Filter by enrollment year
 *       - in: query
 *         name: sort_by
 *         schema:
 *           type: string
 *           default: created_at
 *         description: Sort field
 *       - in: query
 *         name: sort_order
 *         schema:
 *           type: string
 *           enum: [ASC, DESC]
 *           default: DESC
 *         description: Sort order
 *     responses:
 *       200:
 *         description: Students retrieved successfully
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
    query('search').optional().isString().trim(),
    query('major_id').optional().isInt({ min: 1 }).toInt(),
    query('status').optional().isIn(['active', 'inactive', 'graduated', 'suspended']),
    query('enrollment_year').optional().isInt({ min: 2000, max: 2100 }).toInt(),
    query('sort_by').optional().isString(),
    query('sort_order').optional().isIn(['ASC', 'DESC']),
    handleValidationErrors
  ],
  studentsController.getStudents
);

/**
 * @swagger
 * /api/admin/students/export:
 *   get:
 *     summary: Export students to Excel
 *     description: Export students data to Excel file with filters (Admin only)
 *     tags: [Admin - Students]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: format
 *         schema:
 *           type: string
 *           enum: [xlsx, csv]
 *           default: xlsx
 *         description: Export format
 *       - in: query
 *         name: major_id
 *         schema:
 *           type: integer
 *         description: Filter by major ID
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [active, inactive, graduated, suspended]
 *         description: Filter by student status
 *       - in: query
 *         name: enrollment_year
 *         schema:
 *           type: integer
 *         description: Filter by enrollment year
 *     responses:
 *       200:
 *         description: Excel file download
 *         content:
 *           application/vnd.openxmlformats-officedocument.spreadsheetml.sheet:
 *             schema:
 *               type: string
 *               format: binary
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Admin only
 */
router.get(
  '/export',
  authenticate,
  isAdmin,
  [
    query('format').optional().isIn(['xlsx', 'csv']),
    query('major_id').optional().isInt({ min: 1 }).toInt(),
    query('status').optional().isIn(['active', 'inactive', 'graduated', 'suspended']),
    query('enrollment_year').optional().isInt({ min: 2000, max: 2100 }).toInt(),
    handleValidationErrors
  ],
  studentsController.exportStudents
);

/**
 * @swagger
 * /api/admin/students/import:
 *   post:
 *     summary: Import students from Excel
 *     description: Bulk import students from Excel file (Admin only)
 *     tags: [Admin - Students]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - file
 *             properties:
 *               file:
 *                 type: string
 *                 format: binary
 *                 description: Excel file (.xlsx or .xls) with student data
 *     responses:
 *       200:
 *         description: Students imported successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   type: object
 *                   properties:
 *                     total_rows:
 *                       type: integer
 *                     imported:
 *                       type: integer
 *                     skipped:
 *                       type: integer
 *                     errors:
 *                       type: integer
 *                     success_list:
 *                       type: array
 *                       items:
 *                         type: object
 *                     error_list:
 *                       type: array
 *                       items:
 *                         type: object
 *       400:
 *         description: No file uploaded or invalid file format
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Admin only
 */
router.post(
  '/import',
  authenticate,
  isAdmin,
  // TODO: Add multer middleware for file upload
  // upload.single('file'),
  studentsController.importStudents
);

/**
 * @swagger
 * /api/admin/students/batch:
 *   patch:
 *     summary: Batch update students
 *     description: Update multiple students at once (Admin only)
 *     tags: [Admin - Students]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - student_ids
 *               - updates
 *             properties:
 *               student_ids:
 *                 type: array
 *                 items:
 *                   type: integer
 *                 example: [1, 2, 3, 4, 5]
 *               updates:
 *                 type: object
 *                 properties:
 *                   status:
 *                     type: string
 *                     enum: [active, inactive, graduated, suspended]
 *                   major_id:
 *                     type: integer
 *                   gpa:
 *                     type: number
 *                   total_credits:
 *                     type: integer
 *                 example:
 *                   status: "graduated"
 *                   gpa: 3.5
 *     responses:
 *       200:
 *         description: Students updated successfully
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Admin only
 */
router.patch(
  '/batch',
  authenticate,
  isAdmin,
  [
    body('student_ids')
      .isArray({ min: 1 })
      .withMessage('student_ids must be a non-empty array'),
    body('student_ids.*')
      .isInt({ min: 1 })
      .withMessage('Each student ID must be a positive integer'),
    body('updates')
      .isObject()
      .withMessage('updates must be an object'),
    body('updates.status')
      .optional()
      .isIn(['active', 'inactive', 'graduated', 'suspended']),
    body('updates.major_id')
      .optional()
      .isInt({ min: 1 }),
    body('updates.gpa')
      .optional()
      .isFloat({ min: 0, max: 4.0 }),
    body('updates.total_credits')
      .optional()
      .isInt({ min: 0 }),
    handleValidationErrors
  ],
  studentsController.batchUpdateStudents
);

/**
 * @swagger
 * /api/admin/students/batch:
 *   delete:
 *     summary: Batch delete students
 *     description: Delete multiple students at once (Admin only). Cannot delete students with active enrollments.
 *     tags: [Admin - Students]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - student_ids
 *             properties:
 *               student_ids:
 *                 type: array
 *                 items:
 *                   type: integer
 *                 example: [10, 11, 12]
 *     responses:
 *       200:
 *         description: Students deleted successfully
 *       400:
 *         description: Some students have active enrollments
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Admin only
 */
router.delete(
  '/batch',
  authenticate,
  isAdmin,
  [
    body('student_ids')
      .isArray({ min: 1 })
      .withMessage('student_ids must be a non-empty array'),
    body('student_ids.*')
      .isInt({ min: 1 })
      .withMessage('Each student ID must be a positive integer'),
    handleValidationErrors
  ],
  studentsController.batchDeleteStudents
);

/**
 * @swagger
 * /api/admin/students/{id}:
 *   get:
 *     summary: Get student by ID
 *     description: Get detailed information about a specific student (Admin only)
 *     tags: [Admin - Students]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Student ID
 *     responses:
 *       200:
 *         description: Student details retrieved successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Admin only
 *       404:
 *         description: Student not found
 */
router.get(
  '/:id',
  authenticate,
  isAdmin,
  [
    param('id').isInt({ min: 1 }).withMessage('Invalid student ID'),
    handleValidationErrors
  ],
  studentsController.getStudentById
);

/**
 * @swagger
 * /api/admin/students:
 *   post:
 *     summary: Create new student
 *     description: Create a new student account with auto-generated password (Admin only)
 *     tags: [Admin - Students]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - student_code
 *               - email
 *               - full_name
 *               - major_id
 *               - enrollment_year
 *             properties:
 *               student_code:
 *                 type: string
 *                 example: "SV2025999"
 *               email:
 *                 type: string
 *                 format: email
 *                 example: "newstudent@ntt.edu.vn"
 *               full_name:
 *                 type: string
 *                 example: "Nguyễn Văn Mới"
 *               phone:
 *                 type: string
 *                 example: "0987654321"
 *               date_of_birth:
 *                 type: string
 *                 format: date
 *                 example: "2005-01-01"
 *               gender:
 *                 type: string
 *                 enum: [male, female, other]
 *                 example: "male"
 *               address:
 *                 type: string
 *                 example: "123 Đường ABC, TP.HCM"
 *               major_id:
 *                 type: integer
 *                 example: 1
 *               enrollment_year:
 *                 type: integer
 *                 example: 2025
 *               status:
 *                 type: string
 *                 enum: [active, inactive]
 *                 default: active
 *     responses:
 *       201:
 *         description: Student created successfully
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Admin only
 *       409:
 *         description: Student code or email already exists
 */
router.post(
  '/',
  authenticate,
  isAdmin,
  [
    body('student_code')
      .isString()
      .trim()
      .notEmpty()
      .withMessage('Student code is required')
      .matches(/^SV\d{7}$/)
      .withMessage('Student code must be in format SV followed by 7 digits'),
    body('email')
      .isEmail()
      .normalizeEmail()
      .withMessage('Invalid email address'),
    body('full_name')
      .isString()
      .trim()
      .notEmpty()
      .isLength({ min: 2, max: 100 })
      .withMessage('Full name must be between 2-100 characters'),
    body('phone')
      .optional()
      .matches(/^[0-9]{10,11}$/)
      .withMessage('Phone must be 10-11 digits'),
    body('date_of_birth')
      .optional()
      .isDate()
      .withMessage('Invalid date of birth'),
    body('gender')
      .optional()
      .isIn(['male', 'female', 'other'])
      .withMessage('Gender must be male, female, or other'),
    body('address')
      .optional()
      .isString()
      .trim(),
    body('major_id')
      .isInt({ min: 1 })
      .withMessage('Major ID is required and must be valid'),
    body('enrollment_year')
      .isInt({ min: 2000, max: 2100 })
      .withMessage('Enrollment year must be between 2000-2100'),
    body('status')
      .optional()
      .isIn(['active', 'inactive'])
      .withMessage('Status must be active or inactive'),
    handleValidationErrors
  ],
  studentsController.createStudent
);

/**
 * @swagger
 * /api/admin/students/{id}:
 *   put:
 *     summary: Update student information
 *     description: Update student details (Admin only)
 *     tags: [Admin - Students]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Student ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               full_name:
 *                 type: string
 *               phone:
 *                 type: string
 *               date_of_birth:
 *                 type: string
 *                 format: date
 *               gender:
 *                 type: string
 *                 enum: [male, female, other]
 *               address:
 *                 type: string
 *               major_id:
 *                 type: integer
 *               status:
 *                 type: string
 *                 enum: [active, inactive, graduated, suspended]
 *               gpa:
 *                 type: number
 *                 format: float
 *               total_credits:
 *                 type: integer
 *               emergency_contact:
 *                 type: object
 *                 properties:
 *                   name:
 *                     type: string
 *                   phone:
 *                     type: string
 *                   relationship:
 *                     type: string
 *     responses:
 *       200:
 *         description: Student updated successfully
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Admin only
 *       404:
 *         description: Student not found
 */
router.put(
  '/:id',
  authenticate,
  isAdmin,
  [
    param('id').isInt({ min: 1 }).withMessage('Invalid student ID'),
    body('full_name').optional().isString().trim().isLength({ min: 2, max: 100 }),
    body('phone').optional().matches(/^[0-9]{10,11}$/),
    body('date_of_birth').optional().isDate(),
    body('gender').optional().isIn(['male', 'female', 'other']),
    body('address').optional().isString().trim(),
    body('major_id').optional().isInt({ min: 1 }),
    body('status').optional().isIn(['active', 'inactive', 'graduated', 'suspended']),
    body('gpa').optional().isFloat({ min: 0, max: 4.0 }),
    body('total_credits').optional().isInt({ min: 0 }),
    body('emergency_contact').optional().isObject(),
    handleValidationErrors
  ],
  studentsController.updateStudent
);

/**
 * @swagger
 * /api/admin/students/{id}:
 *   delete:
 *     summary: Delete student
 *     description: Delete a student account (Admin only). Cannot delete students with active enrollments.
 *     tags: [Admin - Students]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Student ID
 *     responses:
 *       200:
 *         description: Student deleted successfully
 *       400:
 *         description: Cannot delete student with active enrollments
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Admin only
 *       404:
 *         description: Student not found
 */
router.delete(
  '/:id',
  authenticate,
  isAdmin,
  [
    param('id').isInt({ min: 1 }).withMessage('Invalid student ID'),
    handleValidationErrors
  ],
  studentsController.deleteStudent
);

/**
 * @swagger
 * /api/admin/students/{id}/photo:
 *   post:
 *     summary: Upload student photo
 *     description: Upload profile photo for a student (Admin only)
 *     tags: [Admin - Students]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Student ID
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - photo
 *             properties:
 *               photo:
 *                 type: string
 *                 format: binary
 *                 description: Student photo (max 5MB)
 *     responses:
 *       200:
 *         description: Photo uploaded successfully
 *       400:
 *         description: No file uploaded or invalid file
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Admin only
 *       404:
 *         description: Student not found
 */
router.post(
  '/:id/photo',
  authenticate,
  isAdmin,
  [
    param('id').isInt({ min: 1 }).withMessage('Invalid student ID'),
    handleValidationErrors
  ],
  // TODO: Add multer middleware for file upload
  // upload.single('photo'),
  studentsController.uploadStudentPhoto
);

module.exports = router;
