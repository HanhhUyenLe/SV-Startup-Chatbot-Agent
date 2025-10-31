const express = require('express');
const { param } = require('express-validator');

const router = express.Router();

const uploadController = require('../controllers/upload.controller');
const { authenticate, isAdmin } = require('../middlewares/auth.middleware');
const { handleValidationErrors } = require('../middlewares/validation.middleware');
const {
  uploadStudentPhoto,
  uploadNewsImage,
  uploadDocument,
  uploadSingleImage,
  handleUploadError
} = require('../config/upload');

/**
 * @route   POST /api/upload/student-photo/:id
 * @desc    Upload student photo
 * @access  Private (Admin only)
 */
router.post(
  '/student-photo/:id',
  authenticate,
  isAdmin,
  [
    param('id').isInt({ min: 1 }).withMessage('Invalid student ID'),
    handleValidationErrors
  ],
  (req, res, next) => {
    uploadStudentPhoto(req, res, (err) => {
      if (err) {
        return handleUploadError(err, req, res, next);
      }
      next();
    });
  },
  uploadController.uploadStudentPhoto
);

/**
 * @route   DELETE /api/upload/student-photo/:id
 * @desc    Delete student photo
 * @access  Private (Admin only)
 */
router.delete(
  '/student-photo/:id',
  authenticate,
  isAdmin,
  [
    param('id').isInt({ min: 1 }).withMessage('Invalid student ID'),
    handleValidationErrors
  ],
  uploadController.deleteStudentPhoto
);

/**
 * @route   POST /api/upload/news-image/:id
 * @desc    Upload news image
 * @access  Private (Admin only)
 */
router.post(
  '/news-image/:id',
  authenticate,
  isAdmin,
  [
    param('id').isInt({ min: 1 }).withMessage('Invalid news ID'),
    handleValidationErrors
  ],
  (req, res, next) => {
    uploadNewsImage(req, res, (err) => {
      if (err) {
        return handleUploadError(err, req, res, next);
      }
      next();
    });
  },
  uploadController.uploadNewsImage
);

/**
 * @route   DELETE /api/upload/news-image/:id
 * @desc    Delete news image
 * @access  Private (Admin only)
 */
router.delete(
  '/news-image/:id',
  authenticate,
  isAdmin,
  [
    param('id').isInt({ min: 1 }).withMessage('Invalid news ID'),
    handleValidationErrors
  ],
  uploadController.deleteNewsImage
);

/**
 * @route   POST /api/upload/image
 * @desc    Upload single image (general purpose)
 * @access  Private
 */
router.post(
  '/image',
  authenticate,
  (req, res, next) => {
    uploadSingleImage(req, res, (err) => {
      if (err) {
        return handleUploadError(err, req, res, next);
      }
      next();
    });
  },
  uploadController.uploadFile
);

/**
 * @route   POST /api/upload/document
 * @desc    Upload document
 * @access  Private
 */
router.post(
  '/document',
  authenticate,
  (req, res, next) => {
    uploadDocument(req, res, (err) => {
      if (err) {
        return handleUploadError(err, req, res, next);
      }
      next();
    });
  },
  uploadController.uploadFile
);

module.exports = router;
