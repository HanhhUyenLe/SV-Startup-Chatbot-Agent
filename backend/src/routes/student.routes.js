const express = require('express');
const { body, param, query } = require('express-validator');

const router = express.Router();
const multer = require('multer');

const studentController = require('../controllers/student.controller');
const { authenticate, isAdmin } = require('../middlewares/auth.middleware');
const { handleValidationErrors } = require('../middlewares/validation.middleware');

// Configure multer for file upload (in-memory storage)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    // Accept Excel files - check both MIME type and extension
    const allowedMimes = [
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', // .xlsx
      'application/vnd.ms-excel', // .xls
      'application/octet-stream' // Some systems send this for .xlsx
    ];
    
    const allowedExtensions = ['.xlsx', '.xls'];
    const fileExtension = file.originalname.toLowerCase().slice(file.originalname.lastIndexOf('.'));
    
    // Check both MIME type OR file extension (more flexible)
    if (allowedMimes.includes(file.mimetype) || allowedExtensions.includes(fileExtension)) {
      cb(null, true);
    } else {
      cb(new Error('Only Excel files (.xlsx, .xls) are allowed'));
    }
  }
});

// Configure multer for photo upload (in-memory storage)
const photoUpload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    // Accept image files only
    const allowedMimes = ['image/jpeg', 'image/png', 'image/gif', 'image/jpg'];
    const allowedExtensions = ['.jpg', '.jpeg', '.png', '.gif'];
    const fileExtension = file.originalname.toLowerCase().slice(file.originalname.lastIndexOf('.'));
    
    if (allowedMimes.includes(file.mimetype) || allowedExtensions.includes(fileExtension)) {
      cb(null, true);
    } else {
      cb(new Error('Only image files (jpg, jpeg, png, gif) are allowed'));
    }
  }
});

/**
 * @route   GET /api/students
 * @desc    Get all students (with pagination and filters)
 * @access  Private (Admin only)
 */
router.get(
  '/',
  authenticate,
  isAdmin,
  [
    query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
    query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
    query('search').optional().trim(),
    query('major_id').optional().isInt().withMessage('Major ID must be an integer'),
    query('status').optional().isIn(['active', 'inactive', 'graduated', 'suspended']).withMessage('Invalid status'),
    query('enrollment_year').optional().isInt({ min: 2000 }).withMessage('Invalid enrollment year'),
    handleValidationErrors
  ],
  studentController.getAllStudents
);

/**
 * @route   GET /api/students/stats
 * @desc    Get student statistics
 * @access  Private (Admin only)
 */
router.get(
  '/stats',
  authenticate,
  isAdmin,
  studentController.getStudentStats
);

/**
 * @route   GET /api/students/code/:code
 * @desc    Get student by student code
 * @access  Private (Admin only)
 */
router.get(
  '/code/:code',
  authenticate,
  isAdmin,
  [
    param('code').notEmpty().withMessage('Student code is required'),
    handleValidationErrors
  ],
  studentController.getStudentByCode
);

