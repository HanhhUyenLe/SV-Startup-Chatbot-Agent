const express = require('express');

const router = express.Router();
const { body, query, param } = require('express-validator');
const { authenticate } = require('../middlewares/auth.middleware');
const { handleValidationErrors } = require('../middlewares/validation.middleware');
const studentPortalController = require('../controllers/student-portal.controller');

/**
 * @swagger
 * tags:
 *   name: Student Portal
 *   description: Student portal endpoints for documents, messages, events, and feedback
 */

/**
 * @swagger
 * /api/student/documents:
 *   get:
 *     summary: Get student documents
 *     description: Retrieve student's documents (transcripts, certificates, fee receipts)
 *     tags: [Student Portal]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: type
 *         schema:
 *           type: string
 *           enum: [transcript, certificate, fee_receipt]
 *         description: Filter by document type
 *       - in: query
 *         name: semester
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 3
 *         description: Filter by semester
 *       - in: query
 *         name: year
 *         schema:
 *           type: integer
 *           minimum: 2000
 *           maximum: 2100
 *         description: Filter by year
 *     responses:
 *       200:
 *         description: Documents retrieved successfully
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
 *                     documents:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           id:
 *                             type: integer
 *                           type:
 *                             type: string
 *                           title:
 *                             type: string
 *                           semester:
 *                             type: integer
 *                           year:
 *                             type: integer
 *                           file_url:
 *                             type: string
 *                           file_size:
 *                             type: integer
 *                           created_at:
 *                             type: string
 *                             format: date-time
 *                           status:
 *                             type: string
 *                     student:
 *                       type: object
 *                       properties:
 *                         id:
 *                           type: integer
 *                         student_code:
 *                           type: string
 *                         full_name:
 *                           type: string
 *                 message:
 *                   type: string
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Student not found
 *       500:
 *         description: Server error
 */
router.get(
  '/documents',
  authenticate,
  [
    query('type')
      .optional()
      .isIn(['transcript', 'certificate', 'fee_receipt'])
      .withMessage('Invalid document type'),
    query('semester')
      .optional()
      .isInt({ min: 1, max: 3 })
      .withMessage('Semester must be between 1 and 3'),
    query('year')
      .optional()
      .isInt({ min: 2000, max: 2100 })
      .withMessage('Invalid year'),
    handleValidationErrors
  ],
  studentPortalController.getDocuments
);

/**
 * @swagger
 * /api/student/documents/{id}/download:
 *   get:
 *     summary: Download a specific document
 *     description: Download document file (PDF or Excel)
 *     tags: [Student Portal]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Document ID
 *     responses:
 *       200:
 *         description: File downloaded successfully
 *         content:
 *           application/pdf:
 *             schema:
 *               type: string
 *               format: binary
 *           application/vnd.ms-excel:
 *             schema:
 *               type: string
 *               format: binary
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Document not found
 *       500:
 *         description: Server error
 */
router.get(
  '/documents/:id/download',
  authenticate,
  [
    param('id')
      .isInt({ min: 1 })
      .withMessage('Invalid document ID'),
    handleValidationErrors
  ],
  studentPortalController.downloadDocument
);

/**
 * @swagger
 * /api/student/messages:
 *   get:
 *     summary: Get student messages
 *     description: Retrieve student's personal messages and notifications
 *     tags: [Student Portal]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [read, unread]
 *         description: Filter by read status
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: Page number for pagination
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 20
 *         description: Number of items per page
 *     responses:
 *       200:
 *         description: Messages retrieved successfully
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
 *                     messages:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           id:
 *                             type: integer
 *                           from:
 *                             type: string
 *                           subject:
 *                             type: string
 *                           content:
 *                             type: string
 *                           type:
 *                             type: string
 *                           priority:
 *                             type: string
 *                           status:
 *                             type: string
 *                           created_at:
 *                             type: string
 *                             format: date-time
 *                           read_at:
 *                             type: string
 *                             format: date-time
 *                             nullable: true
 *                     pagination:
 *                       type: object
 *                       properties:
 *                         total:
 *                           type: integer
 *                         page:
 *                           type: integer
 *                         limit:
 *                           type: integer
 *                         total_pages:
 *                           type: integer
 *                     stats:
 *                       type: object
 *                       properties:
 *                         total:
 *                           type: integer
 *                         unread:
 *                           type: integer
 *                         read:
 *                           type: integer
 *                 message:
 *                   type: string
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Student not found
 *       500:
 *         description: Server error
 */
