const express = require('express');

const router = express.Router();
const { body, query, param } = require('express-validator');
const { handleValidationErrors } = require('../middlewares/validation.middleware');
const publicController = require('../controllers/public.controller');

// Import new Phase 5 public routes
const publicRoutesV2 = require('./public/index');

// Mount Phase 5 routes (Landing, Admission, About, Contact, Resources, Features)
router.use('/', publicRoutesV2);

/**
 * @swagger
 * tags:
 *   name: Public
 *   description: Public APIs for guest users (no authentication required)
 */

/**
 * @swagger
 * /api/public/programs:
 *   get:
 *     summary: Lấy danh sách chương trình đào tạo
 *     tags: [Public]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Số trang
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Số items per page
 *       - in: query
 *         name: faculty_id
 *         schema:
 *           type: integer
 *         description: ID khoa (filter)
 *       - in: query
 *         name: level
 *         schema:
 *           type: string
 *           enum: [undergraduate, graduate, postgraduate]
 *         description: Bậc đào tạo
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Tìm kiếm theo tên, code, description
 *     responses:
 *       200:
 *         description: Lấy danh sách thành công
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
 *                     programs:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           id:
 *                             type: integer
 *                           name:
 *                             type: string
 *                           code:
 *                             type: string
 *                           faculty_id:
 *                             type: integer
 *                           faculty_name:
 *                             type: string
 *                           level:
 *                             type: string
 *                           duration:
 *                             type: string
 *                           degree:
 *                             type: string
 *                           description:
 *                             type: string
 *                           tuition_fee:
 *                             type: string
 *                           image_url:
 *                             type: string
 *                           total_students:
 *                             type: integer
 *                           career_opportunities:
 *                             type: array
 *                             items:
 *                               type: string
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
 */
router.get(
  '/programs',
  [
    query('page').optional().isInt({ min: 1 }).toInt().withMessage('page must be a positive integer'),
    query('limit').optional().isInt({ min: 1, max: 100 }).toInt().withMessage('limit must be between 1 and 100'),
    query('faculty_id').optional().isInt({ min: 1 }).toInt().withMessage('faculty_id must be a positive integer'),
    query('level').optional().isIn(['undergraduate', 'graduate', 'postgraduate']).withMessage('Invalid level'),
    query('search').optional().isString().trim().withMessage('search must be a string'),
    handleValidationErrors
  ],
  publicController.getPrograms
);

/**
 * @swagger
 * /api/public/programs/{id}:
 *   get:
 *     summary: Lấy chi tiết chương trình đào tạo
 *     tags: [Public]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Program ID
 *     responses:
 *       200:
 *         description: Lấy chi tiết thành công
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
 *                     id:
 *                       type: integer
 *                     name:
 *                       type: string
 *                     code:
 *                       type: string
 *                     faculty:
 *                       type: object
 *                       properties:
 *                         id:
 *                           type: integer
 *                         name:
 *                           type: string
 *                         dean_name:
 *                           type: string
 *                     level:
 *                       type: string
 *                     duration:
 *                       type: string
 *                     degree:
 *                       type: string
 *                     description:
 *                       type: string
 *                     tuition_fee:
 *                       type: string
 *                     curriculum:
 *                       type: array
 *                       items:
 *                         type: object
 *                     admission_requirements:
 *                       type: object
 *                     career_opportunities:
 *                       type: array
 *                       items:
 *                         type: string
 *                     image_url:
 *                       type: string
 */
router.get(
  '/programs/:id',
  [
    param('id').isInt({ min: 1 }).toInt().withMessage('id must be a positive integer'),
    handleValidationErrors
  ],
  publicController.getProgramById
);

/**
 * @swagger
 * /api/public/news:
 *   get:
 *     summary: Lấy danh sách tin tức
 *     tags: [Public]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *           enum: [admission, event, scholarship, announcement]
 *         description: Danh mục tin tức
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Tìm kiếm theo title, summary
 *       - in: query
 *         name: is_featured
 *         schema:
 *           type: boolean
 *         description: Lọc tin nổi bật
 *     responses:
 *       200:
 *         description: Lấy danh sách tin tức thành công
 */
