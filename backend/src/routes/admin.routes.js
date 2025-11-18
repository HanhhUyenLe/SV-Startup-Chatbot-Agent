const express = require('express');

const router = express.Router();

const adminController = require('../controllers/admin.controller');
const { authenticate, isAdmin } = require('../middlewares/auth.middleware');

/**
 * Apply authentication and admin authorization to all routes
 * Tất cả routes trong file này yêu cầu đăng nhập và phải là admin
 */
router.use(authenticate);
router.use(isAdmin);

/**
 * @swagger
 * /api/admin/dashboard:
 *   get:
 *     summary: Get overall dashboard overview (legacy)
 *     description: |
 *       Get basic dashboard statistics including:
 *       - Total counts (students, news, users, chat sessions)
 *       - Recent activities (latest students and news)
 *       
 *       **Note:** This is the legacy endpoint. Use `/api/admin/dashboard/stats` for comprehensive statistics.
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Dashboard overview retrieved successfully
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
 *                   example: "Dashboard data retrieved successfully"
 *                 data:
 *                   type: object
 *                   properties:
 *                     overview:
 *                       type: object
 *                       properties:
 *                         total_students:
 *                           type: integer
 *                           example: 150
 *                         active_students:
 *                           type: integer
 *                           example: 120
 *                         total_news:
 *                           type: integer
 *                           example: 45
 *                         published_news:
 *                           type: integer
 *                           example: 38
 *                         total_chat_sessions:
 *                           type: integer
 *                           example: 0
 *                         today_sessions:
 *                           type: integer
 *                           example: 0
 *                         total_users:
 *                           type: integer
 *                           example: 155
 *                     recent_activities:
 *                       type: object
 *                       properties:
 *                         students:
 *                           type: array
 *                           description: 5 latest students
 *                           items:
 *                             $ref: '#/components/schemas/Student'
 *                         news:
 *                           type: array
 *                           description: 5 latest news
 *                           items:
 *                             $ref: '#/components/schemas/News'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
router.get('/dashboard', adminController.getDashboard);

/**
 * @swagger
 * /api/admin/dashboard/stats:
 *   get:
 *     summary: Get comprehensive dashboard statistics
 *     description: |
 *       Retrieve complete statistics for admin dashboard including:
 *       - Total students and breakdown by status
 *       - Students by major (for bar chart)
 *       - Students by enrollment year (for line chart)
 *       - GPA distribution (for bar chart)
 *       - Average GPA and other metrics
 *       
 *       **Used by:** Admin Dashboard Component (frontend)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Dashboard statistics retrieved successfully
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
 *                   example: "Dashboard statistics retrieved successfully"
 *                 data:
 *                   type: object
 *                   properties:
 *                     total_students:
 *                       type: integer
 *                       description: Total number of students
 *                       example: 150
 *                     active_students:
 *                       type: integer
 *                       description: Number of active students
 *                       example: 120
 *                     inactive_students:
 *                       type: integer
 *                       description: Number of inactive students
 *                       example: 10
 *                     graduated_students:
 *                       type: integer
 *                       description: Number of graduated students
 *                       example: 15
 *                     suspended_students:
 *                       type: integer
 *                       description: Number of suspended students
 *                       example: 5
 *                     total_majors:
 *                       type: integer
 *                       description: Total number of majors
 *                       example: 8
 *                     average_gpa:
 *                       type: number
 *                       format: float
 *                       description: Average GPA of all students
 *                       example: 3.2
 *                     students_by_major:
 *                       type: array
 *                       description: Students grouped by major (for bar chart)
 *                       items:
 *                         type: object
 *                         properties:
 *                           major_id:
 *                             type: integer
 *                             example: 1
 *                           major_name:
 *                             type: string
 *                             example: "Công nghệ thông tin"
 *                           major_code:
 *                             type: string
 *                             example: "IT"
 *                           count:
 *                             type: integer
 *                             example: 45
 *                     students_by_status:
 *                       type: object
 *                       description: Students grouped by status (for doughnut chart)
 *                       properties:
 *                         active:
 *                           type: integer
 *                           example: 120
 *                         inactive:
 *                           type: integer
 *                           example: 10
 *                         graduated:
 *                           type: integer
 *                           example: 15
 *                         suspended:
 *                           type: integer
 *                           example: 5
 *                     students_by_year:
 *                       type: array
 *                       description: Students grouped by enrollment year (for line chart)
 *                       items:
 *                         type: object
 *                         properties:
 *                           year:
 *                             type: integer
 *                             example: 2024
 *                           count:
 *                             type: integer
 *                             example: 50
 *                     gpa_distribution:
 *                       type: object
 *                       description: GPA distribution in 6 ranges (for bar chart)
 *                       properties:
 *                         0-1:
 *                           type: integer
 *                           example: 5
 *                         1-2:
 *                           type: integer
 *                           example: 10
 *                         2-2.5:
 *                           type: integer
 *                           example: 20
 *                         2.5-3:
 *                           type: integer
 *                           example: 35
 *                         3-3.5:
 *                           type: integer
 *                           example: 50
 *                         3.5-4:
 *                           type: integer
 *                           example: 30
 *             examples:
 *               success:
 *                 summary: Successful response
 *                 value:
 *                   success: true
 *                   message: "Dashboard statistics retrieved successfully"
 *                   data:
 *                     total_students: 150
 *                     active_students: 120
 *                     inactive_students: 10
 *                     graduated_students: 15
 *                     suspended_students: 5
 *                     total_majors: 8
 *                     average_gpa: 3.2
 *                     students_by_major:
 *                       - major_id: 1
 *                         major_name: "Công nghệ thông tin"
 *                         major_code: "IT"
 *                         count: 45
 *                       - major_id: 2
 *                         major_name: "Kinh tế"
 *                         major_code: "ECO"
 *                         count: 38
 *                       - major_id: 3
 *                         major_name: "Kế toán"
 *                         major_code: "ACC"
 *                         count: 32
 *                     students_by_status:
 *                       active: 120
 *                       inactive: 10
 *                       graduated: 15
 *                       suspended: 5
 *                     students_by_year:
 *                       - year: 2022
 *                         count: 30
 *                       - year: 2023
 *                         count: 45
 *                       - year: 2024
 *                         count: 50
 *                     gpa_distribution:
 *                       "0-1": 5
 *                       "1-2": 10
 *                       "2-2.5": 20
 *                       "2.5-3": 35
 *                       "3-3.5": 50
 *                       "3.5-4": 30
 *       401:
 *         description: Unauthorized - No valid JWT token provided
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             examples:
 *               unauthorized:
 *                 summary: Missing or invalid token
 *                 value:
 *                   success: false
 *                   message: "Unauthorized access"
 *                   data: null
 *                   error:
 *                     code: "UNAUTHORIZED"
 *                     message: "No authentication token provided"
 *       403:
 *         description: Forbidden - User is not an admin
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             examples:
 *               forbidden:
 *                 summary: Not an admin
 *                 value:
 *                   success: false
 *                   message: "Access forbidden"
 *                   data: null
 *                   error:
 *                     code: "FORBIDDEN"
 *                     message: "Admin access required"
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             examples:
 *               server_error:
 *                 summary: Database error
 *                 value:
 *                   success: false
 *                   message: "Internal server error"
 *                   data: null
 *                   error:
 *                     code: "INTERNAL_SERVER_ERROR"
 *                     message: "Failed to retrieve dashboard statistics"
 */
