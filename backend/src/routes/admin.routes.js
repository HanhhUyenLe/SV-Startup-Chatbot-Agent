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
 * @route   GET /api/admin/dashboard
 * @desc    Get overall dashboard statistics (legacy - for old admin panel)
 * @access  Private (Admin only)
 * @returns {Object} overview - Tổng quan hệ thống (students, news, chat sessions)
 * @returns {Object} recent_activities - Hoạt động gần đây (students, news mới nhất)
 */
router.get('/dashboard', adminController.getDashboard);

/**
 * @route   GET /api/admin/dashboard/stats
 * @desc    Get comprehensive dashboard statistics for frontend dashboard component
 * @access  Private (Admin only)
 * @returns {Object} data - Complete statistics including:
 *   - total_students, active_students, inactive_students, graduated_students, suspended_students
 *   - total_majors, average_gpa
 *   - students_by_major (array) - For bar chart
 *   - students_by_status (object) - For doughnut chart
 *   - students_by_year (array) - For line chart
 *   - gpa_distribution (object) - For bar chart
 */
router.get('/dashboard/stats', adminController.getDashboardStats);

/**
 * @route   GET /api/admin/stats/students
 * @desc    Get detailed student statistics
 * @access  Private (Admin only)
 * @returns {Array} by_status - Thống kê sinh viên theo trạng thái
 * @returns {Array} by_year - Thống kê sinh viên theo năm nhập học
 * @returns {Array} by_major - Thống kê sinh viên theo ngành
 * @returns {Object} gpa_statistics - Thống kê điểm GPA (avg, min, max)
 * @returns {Array} by_gender - Thống kê sinh viên theo giới tính
 */
router.get('/stats/students', adminController.getStudentStats);

/**
 * @route   GET /api/admin/stats/news
 * @desc    Get detailed news statistics
 * @access  Private (Admin only)
 * @returns {Array} by_status - Thống kê tin tức theo trạng thái
 * @returns {Array} by_category - Thống kê tin tức theo danh mục
 * @returns {Array} most_viewed - Top tin tức xem nhiều nhất
 * @returns {Object} view_statistics - Thống kê lượt xem (total, avg, max)
 * @returns {Array} published_per_month - Số tin đăng theo tháng (6 tháng gần nhất)
 */
router.get('/stats/news', adminController.getNewsStats);

/**
 * @route   GET /api/admin/stats/chat
 * @desc    Get detailed chat usage statistics
 * @access  Private (Admin only)
 * @returns {Object} overview - Tổng quan chat (sessions, messages, avg)
 * @returns {Number} sessions_today - Số session hôm nay
 * @returns {Number} sessions_this_week - Số session tuần này
 * @returns {Number} sessions_this_month - Số session tháng này
 * @returns {Array} sessions_per_day - Số session theo ngày (7 ngày gần nhất)
 * @returns {Array} most_active_users - Top users chat nhiều nhất
 */
router.get('/stats/chat', adminController.getChatStats);

module.exports = router;