/**
 * @swagger
 * /api/students/export:
 *   get:
 *     summary: Export students to Excel or CSV
 *     description: Export student data with optional filters. Supports Excel (.xlsx) and CSV formats. Can also download empty template.
 *     tags: [Excel Import/Export]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: format
 *         schema:
 *           type: string
 *           enum: [xlsx, csv]
 *           default: xlsx
 *         description: Export file format
 *       - in: query
 *         name: template
 *         schema:
 *           type: boolean
 *           default: false
 *         description: Download empty template instead of data (ignores other filters)
 *       - in: query
 *         name: major_id
 *         schema:
 *           type: integer
 *           minimum: 1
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
 *           minimum: 2000
 *         description: Filter by enrollment year
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search by student name, code, or email
 *       - in: query
 *         name: columns
 *         schema:
 *           type: string
 *         description: Comma-separated column names to include (e.g., "student_code,full_name,email")
 *     responses:
 *       200:
 *         description: File downloaded successfully
 *         content:
 *           application/vnd.openxmlformats-officedocument.spreadsheetml.sheet:
 *             schema:
 *               type: string
 *               format: binary
 *           text/csv:
 *             schema:
 *               type: string
 *               format: binary
 *         headers:
 *           Content-Disposition:
 *             schema:
 *               type: string
 *               example: attachment; filename=students_2025-10-21.xlsx
 *       400:
 *         description: Validation error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *             example:
 *               success: false
 *               message: Invalid format
 *               data: null
 *               error:
 *                 code: VALIDATION_ERROR
 *                 details: ["Format must be xlsx or csv"]
 *       401:
 *         description: Unauthorized - Invalid or missing token
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       403:
 *         description: Forbidden - Admin access required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Server error during export
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get(
  '/export',
  authenticate,
  isAdmin,
  [
    query('format').optional().isIn(['xlsx', 'csv']).withMessage('Format must be xlsx or csv'),
    query('major_id').optional().isInt().withMessage('Major ID must be an integer'),
    query('status').optional().isIn(['active', 'inactive', 'graduated', 'suspended']).withMessage('Invalid status'),
    query('enrollment_year').optional().isInt({ min: 2000 }).withMessage('Invalid enrollment year'),
    query('search').optional().trim(),
    query('columns').optional().trim(),
    query('template').optional().isBoolean().withMessage('Template must be boolean'),
    handleValidationErrors
  ],
  studentController.exportStudents
);

/**
 * @swagger
 * /api/students/{id}/photo:
 *   post:
 *     summary: Upload student profile photo
 *     description: |
 *       Upload and process student profile photo. 
 *       - Accepts: JPG, PNG, GIF (max 5MB)
 *       - Processing: Resize to 400x400, compress to JPEG 85%
 *       - Automatically deletes old photo if exists
 *       - Updates photo_url in database
 *     tags: [Photo Upload]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *           minimum: 1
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
 *                 description: Image file (JPG, PNG, GIF, max 5MB)
 *     responses:
 *       200:
 *         description: Photo uploaded successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Student photo uploaded successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     photo_url:
 *                       type: string
 *                       example: /uploads/photos/student-1-1634567890123.jpg
 *                     file_size:
 *                       type: integer
 *                       example: 1203
 *                       description: Processed file size in bytes
 *       400:
 *         description: Validation error or invalid file
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *             examples:
 *               noFile:
 *                 value:
 *                   success: false
 *                   message: No photo file uploaded
 *                   data: null
 *                   error:
 *                     code: NO_FILE
 *                     details: []
 *               invalidFileType:
 *                 value:
 *                   success: false
 *                   message: Only image files (jpg, png, gif) are allowed
 *                   data: null
 *                   error:
 *                     code: INVALID_FILE_TYPE
 *                     details: []
 *       404:
 *         description: Student not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         description: Unauthorized - Invalid or missing token
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       403:
 *         description: Forbidden - Admin access required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Server error during upload
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post(
  '/:id/photo',
  authenticate,
  isAdmin,
  photoUpload.single('photo'),
  [
    param('id').isInt({ min: 1 }).withMessage('Invalid student ID'),
    handleValidationErrors
  ],
  studentController.uploadStudentPhoto
);

/**
 * @swagger
 * /api/students/batch:
 *   patch:
 *     summary: Batch update students
 *     description: |
 *       Update multiple students simultaneously with transaction safety.
 *       - Supports updating: status, major_id, enrollment_year
 *       - All-or-nothing transaction (rollback on any error)
 *       - All student IDs must exist
 *     tags: [Batch Operations]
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
 *                   minimum: 1
 *                 description: Array of student IDs to update
 *                 example: [1, 2, 3]
 *               updates:
 *                 type: object
 *                 description: Fields to update (at least one required)
 *                 properties:
 *                   status:
 *                     type: string
 *                     enum: [active, inactive, graduated, suspended]
 *                     description: New status
 *                   major_id:
 *                     type: integer
 *                     minimum: 1
 *                     description: New major ID
 *                   enrollment_year:
 *                     type: integer
 *                     minimum: 1900
 *                     maximum: 2100
 *                     description: New enrollment year
 *                 example:
 *                   status: graduated
 *                   enrollment_year: 2020
 *     responses:
 *       200:
 *         description: Batch update successful
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Successfully updated 3 students
 *                 data:
 *                   type: object
 *                   properties:
 *                     updated_count:
 *                       type: integer
 *                       example: 3
 *                     student_ids:
 *                       type: array
 *                       items:
 *                         type: integer
 *                       example: [1, 2, 3]
 *                     updates:
 *                       type: object
 *                       example:
 *                         status: graduated
 *                         enrollment_year: 2020
 *       400:
 *         description: Validation error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *             examples:
 *               noUpdateFields:
 *                 value:
 *                   success: false
 *                   message: No update fields provided
 *                   data: null
 *                   error:
 *                     code: NO_UPDATE_FIELDS
 *                     details: []
 *               invalidInput:
 *                 value:
 *                   success: false
 *                   message: student_ids must be a non-empty array
 *                   data: null
 *                   error:
 *                     code: VALIDATION_ERROR
 *                     details: []
 *       404:
 *         description: One or more students not found
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: Students not found
 *                 data:
 *                   type: object
 *                   properties:
 *                     not_found_ids:
 *                       type: array
 *                       items:
 *                         type: integer
 *                       example: [99, 100]
 *                 error:
 *                   type: object
 *                   properties:
 *                     code:
 *                       type: string
 *                       example: STUDENTS_NOT_FOUND
 *       401:
 *         description: Unauthorized - Invalid or missing token
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       403:
 *         description: Forbidden - Admin access required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Server error during update (transaction rolled back)
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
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
      .isIn(['active', 'inactive', 'graduated', 'suspended'])
      .withMessage('Invalid status value'),
    body('updates.major_id')
      .optional()
      .isInt({ min: 1 })
      .withMessage('major_id must be a positive integer'),
    body('updates.enrollment_year')
      .optional()
      .isInt({ min: 1900, max: 2100 })
      .withMessage('enrollment_year must be between 1900 and 2100'),
    handleValidationErrors
  ],
  studentController.batchUpdateStudents
);

/**
 * @swagger
 * /api/students/batch:
 *   delete:
 *     summary: Batch delete students
 *     description: |
 *       Delete multiple students simultaneously with transaction safety.
 *       - Cascade deletes associated User records
 *       - All-or-nothing transaction (rollback on any error)
 *       - All student IDs must exist
 *     tags: [Batch Operations]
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
 *                   minimum: 1
 *                 description: Array of student IDs to delete
 *                 example: [1, 2, 3]
 *     responses:
 *       200:
 *         description: Batch delete successful
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Successfully deleted 3 student(s) and 3 user(s)
 *                 data:
 *                   type: object
 *                   properties:
 *                     deleted_students:
 *                       type: integer
 *                       example: 3
 *                       description: Number of students deleted
 *                     deleted_users:
 *                       type: integer
 *                       example: 3
 *                       description: Number of associated users deleted
 *                     student_ids:
 *                       type: array
 *                       items:
 *                         type: integer
 *                       example: [1, 2, 3]
 *       400:
 *         description: Validation error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *             example:
 *               success: false
 *               message: student_ids must be a non-empty array
 *               data: null
 *               error:
 *                 code: VALIDATION_ERROR
 *                 details: []
 *       404:
 *         description: One or more students not found
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: Students not found
 *                 data:
 *                   type: object
 *                   properties:
 *                     not_found_ids:
 *                       type: array
 *                       items:
 *                         type: integer
 *                       example: [99, 100]
 *                 error:
 *                   type: object
 *                   properties:
 *                     code:
 *                       type: string
 *                       example: STUDENTS_NOT_FOUND
 *       401:
 *         description: Unauthorized - Invalid or missing token
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       403:
 *         description: Forbidden - Admin access required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Server error during delete (transaction rolled back)
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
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
  studentController.batchDeleteStudents
);

/**
 * @route   GET /api/students/:id
 * @desc    Get student by ID
 * @access  Private (Admin only)
 */
