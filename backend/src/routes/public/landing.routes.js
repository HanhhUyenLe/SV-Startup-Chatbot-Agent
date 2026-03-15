/**
 * Landing Routes
 * Routes cho trang chủ (Landing Page)
 */

const express = require('express');

const router = express.Router();
const landingController = require('../../controllers/public/landing.controller');
const { cacheMiddleware } = require('../../middlewares/cache.middleware');
const { validateTestimonialsQuery } = require('../../validators/public.validator');

/**
 * @route   GET /api/public/landing/stats
 * @desc    Lấy thống kê trang chủ
 * @access  Public
 * @cache   30 phút
 */
router.get(
  '/stats',
  cacheMiddleware(1800), // 30 minutes
  landingController.getLandingStats
);

/**
 * @route   GET /api/public/landing/about
 * @desc    Lấy thông tin giới thiệu
 * @access  Public
 * @cache   30 phút
 */
router.get(
  '/about',
  cacheMiddleware(1800),
  landingController.getAboutInfo
);

/**
 * @route   GET /api/public/landing/contact-info
 * @desc    Lấy thông tin liên hệ
 * @access  Public
 * @cache   1 giờ
 */
router.get(
  '/contact-info',
  cacheMiddleware(3600), // 1 hour
  landingController.getContactInfo
);

/**
 * @route   GET /api/public/landing/testimonials
 * @desc    Lấy testimonials
 * @access  Public
 * @cache   20 phút
 * @query   limit - Số lượng (max 20)
 */
router.get(
  '/testimonials',
  validateTestimonialsQuery,
  cacheMiddleware(1200), // 20 minutes
  landingController.getTestimonials
);

/**
 * @route   GET /api/public/landing/featured-partners
 * @desc    Lấy đối tác nổi bật
 * @access  Public
 * @cache   30 phút
 * @query   limit - Số lượng (max 20)
 */
router.get(
  '/featured-partners',
  cacheMiddleware(1800),
  landingController.getFeaturedPartners
);

module.exports = router;