router.get('/dashboard/stats', adminController.getDashboardStats);

/**
 * @swagger
 * /api/admin/stats/students:
 *   get:
 *     summary: Get detailed student statistics
 *     description: |
 *       Retrieve comprehensive student statistics including:
 *       - Breakdown by status (active, inactive, graduated, suspended)
 *       - Distribution by enrollment year
 *       - Distribution by major
 *       - GPA statistics (average, min, max, count)
 *       - Gender distribution
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Student statistics retrieved successfully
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
 *                   example: "Student statistics retrieved successfully"
 *                 data:
 *                   type: object
 *                   properties:
 *                     by_status:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           status:
 *                             type: string
 *                             example: "active"
 *                           count:
 *                             type: integer
 *                             example: 120
 *                     by_year:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           enrollment_year:
 *                             type: integer
 *                             example: 2024
 *                           count:
 *                             type: integer
 *                             example: 50
 *                     by_major:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           major_id:
 *                             type: integer
 *                             example: 1
 *                           major_name:
 *                             type: string
 *                             example: "Công nghệ thông tin"
 *                           count:
 *                             type: integer
 *                             example: 45
 *                     gpa_statistics:
 *                       type: object
 *                       properties:
 *                         avg_gpa:
 *                           type: number
 *                           format: float
 *                           example: 3.2
 *                         min_gpa:
 *                           type: number
 *                           format: float
 *                           example: 1.5
 *                         max_gpa:
 *                           type: number
 *                           format: float
 *                           example: 4.0
 *                         students_with_gpa:
 *                           type: integer
 *                           example: 145
 *                     by_gender:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           gender:
 *                             type: string
 *                             example: "male"
 *                           count:
 *                             type: integer
 *                             example: 75
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       403:
 *         description: Forbidden - Admin only
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.get('/stats/students', adminController.getStudentStats);

/**
 * @swagger
 * /api/admin/stats/news:
 *   get:
 *     summary: Get detailed news statistics
 *     description: |
 *       Retrieve comprehensive news statistics including:
 *       - Breakdown by status (draft, published, archived)
 *       - Distribution by category
 *       - Most viewed articles (top 10)
 *       - View statistics (total, average, max)
 *       - Publishing trends (monthly for last 6 months)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: News statistics retrieved successfully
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
 *                   example: "News statistics retrieved successfully"
 *                 data:
 *                   type: object
 *                   properties:
 *                     by_status:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           status:
 *                             type: string
 *                             example: "published"
 *                           count:
 *                             type: integer
 *                             example: 38
 *                     by_category:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           category:
 *                             type: string
 *                             example: "announcement"
 *                           count:
 *                             type: integer
 *                             example: 15
 *                     most_viewed:
 *                       type: array
 *                       description: Top 10 most viewed articles
 *                       items:
 *                         type: object
 *                         properties:
 *                           id:
 *                             type: integer
 *                             example: 5
 *                           title:
 *                             type: string
 *                             example: "Thông báo tuyển sinh 2024"
 *                           views:
 *                             type: integer
 *                             example: 1250
 *                           category:
 *                             type: string
 *                             example: "admission"
 *                     view_statistics:
 *                       type: object
 *                       properties:
 *                         total_views:
 *                           type: integer
 *                           example: 15000
 *                         average_views:
 *                           type: number
 *                           format: float
 *                           example: 394.7
 *                         max_views:
 *                           type: integer
 *                           example: 1250
 *                     published_per_month:
 *                       type: array
 *                       description: Last 6 months publishing trend
 *                       items:
 *                         type: object
 *                         properties:
 *                           month:
 *                             type: string
 *                             example: "2024-11"
 *                           count:
 *                             type: integer
 *                             example: 8
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       403:
 *         description: Forbidden - Admin only
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.get('/stats/news', adminController.getNewsStats);

/**
 * @swagger
 * /api/admin/stats/chat:
 *   get:
 *     summary: Get detailed chat usage statistics
 *     description: |
 *       Retrieve comprehensive chatbot usage statistics including:
 *       - Overview (total sessions, messages, average messages per session)
 *       - Session counts (today, this week, this month)
 *       - Daily session trend (last 7 days)
 *       - Most active users (top 10)
 *       
 *       **Note:** Chat models may not be fully implemented yet.
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Chat statistics retrieved successfully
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
 *                   example: "Chat statistics retrieved successfully"
 *                 data:
 *                   type: object
 *                   properties:
 *                     overview:
 *                       type: object
 *                       properties:
 *                         total_sessions:
 *                           type: integer
 *                           example: 245
 *                         total_messages:
 *                           type: integer
 *                           example: 1520
 *                         average_messages_per_session:
 *                           type: number
 *                           format: float
 *                           example: 6.2
 *                     sessions_today:
 *                       type: integer
 *                       example: 12
 *                     sessions_this_week:
 *                       type: integer
 *                       example: 58
 *                     sessions_this_month:
 *                       type: integer
 *                       example: 185
 *                     sessions_per_day:
 *                       type: array
 *                       description: Last 7 days session trend
 *                       items:
 *                         type: object
 *                         properties:
 *                           date:
 *                             type: string
 *                             format: date
 *                             example: "2024-11-07"
 *                           count:
 *                             type: integer
 *                             example: 12
 *                     most_active_users:
 *                       type: array
 *                       description: Top 10 users by message count
 *                       items:
 *                         type: object
 *                         properties:
 *                           user_id:
 *                             type: integer
 *                             example: 5
 *                           full_name:
 *                             type: string
 *                             example: "Nguyen Van A"
 *                           message_count:
 *                             type: integer
 *                             example: 85
 *                           session_count:
 *                             type: integer
 *                             example: 15
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       403:
 *         description: Forbidden - Admin only
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.get('/stats/chat', adminController.getChatStats);

// Mount sub-routes for Admin CRUD operations
router.use('/courses', require('./admin/courses.routes'));
router.use('/programs', require('./admin/programs.routes'));
router.use('/news', require('./admin/news.routes'));
router.use('/faqs', require('./admin/faqs.routes'));

module.exports = router;