router.get(
  '/messages',
  authenticate,
  [
    query('status')
      .optional()
      .isIn(['read', 'unread'])
      .withMessage('Status must be either "read" or "unread"'),
    query('page')
      .optional()
      .isInt({ min: 1 })
      .withMessage('Page must be a positive integer'),
    query('limit')
      .optional()
      .isInt({ min: 1, max: 100 })
      .withMessage('Limit must be between 1 and 100'),
    handleValidationErrors
  ],
  studentPortalController.getMessages
);

/**
 * @swagger
 * /api/student/messages/{id}/read:
 *   patch:
 *     summary: Mark message as read
 *     description: Update message status to read
 *     tags: [Student Portal]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Message ID
 *     responses:
 *       200:
 *         description: Message marked as read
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
 *                 data:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: integer
 *                     status:
 *                       type: string
 *                       example: read
 *                     read_at:
 *                       type: string
 *                       format: date-time
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Message not found
 *       500:
 *         description: Server error
 */
router.patch(
  '/messages/:id/read',
  authenticate,
  [
    param('id')
      .isInt({ min: 1 })
      .withMessage('Invalid message ID'),
    handleValidationErrors
  ],
  studentPortalController.markMessageAsRead
);

/**
 * @swagger
 * /api/student/messages/{id}:
 *   delete:
 *     summary: Delete message
 *     description: Delete a message from inbox
 *     tags: [Student Portal]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Message ID
 *     responses:
 *       200:
 *         description: Message deleted successfully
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
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Message not found
 *       500:
 *         description: Server error
 */
router.delete(
  '/messages/:id',
  authenticate,
  [
    param('id')
      .isInt({ min: 1 })
      .withMessage('Invalid message ID'),
    handleValidationErrors
  ],
  studentPortalController.deleteMessage
);

/**
 * @swagger
 * /api/student/feedback:
 *   post:
 *     summary: Submit student feedback
 *     description: Submit feedback or rate services
 *     tags: [Student Portal]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - category
 *               - subject
 *               - content
 *             properties:
 *               category:
 *                 type: string
 *                 enum: [academic, facility, support, other]
 *                 description: Feedback category
 *                 example: academic
 *               subject:
 *                 type: string
 *                 minLength: 5
 *                 maxLength: 200
 *                 description: Feedback subject/title
 *                 example: Đề xuất cải thiện phòng thực hành
 *               content:
 *                 type: string
 *                 minLength: 10
 *                 maxLength: 2000
 *                 description: Detailed feedback content
 *                 example: Phòng thực hành máy tính cần nâng cấp cấu hình và cài đặt thêm phần mềm
 *               rating:
 *                 type: integer
 *                 minimum: 1
 *                 maximum: 5
 *                 description: Optional rating (1-5 stars)
 *                 example: 4
 *     responses:
 *       201:
 *         description: Feedback submitted successfully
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
 *                 data:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: integer
 *                     student_id:
 *                       type: integer
 *                     student_code:
 *                       type: string
 *                     full_name:
 *                       type: string
 *                     category:
 *                       type: string
 *                     subject:
 *                       type: string
 *                     content:
 *                       type: string
 *                     rating:
 *                       type: integer
 *                       nullable: true
 *                     status:
 *                       type: string
 *                     created_at:
 *                       type: string
 *                       format: date-time
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Student not found
 *       500:
 *         description: Server error
 */
router.post(
  '/feedback',
  authenticate,
  [
    body('category')
      .notEmpty()
      .withMessage('Category is required')
      .isIn(['academic', 'facility', 'support', 'other'])
      .withMessage('Invalid category'),
    body('subject')
      .notEmpty()
      .withMessage('Subject is required')
      .isLength({ min: 5, max: 200 })
      .withMessage('Subject must be between 5 and 200 characters'),
    body('content')
      .notEmpty()
      .withMessage('Content is required')
      .isLength({ min: 10, max: 2000 })
      .withMessage('Content must be between 10 and 2000 characters'),
    body('rating')
      .optional()
      .isInt({ min: 1, max: 5 })
      .withMessage('Rating must be between 1 and 5'),
    handleValidationErrors
  ],
  studentPortalController.submitFeedback
);

