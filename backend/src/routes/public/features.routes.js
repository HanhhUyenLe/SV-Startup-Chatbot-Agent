/**
 * Features Routes
 * Routes cho trang Tính năng nền tảng
 */

const express = require('express');

const router = express.Router();
const featuresController = require('../../controllers/public/features.controller');
const { cacheMiddleware } = require('../../middlewares/cache.middleware');

/**
 * @route   GET /api/public/features
 * @desc    Lấy tất cả tính năng
 * @access  Public
 * @cache   30 phút
 * @query   status - Trạng thái (active, coming_soon, inactive)
 */
router.get(
  '/',
  cacheMiddleware(1800), // 30 minutes
  featuresController.getFeatures
);

/**
 * @route   GET /api/public/features/active
 * @desc    Lấy tính năng đang hoạt động
 * @access  Public
 * @cache   30 phút
 */
router.get(
  '/active',
  cacheMiddleware(1800),
  featuresController.getActiveFeatures
);

/**
 * @route   GET /api/public/features/coming-soon
 * @desc    Lấy tính năng sắp ra mắt
 * @access  Public
 * @cache   30 phút
 */
router.get(
  '/coming-soon',
  cacheMiddleware(1800),
  featuresController.getComingSoonFeatures
);

/**
 * @route   GET /api/public/features/stats
 * @desc    Thống kê tính năng
 * @access  Public
 * @cache   1 giờ
 */
router.get(
  '/stats',
  cacheMiddleware(3600), // 1 hour
  featuresController.getFeatureStats
);

/**
 * @route   GET /api/public/features/highlighted
 * @desc    Lấy tính năng nổi bật
 * @access  Public
 * @cache   30 phút
 * @query   limit - Số lượng (max 10)
 */
router.get(
  '/highlighted',
  cacheMiddleware(1800),
  featuresController.getHighlightedFeatures
);

/**
 * @route   GET /api/public/features/:id
 * @desc    Lấy chi tiết tính năng
 * @access  Public
 * @cache   30 phút
 * @param   id - ID của tính năng
 */
router.get(
  '/:id',
  cacheMiddleware(1800),
  featuresController.getFeatureById
);

module.exports = router;