router.get(
  '/:id',
  authenticate,
  isAdmin,
  [
    param('id').isInt({ min: 1 }).withMessage('Invalid student ID'),
    handleValidationErrors
  ],
  studentController.getStudentById
);

/**
 * @route   POST /api/students
 * @desc    Create new student
 * @access  Private (Admin only)
 */
router.post(
  '/',
  authenticate,
  isAdmin,
  [
    body('email')
      .isEmail()
      .normalizeEmail()
      .withMessage('Valid email is required'),
    body('password')
      .isLength({ min: 6 })
      .withMessage('Password must be at least 6 characters'),
    body('full_name')
      .trim()
      .notEmpty()
      .withMessage('Full name is required')
      .isLength({ min: 2, max: 100 })
      .withMessage('Full name must be between 2 and 100 characters'),
    body('student_code')
      .trim()
      .notEmpty()
      .withMessage('Student code is required')
      .isLength({ min: 5, max: 20 })
      .withMessage('Student code must be between 5 and 20 characters'),
    body('major_id')
      .optional({ nullable: true })
      .isInt({ min: 1 })
      .withMessage('Major ID must be a positive integer'),
    body('phone')
      .optional({ nullable: true })
      .matches(/^[0-9+\-\s()]+$/)
      .withMessage('Invalid phone number format'),
    body('date_of_birth')
      .optional({ nullable: true })
      .isISO8601()
      .toDate()
      .withMessage('Invalid date format'),
    body('gender')
      .optional({ nullable: true })
      .isIn(['male', 'female', 'other'])
      .withMessage('Gender must be male, female, or other'),
    body('enrollment_year')
      .optional({ nullable: true })
      .isInt({ min: 2000, max: new Date().getFullYear() + 1 })
      .withMessage('Invalid enrollment year'),
    body('gpa')
      .optional({ nullable: true })
      .isFloat({ min: 0, max: 4 })
      .withMessage('GPA must be between 0 and 4'),
    handleValidationErrors
  ],
  studentController.createStudent
);