/**
 * @swagger
 * /api/student/events:
 *   get:
 *     summary: Get student events
 *     description: Retrieve events from Student Affairs office (CTSV)
 *     tags: [Student Portal]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [upcoming, ongoing, completed]
 *         description: Filter by event status
 *       - in: query
 *         name: month
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 12
 *         description: Filter by month
 *       - in: query
 *         name: year
 *         schema:
 *           type: integer
 *           minimum: 2000
 *           maximum: 2100
 *         description: Filter by year
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 20
 *         description: Items per page
 *     responses:
 *       200:
 *         description: Events retrieved successfully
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
 *                     events:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           id:
 *                             type: integer
 *                           title:
 *                             type: string
 *                           description:
 *                             type: string
 *                           category:
 *                             type: string
 *                           location:
 *                             type: string
 *                           start_date:
 *                             type: string
 *                             format: date-time
 *                           end_date:
 *                             type: string
 *                             format: date-time
 *                           organizer:
 *                             type: string
 *                           registration_required:
 *                             type: boolean
 *                           registration_deadline:
 *                             type: string
 *                             format: date-time
 *                             nullable: true
 *                           max_participants:
 *                             type: integer
 *                             nullable: true
 *                           current_participants:
 *                             type: integer
 *                             nullable: true
 *                           status:
 *                             type: string
 *                           image_url:
 *                             type: string
 *                     pagination:
 *                       type: object
 *                       properties:
 *                         total:
 *                           type: integer
 *                         page:
 *                           type: integer
 *                         limit:
 *                           type: integer
 *                         total_pages:
 *                           type: integer
 *                     stats:
 *                       type: object
 *                       properties:
 *                         total:
 *                           type: integer
 *                         upcoming:
 *                           type: integer
 *                         ongoing:
 *                           type: integer
 *                         completed:
 *                           type: integer
 *                 message:
 *                   type: string
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Student not found
 *       500:
 *         description: Server error
 */
router.get(
  '/events',
  authenticate,
  [
    query('status')
      .optional()
      .isIn(['upcoming', 'ongoing', 'completed'])
      .withMessage('Invalid status'),
    query('month')
      .optional()
      .isInt({ min: 1, max: 12 })
      .withMessage('Month must be between 1 and 12'),
    query('year')
      .optional()
      .isInt({ min: 2000, max: 2100 })
      .withMessage('Invalid year'),
    query('page')
      .optional()
      .isInt({ min: 1 })
      .withMessage('Page must be a positive integer'),
    query('limit')
      .optional()
      .isInt({ min: 1, max: 100 })
      .withMessage('Limit must be between 1 and 100'),
    handleValidationErrors
  ],
  studentPortalController.getEvents
);

/**
 * @swagger
 * /api/student/events/{id}/register:
 *   post:
 *     summary: Register for an event
 *     description: Register student for a specific event
 *     tags: [Student Portal]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Event ID
 *     responses:
 *       201:
 *         description: Event registration successful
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
 *                 data:
 *                   type: object
 *                   properties:
 *                     event_id:
 *                       type: integer
 *                     student_id:
 *                       type: integer
 *                     student_code:
 *                       type: string
 *                     registered_at:
 *                       type: string
 *                       format: date-time
 *       400:
 *         description: Registration error (full, deadline passed, etc.)
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Event or student not found
 *       409:
 *         description: Already registered
 *       500:
 *         description: Server error
 */
router.post(
  '/events/:id/register',
  authenticate,
  [
    param('id')
      .isInt({ min: 1 })
      .withMessage('Invalid event ID'),
    handleValidationErrors
  ],
  studentPortalController.registerForEvent
);

