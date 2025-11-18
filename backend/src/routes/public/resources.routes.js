/**
 * Resources Routes
 * Routes cho trang Tài nguyên học tập
 */

const express = require('express');

const router = express.Router();
const resourcesController = require('../../controllers/public/resources.controller');
const { cacheMiddleware } = require('../../middlewares/cache.middleware');
const { 
  validateResourceQuery,
  validateResourceId,
  validateMajorId 
} = require('../../validators/public.validator');

/**
 * @route   GET /api/public/resources
 * @desc    Lấy danh sách tài nguyên
 * @access  Public
 * @cache   15 phút
 * @query   type - Loại (document, video, link, tool)
 * @query   category - Danh mục
 * @query   major_id - Mã ngành
 * @query   search - Từ khóa
 * @query   page - Trang hiện tại
 * @query   limit - Số lượng mỗi trang
 */
router.get(
  '/',
  validateResourceQuery,
  cacheMiddleware(900), // 15 minutes
  resourcesController.getResources
);

/**
 * @route   GET /api/public/resources/popular
 * @desc    Lấy tài nguyên phổ biến
 * @access  Public
 * @cache   20 phút
 * @query   limit - Số lượng (max 20)
 * @query   type - Loại tài nguyên
 */
router.get(
  '/popular',
  cacheMiddleware(1200), // 20 minutes
  resourcesController.getPopularResources
);

/**
 * @route   GET /api/public/resources/categories
 * @desc    Lấy danh mục tài nguyên
 * @access  Public
 * @cache   1 giờ
 */
router.get(
  '/categories',
  cacheMiddleware(3600), // 1 hour
  resourcesController.getResourceCategories
);

/**
 * @route   GET /api/public/resources/types
 * @desc    Lấy loại tài nguyên
 * @access  Public
 * @cache   1 giờ
 */
router.get(
  '/types',
  cacheMiddleware(3600),
  resourcesController.getResourceTypes
);

/**
 * @route   GET /api/public/resources/by-major/:majorId
 * @desc    Tài nguyên theo ngành
 * @access  Public
 * @cache   20 phút
 * @param   majorId - Mã ngành
 * @query   limit - Số lượng
 */
router.get(
  '/by-major/:majorId',
  validateMajorId,
  cacheMiddleware(1200),
  resourcesController.getResourcesByMajor
);

/**
 * @route   GET /api/public/resources/:id
 * @desc    Lấy chi tiết tài nguyên
 * @access  Public
 * @cache   10 phút
 * @param   id - ID của tài nguyên
 */
router.get(
  '/:id',
  validateResourceId,
  cacheMiddleware(600), // 10 minutes
  resourcesController.getResourceById
);

module.exports = router;