router.get(
  '/news',
  [
    query('page').optional().isInt({ min: 1 }).toInt(),
    query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
    query('category').optional().isIn(['admission', 'event', 'scholarship', 'announcement']),
    query('search').optional().isString().trim(),
    query('is_featured').optional().isBoolean().toBoolean(),
    handleValidationErrors
  ],
  publicController.getNews
);

/**
 * @swagger
 * /api/public/news/{slug}:
 *   get:
 *     summary: Lấy chi tiết tin tức theo slug
 *     tags: [Public]
 *     parameters:
 *       - in: path
 *         name: slug
 *         required: true
 *         schema:
 *           type: string
 *         description: News slug
 *     responses:
 *       200:
 *         description: Lấy chi tiết tin tức thành công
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
 *                     id:
 *                       type: integer
 *                     title:
 *                       type: string
 *                     slug:
 *                       type: string
 *                     category:
 *                       type: string
 *                     content:
 *                       type: string
 *                       description: Full HTML content
 *                     image_url:
 *                       type: string
 *                     author:
 *                       type: string
 *                     view_count:
 *                       type: integer
 *                     is_featured:
 *                       type: boolean
 *                     published_at:
 *                       type: string
 *                       format: date-time
 *                     related_news:
 *                       type: array
 *                       items:
 *                         type: object
 */
router.get(
  '/news/:slug',
  [
    param('slug').isString().trim().notEmpty().withMessage('slug is required'),
    handleValidationErrors
  ],
  publicController.getNewsBySlug
);

/**
 * @swagger
 * /api/public/faculties:
 *   get:
 *     summary: Lấy danh sách khoa
 *     tags: [Public]
 *     responses:
 *       200:
 *         description: Lấy danh sách khoa thành công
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
 *                     faculties:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           id:
 *                             type: integer
 *                           name:
 *                             type: string
 *                           code:
 *                             type: string
 *                           description:
 *                             type: string
 *                           dean_name:
 *                             type: string
 *                           phone:
 *                             type: string
 *                           email:
 *                             type: string
 *                           address:
 *                             type: string
 *                           total_programs:
 *                             type: integer
 *                           total_students:
 *                             type: integer
 *                           image_url:
 *                             type: string
 */
router.get('/faculties', publicController.getFaculties);

/**
 * @swagger
 * /api/public/contact-info:
 *   get:
 *     summary: Lấy thông tin liên hệ trường
 *     tags: [Public]
 *     responses:
 *       200:
 *         description: Lấy thông tin liên hệ thành công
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
 *                     university_name:
 *                       type: string
 *                     address:
 *                       type: string
 *                     phone:
 *                       type: string
 *                     hotline:
 *                       type: string
 *                     email:
 *                       type: string
 *                     website:
 *                       type: string
 *                     facebook:
 *                       type: string
 *                     working_hours:
 *                       type: object
 *                     campuses:
 *                       type: array
 */
router.get('/contact-info', publicController.getContactInfo);

/**
 * @swagger
 * /api/public/contact:
 *   post:
 *     summary: Gửi form liên hệ
 *     tags: [Public]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - full_name
 *               - email
 *               - phone
 *               - subject
 *               - message
 *             properties:
 *               full_name:
 *                 type: string
 *                 example: Nguyễn Văn A
 *               email:
 *                 type: string
 *                 format: email
 *                 example: student@example.com
 *               phone:
 *                 type: string
 *                 example: "0123456789"
 *               subject:
 *                 type: string
 *                 example: Tư vấn tuyển sinh
 *               message:
 *                 type: string
 *                 example: Tôi muốn biết thêm về chương trình đào tạo CNTT
 *               program_interested:
 *                 type: string
 *                 example: Công nghệ thông tin
 *     responses:
 *       201:
 *         description: Gửi form thành công
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                   example: Cảm ơn bạn đã liên hệ. Chúng tôi sẽ phản hồi trong vòng 24h.
 */