/**
 * @swagger
 * /api/student/profile:
 *   get:
 *     summary: Get student profile
 *     description: Retrieve authenticated student's full profile information
 *     tags: [Student Portal]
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
router.get('/profile', authenticate, studentPortalController.getProfile);

/**
 * @swagger
 * /api/student/profile:
 *   put:
 *     summary: Update student profile
 *     description: Update student's personal information (phone, address, emergency contact)
 *     tags: [Student Portal]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               phone:
 *                 type: string
 *                 example: "0987654321"
 *               address:
 *                 type: string
 *                 example: "456 Lê Văn Việt, Q.9, TP.HCM"
 *               emergency_contact:
 *                 type: object
 *                 properties:
 *                   name:
 *                     type: string
 *                     example: "Nguyễn Thị B"
 *                   phone:
 *                     type: string
 *                     example: "0123456789"
 *                   relationship:
 *                     type: string
 *                     example: "Mẹ"
 *     responses:
 *       200:
 *         description: Profile updated successfully
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Student not found
 */
router.put(
  '/profile',
  authenticate,
  [
    body('phone').optional().matches(/^[0-9]{10,11}$/).withMessage('Invalid phone number'),
    body('address').optional().isString().trim(),
    body('emergency_contact').optional().isObject(),
    body('emergency_contact.name').optional().isString().trim(),
    body('emergency_contact.phone').optional().matches(/^[0-9]{10,11}$/),
    body('emergency_contact.relationship').optional().isString().trim(),
    handleValidationErrors
  ],
  studentPortalController.updateProfile
);

/**
 * @swagger
 * /api/student/upload-photo:
 *   post:
 *     summary: Upload student photo
 *     description: Upload profile photo for authenticated student
 *     tags: [Student Portal]
 *     security:
 *       - bearerAuth: []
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
 *     responses:
 *       200:
 *         description: Photo uploaded successfully
 *       400:
 *         description: No file uploaded
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Student not found
 */
router.post('/upload-photo', authenticate, studentPortalController.uploadPhoto);

/**
 * @swagger
 * /api/student/courses:
 *   get:
 *     summary: Get enrolled courses
 *     description: Get list of courses student is currently enrolled in
 *     tags: [Student Portal]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: semester
 *         schema:
 *           type: integer
 *         description: Filter by semester
 *       - in: query
 *         name: year
 *         schema:
 *           type: integer
 *         description: Filter by year
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [enrolled, completed, dropped]
 *         description: Filter by enrollment status
 *     responses:
 *       200:
 *         description: Courses retrieved successfully
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Student not found
 */
router.get(
  '/courses',
  authenticate,
  [
    query('semester').optional().isInt({ min: 1, max: 3 }).toInt(),
    query('year').optional().isInt({ min: 2000, max: 2100 }).toInt(),
    query('status').optional().isIn(['enrolled', 'completed', 'dropped']),
    handleValidationErrors
  ],
  studentPortalController.getCourses
);

/**
 * @swagger
 * /api/student/grades:
 *   get:
 *     summary: Get student grades
 *     description: Get grade history with GPA calculations
 *     tags: [Student Portal]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: semester
 *         schema:
 *           type: integer
 *         description: Filter by semester
 *       - in: query
 *         name: year
 *         schema:
 *           type: integer
 *         description: Filter by year
 *     responses:
 *       200:
 *         description: Grades retrieved successfully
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
 *                     grades:
 *                       type: array
 *                       items:
 *                         type: object
 *                     summary:
 *                       type: object
 *                       properties:
 *                         semester_gpa:
 *                           type: number
 *                         cumulative_gpa:
 *                           type: number
 *                         total_credits_earned:
 *                           type: integer
 *                         total_credits_required:
 *                           type: integer
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Student not found
 */
router.get(
  '/grades',
  authenticate,
  [
    query('semester').optional().isInt({ min: 1, max: 3 }).toInt(),
    query('year').optional().isInt({ min: 2000, max: 2100 }).toInt(),
    handleValidationErrors
  ],
  studentPortalController.getGrades
);

/**
 * @swagger
 * /api/student/schedule:
 *   get:
 *     summary: Get weekly schedule
 *     description: Get student's weekly timetable
 *     tags: [Student Portal]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: week
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Week number
 *       - in: query
 *         name: semester
 *         schema:
 *           type: integer
 *         description: Semester
 *       - in: query
 *         name: year
 *         schema:
 *           type: integer
 *         description: Year
 *     responses:
 *       200:
 *         description: Schedule retrieved successfully
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Student not found
 */
router.get(
  '/schedule',
  authenticate,
  [
    query('week').optional().isInt({ min: 1, max: 20 }).toInt(),
    query('semester').optional().isInt({ min: 1, max: 3 }).toInt(),
    query('year').optional().isInt({ min: 2000, max: 2100 }).toInt(),
    handleValidationErrors
  ],
  studentPortalController.getSchedule
);