/**
 * @route   PUT /api/students/:id
 * @desc    Update student
 * @access  Private (Admin only)
 */
router.put(
  '/:id',
  authenticate,
  isAdmin,
  [
    param('id').isInt({ min: 1 }).withMessage('Invalid student ID'),
    body('full_name')
      .optional()
      .trim()
      .isLength({ min: 2, max: 100 })
      .withMessage('Full name must be between 2 and 100 characters'),
    body('email')
      .optional()
      .isEmail()
      .normalizeEmail()
      .withMessage('Valid email is required'),
    body('major_id')
      .optional()
      .isInt({ min: 1 })
      .withMessage('Major ID must be a positive integer'),
    body('phone')
      .optional()
      .matches(/^[0-9+\-\s()]+$/)
      .withMessage('Invalid phone number format'),
    body('date_of_birth')
      .optional()
      .isDate()
      .withMessage('Invalid date format'),
    body('gender')
      .optional()
      .isIn(['male', 'female', 'other'])
      .withMessage('Gender must be male, female, or other'),
    body('status')
      .optional()
      .isIn(['active', 'inactive', 'graduated', 'suspended'])
      .withMessage('Invalid status'),
    body('gpa')
      .optional()
      .isFloat({ min: 0, max: 4 })
      .withMessage('GPA must be between 0 and 4'),
    body('enrollment_year')
      .optional()
      .isInt({ min: 2000, max: new Date().getFullYear() + 1 })
      .withMessage('Invalid enrollment year'),
    handleValidationErrors
  ],
  studentController.updateStudent
);

/**
 * @route   DELETE /api/students/:id
 * @desc    Delete student
 * @access  Private (Admin only)
 */
router.delete(
  '/:id',
  authenticate,
  isAdmin,
  [
    param('id').isInt({ min: 1 }).withMessage('Invalid student ID'),
    handleValidationErrors
  ],
  studentController.deleteStudent
);

/**
 * @swagger
 * /api/students/import:
 *   post:
 *     summary: Import students from Excel file
 *     description: Bulk import students from Excel (.xlsx, .xls). Supports validation mode and import mode. Can skip errors during import.
 *     tags: [Excel Import/Export]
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
 *                 description: Excel file containing student data (.xlsx or .xls)
 *     parameters:
 *       - in: query
 *         name: mode
 *         schema:
 *           type: string
 *           enum: [validate, import]
 *           default: validate
 *         description: |
 *           Operation mode:
 *           - `validate`: Only validate data without importing
 *           - `import`: Validate and import data to database
 *       - in: query
 *         name: skip_errors
 *         schema:
 *           type: boolean
 *           default: false
 *         description: Continue importing valid rows even if some rows have errors
 *     responses:
 *       200:
 *         description: Import successful (or validation complete)
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Successfully imported 3 students
 *                 data:
 *                   type: object
 *                   properties:
 *                     total_rows:
 *                       type: integer
 *                       example: 3
 *                     imported_count:
 *                       type: integer
 *                       example: 3
 *                     skipped_count:
 *                       type: integer
 *                       example: 0
 *                     errors:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           row:
 *                             type: integer
 *                             example: 2
 *                           errors:
 *                             type: array
 *                             items:
 *                               type: string
 *                             example: ["Email is required", "Invalid student code format"]
 *       400:
 *         description: Validation error or missing file
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *             examples:
 *               noFile:
 *                 value:
 *                   success: false
 *                   message: No file uploaded
 *                   data: null
 *                   error:
 *                     code: NO_FILE
 *                     details: []
 *               validationErrors:
 *                 value:
 *                   success: false
 *                   message: Validation errors found in 2 rows
 *                   data:
 *                     errors:
 *                       - row: 2
 *                         errors: ["Email already exists"]
 *                       - row: 3
 *                         errors: ["Invalid major_id"]
 *                   error:
 *                     code: VALIDATION_ERROR
 *                     details: []
 *       401:
 *         description: Unauthorized - Invalid or missing token
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       403:
 *         description: Forbidden - Admin access required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Server error during import
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post(
  '/import',
  authenticate,
  isAdmin,
  upload.single('file'),
  studentController.importStudents
);

module.exports = router;