router.post(
  '/contact',
  [
    body('full_name').isString().trim().notEmpty().withMessage('Họ tên là bắt buộc'),
    body('email').isEmail().normalizeEmail().withMessage('Email không hợp lệ'),
    body('phone').isString().trim().matches(/^[0-9]{10,11}$/).withMessage('Số điện thoại không hợp lệ'),
    body('subject').isString().trim().notEmpty().withMessage('Tiêu đề là bắt buộc'),
    body('message').isString().trim().isLength({ min: 10, max: 2000 }).withMessage('Nội dung phải từ 10-2000 ký tự'),
    body('program_interested').optional().isString().trim(),
    handleValidationErrors
  ],
  publicController.submitContact
);

/**
 * @swagger
 * /api/public/faqs:
 *   get:
 *     summary: Lấy danh sách câu hỏi thường gặp
 *     tags: [Public]
 *     parameters:
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *           enum: [tuition, admission, scholarship, graduation, dormitory]
 *         description: Danh mục câu hỏi
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Tìm kiếm trong câu hỏi/câu trả lời
 *     responses:
 *       200:
 *         description: Lấy danh sách FAQs thành công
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
 *                     faqs:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           id:
 *                             type: integer
 *                           question:
 *                             type: string
 *                           answer:
 *                             type: string
 *                           category:
 *                             type: string
 *                           order:
 *                             type: integer
 *                           view_count:
 *                             type: integer
 */
router.get(
  '/faqs',
  [
    query('category').optional().isIn(['tuition', 'admission', 'scholarship', 'graduation', 'dormitory']),
    query('search').optional().isString().trim(),
    handleValidationErrors
  ],
  publicController.getFAQs
);

/**
 * @swagger
 * /api/public/admission-info:
 *   get:
 *     summary: Lấy thông tin tuyển sinh
 *     tags: [Public]
 *     responses:
 *       200:
 *         description: Lấy thông tin tuyển sinh thành công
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
 *                     year:
 *                       type: integer
 *                     start_date:
 *                       type: string
 *                       format: date
 *                     end_date:
 *                       type: string
 *                       format: date
 *                     methods:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           name:
 *                             type: string
 *                           description:
 *                             type: string
 *                           min_score:
 *                             type: number
 *                           subjects:
 *                             type: array
 *                             items:
 *                               type: string
 *                     tuition_range:
 *                       type: object
 *                       properties:
 *                         min:
 *                           type: number
 *                         max:
 *                           type: number
 *                     application_fee:
 *                       type: number
 *                     documents_required:
 *                       type: array
 *                       items:
 *                         type: string
 */
router.get('/admission-info', publicController.getAdmissionInfo);

/**
 * @swagger
 * /api/public/program-detail/{id}:
 *   get:
 *     summary: Lấy thông tin chi tiết ngành học từ program_details
 *     tags: [Public]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID của ngành học (major_id)
 *     responses:
 *       200:
 *         description: Lấy thông tin chi tiết thành công
 *       404:
 *         description: Không tìm thấy ngành học
 */
router.get(
  '/program-detail/:id',
  [
    param('id').isInt({ min: 1 }).withMessage('ID ngành học phải là số nguyên dương')
  ],
  handleValidationErrors,
  publicController.getProgramDetail
);

/**
 * @swagger
 * /api/public/program-details-list:
 *   get:
 *     summary: Lấy danh sách ngành học có chi tiết đầy đủ
 *     tags: [Public]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 20
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *       - in: query
 *         name: faculty_id
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Lấy danh sách thành công
 */
router.get(
  '/program-details-list',
  [
    query('page').optional().isInt({ min: 1 }),
    query('limit').optional().isInt({ min: 1, max: 100 }),
    query('faculty_id').optional().isInt({ min: 1 })
  ],
  handleValidationErrors,
  publicController.getProgramsList
);

module.exports = router;
