/**
 * Admission Routes
 * Routes cho tuyển sinh
 */

const express = require('express');

const router = express.Router();
const admissionController = require('../../controllers/public/admission.controller');
const { cacheMiddleware } = require('../../middlewares/cache.middleware');
const { 
  validateAdmissionQuery,
  validateMajorId 
} = require('../../validators/public.validator');

/**
 * @route   GET /api/public/admission/methods
 * @desc    Lấy phương thức tuyển sinh
 * @access  Public
 * @cache   1 giờ
 */
router.get(
  '/methods',
  cacheMiddleware(3600), // 1 hour
  admissionController.getAdmissionMethods
);

/**
 * @route   GET /api/public/admission/timeline
 * @desc    Lấy lịch tuyển sinh
 * @access  Public
 * @cache   1 giờ
 * @query   year - Năm tuyển sinh (mặc định: năm hiện tại)
 */
router.get(
  '/timeline',
  validateAdmissionQuery,
  cacheMiddleware(3600),
  admissionController.getAdmissionTimeline
);

/**
 * @route   GET /api/public/admission/scores
 * @desc    Lấy điểm chuẩn
 * @access  Public
 * @cache   1 giờ
 * @query   year - Năm tuyển sinh
 * @query   major_id - Mã ngành
 * @query   combination_code - Tổ hợp môn
 */
router.get(
  '/scores',
  validateAdmissionQuery,
  cacheMiddleware(3600),
  admissionController.getAdmissionScores
);

/**
 * @route   GET /api/public/admission/scores/by-major/:majorId
 * @desc    Điểm chuẩn theo ngành
 * @access  Public
 * @cache   1 giờ
 * @param   majorId - Mã ngành
 * @query   years - Số năm gần nhất (mặc định: 3)
 */
router.get(
  '/scores/by-major/:majorId',
  validateMajorId,
  cacheMiddleware(3600),
  admissionController.getAdmissionScoresByMajor
);

/**
 * @route   GET /api/public/admission/scores/comparison
 * @desc    So sánh điểm chuẩn nhiều năm
 * @access  Public
 * @cache   1 giờ
 * @query   years - Danh sách năm (VD: 2022,2023,2024)
 * @query   combination_code - Tổ hợp môn
 */
router.get(
  '/scores/comparison',
  validateAdmissionQuery,
  cacheMiddleware(3600),
  admissionController.compareAdmissionScores
);

module.exports = router;