/**
 * @swagger
 * /api/student/attendance:
 *   get:
 *     summary: Get attendance history
 *     description: Get student's attendance records with statistics
 *     tags: [Student Portal]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: course_id
 *         schema:
 *           type: string
 *         description: Filter by course code
 *       - in: query
 *         name: from_date
 *         schema:
 *           type: string
 *           format: date
 *         description: Start date (YYYY-MM-DD)
 *       - in: query
 *         name: to_date
 *         schema:
 *           type: string
 *           format: date
 *         description: End date (YYYY-MM-DD)
 *     responses:
 *       200:
 *         description: Attendance retrieved successfully
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Student not found
 */
router.get(
  '/attendance',
  authenticate,
  [
    query('course_id').optional().isString(),
    query('from_date').optional().isDate(),
    query('to_date').optional().isDate(),
    handleValidationErrors
  ],
  studentPortalController.getAttendance
);

/**
 * @swagger
 * /api/student/tuition:
 *   get:
 *     summary: Get tuition information
 *     description: Get tuition fees and payment history
 *     tags: [Student Portal]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: semester
 *         schema:
 *           type: integer
 *         description: Filter by semester
 *       - in: query
 *         name: year
 *         schema:
 *           type: integer
 *         description: Filter by year
 *     responses:
 *       200:
 *         description: Tuition information retrieved successfully
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Student not found
 */
router.get(
  '/tuition',
  authenticate,
  [
    query('semester').optional().isInt({ min: 1, max: 3 }).toInt(),
    query('year').optional().isInt({ min: 2000, max: 2100 }).toInt(),
    handleValidationErrors
  ],
  studentPortalController.getTuition
);

/**
 * @swagger
 * /api/student/course-registration:
 *   post:
 *     summary: Register for courses
 *     description: Register for courses in upcoming semester
 *     tags: [Student Portal]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - semester
 *               - year
 *               - course_ids
 *             properties:
 *               semester:
 *                 type: integer
 *                 example: 2
 *               year:
 *                 type: integer
 *                 example: 2025
 *               course_ids:
 *                 type: array
 *                 items:
 *                   type: integer
 *                 example: [10, 11, 12, 13]
 *     responses:
 *       201:
 *         description: Course registration successful
 *       400:
 *         description: Validation error or registration closed
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Student not found
 *       409:
 *         description: Already registered or schedule conflict
 */
router.post(
  '/course-registration',
  authenticate,
  [
    body('semester').isInt({ min: 1, max: 3 }).withMessage('Invalid semester'),
    body('year').isInt({ min: 2000, max: 2100 }).withMessage('Invalid year'),
    body('course_ids').isArray({ min: 1 }).withMessage('course_ids must be a non-empty array'),
    body('course_ids.*').isInt({ min: 1 }).withMessage('Each course ID must be a positive integer'),
    handleValidationErrors
  ],
  studentPortalController.registerCourses
);

/**
 * @swagger
 * /api/student/notifications:
 *   get:
 *     summary: Get personal notifications
 *     description: Get student's personal notifications with pagination
 *     tags: [Student Portal]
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
 *         name: is_read
 *         schema:
 *           type: boolean
 *         description: Filter by read status
 *     responses:
 *       200:
 *         description: Notifications retrieved successfully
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
 *                     notifications:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           id:
 *                             type: integer
 *                           type:
 *                             type: string
 *                           title:
 *                             type: string
 *                           content:
 *                             type: string
 *                           is_read:
 *                             type: boolean
 *                           created_at:
 *                             type: string
 *                             format: date-time
 *                     pagination:
 *                       type: object
 *                       properties:
 *                         total:
 *                           type: integer
 *                         page:
 *                           type: integer
 *                         limit:
 *                           type: integer
 *                         unread_count:
 *                           type: integer
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Student not found
 */
router.get(
  '/notifications',
  authenticate,
  [
    query('page').optional().isInt({ min: 1 }).toInt(),
    query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
    query('is_read').optional().isBoolean().toBoolean(),
    handleValidationErrors
  ],
  studentPortalController.getNotifications
);

module.exports = router;
