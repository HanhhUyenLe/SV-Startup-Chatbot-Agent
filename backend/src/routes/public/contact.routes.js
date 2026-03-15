/**
 * Contact Routes
 * Routes cho trang Liên hệ
 */

const express = require('express');

const router = express.Router();
const contactController = require('../../controllers/public/contact.controller');
const { cacheMiddleware } = require('../../middlewares/cache.middleware');
const { validateContact } = require('../../validators/public.validator');

/**
 * @route   POST /api/public/contact/submit
 * @desc    Gửi form liên hệ
 * @access  Public
 * @body    name, email, phone, subject, message
 */
router.post(
  '/submit',
  validateContact,
  contactController.submitContactForm
);

/**
 * @route   GET /api/public/contact/info
 * @desc    Lấy thông tin liên hệ
 * @access  Public
 * @cache   1 giờ
 */
router.get(
  '/info',
  cacheMiddleware(3600), // 1 hour
  contactController.getContactInfo
);

/**
 * @route   GET /api/public/contact/status/:submissionId
 * @desc    Kiểm tra trạng thái form
 * @access  Public
 * @cache   5 phút
 * @param   submissionId - ID của form đã submit
 */
router.get(
  '/status/:submissionId',
  cacheMiddleware(300), // 5 minutes
  contactController.checkSubmissionStatus
);

/**
 * @route   GET /api/public/contact/faqs
 * @desc    Lấy câu hỏi thường gặp
 * @access  Public
 * @cache   1 giờ
 */
router.get(
  '/faqs',
  cacheMiddleware(3600),
  contactController.getFAQs
);

module.exports = router;
