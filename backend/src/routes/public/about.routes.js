/**
 * About Routes
 * Routes cho trang Giới thiệu
 */

const express = require('express');

const router = express.Router();
const aboutController = require('../../controllers/public/about.controller');
const { cacheMiddleware } = require('../../middlewares/cache.middleware');

/**
 * @route   GET /api/public/about
 * @desc    Lấy tất cả thông tin About
 * @access  Public
 * @cache   30 phút
 */
router.get(
  '/',
  cacheMiddleware(1800), // 30 minutes
  aboutController.getAboutPage
);

/**
 * @route   GET /api/public/about/leaders
 * @desc    Lấy danh sách lãnh đạo
 * @access  Public
 * @cache   1 giờ
 */
router.get(
  '/leaders',
  cacheMiddleware(3600), // 1 hour
  aboutController.getLeaders
);

/**
 * @route   GET /api/public/about/facilities
 * @desc    Lấy cơ sở vật chất
 * @access  Public
 * @cache   1 giờ
 */
router.get(
  '/facilities',
  cacheMiddleware(3600),
  aboutController.getFacilities
);

/**
 * @route   GET /api/public/about/partners
 * @desc    Lấy đối tác
 * @access  Public
 * @cache   30 phút
 * @query   type - Loại đối tác (technology, finance, startup, etc.)
 * @query   limit - Giới hạn số lượng
 */
router.get(
  '/partners',
  cacheMiddleware(1800),
  aboutController.getPartners
);

/**
 * @route   GET /api/public/about/partners/types
 * @desc    Lấy các loại đối tác
 * @access  Public
 * @cache   1 giờ
 */
router.get(
  '/partners/types',
  cacheMiddleware(3600),
  aboutController.getPartnerTypes
);

/**
 * @route   GET /api/public/about/history
 * @desc    Lấy lịch sử phát triển
 * @access  Public
 * @cache   1 giờ
 */
router.get(
  '/history',
  cacheMiddleware(3600),
  aboutController.getHistory
);

module.exports = router;
