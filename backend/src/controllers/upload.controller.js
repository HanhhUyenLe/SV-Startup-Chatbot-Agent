const logger = require('../config/logger');
const { deleteFile, getFileUrl } = require('../config/upload');
const { Student, News } = require('../models');

/**
 * Upload student photo
 * POST /api/upload/student-photo/:id
 */
const uploadStudentPhoto = async (req, res, next) => {
  try {
    const { id } = req.params;
    
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'NO_FILE',
          message: 'No file uploaded'
        }
      });
    }
    
    // Find student
    const student = await Student.findByPk(id);
    
    if (!student) {
      // Delete uploaded file if student not found
      deleteFile(req.file.path);
      
      return res.status(404).json({
        success: false,
        error: {
          code: 'STUDENT_NOT_FOUND',
          message: 'Student not found'
        }
      });
    }
    
    // Delete old photo if exists
    if (student.photo_url) {
      deleteFile(student.photo_url);
    }
    
    // Update student with new photo
    const photoPath = `uploads/students/${req.file.filename}`;
    await student.update({ photo_url: photoPath });
    
    const photoUrl = getFileUrl(req, photoPath);
    
    logger.info(`Student photo uploaded: ${student.student_code} by ${req.user.email}`);
    
    res.json({
      success: true,
      data: {
        photo_url: photoUrl,
        filename: req.file.filename,
        size: req.file.size
      },
      message: 'Student photo uploaded successfully'
    });
  } catch (error) {
    // Clean up uploaded file on error
    if (req.file) {
      deleteFile(req.file.path);
    }
    logger.error('Upload student photo error:', error);
    next(error);
  }
};

/**
 * Delete student photo
 * DELETE /api/upload/student-photo/:id
 */
const deleteStudentPhoto = async (req, res, next) => {
  try {
    const { id } = req.params;
    
    const student = await Student.findByPk(id);
    
    if (!student) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'STUDENT_NOT_FOUND',
          message: 'Student not found'
        }
      });
    }
    
    if (!student.photo_url) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'NO_PHOTO',
          message: 'Student has no photo'
        }
      });
    }
    
    // Delete file
    deleteFile(student.photo_url);
    
    // Update student
    await student.update({ photo_url: null });
    
    logger.info(`Student photo deleted: ${student.student_code} by ${req.user.email}`);
    
    res.json({
      success: true,
      message: 'Student photo deleted successfully'
    });
  } catch (error) {
    logger.error('Delete student photo error:', error);
    next(error);
  }
};

/**
 * Upload news image
 * POST /api/upload/news-image/:id
 */
const uploadNewsImage = async (req, res, next) => {
  try {
    const { id } = req.params;
    
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'NO_FILE',
          message: 'No file uploaded'
        }
      });
    }
    
    // Find news
    const news = await News.findByPk(id);
    
    if (!news) {
      // Delete uploaded file if news not found
      deleteFile(req.file.path);
      
      return res.status(404).json({
        success: false,
        error: {
          code: 'NEWS_NOT_FOUND',
          message: 'News article not found'
        }
      });
    }
    
    // Delete old image if exists
    if (news.image_url) {
      deleteFile(news.image_url);
    }
    
    // Update news with new image
    const imagePath = `uploads/news/${req.file.filename}`;
    await news.update({ image_url: imagePath });
    
    const imageUrl = getFileUrl(req, imagePath);
    
    logger.info(`News image uploaded: ${news.slug} by ${req.user.email}`);
    
    res.json({
      success: true,
      data: {
        image_url: imageUrl,
        filename: req.file.filename,
        size: req.file.size
      },
      message: 'News image uploaded successfully'
    });
  } catch (error) {
    // Clean up uploaded file on error
    if (req.file) {
      deleteFile(req.file.path);
    }
    logger.error('Upload news image error:', error);
    next(error);
  }
};

/**
 * Delete news image
 * DELETE /api/upload/news-image/:id
 */
const deleteNewsImage = async (req, res, next) => {
  try {
    const { id } = req.params;
    
    const news = await News.findByPk(id);
    
    if (!news) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'NEWS_NOT_FOUND',
          message: 'News article not found'
        }
      });
    }
    
    if (!news.image_url) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'NO_IMAGE',
          message: 'News article has no image'
        }
      });
    }
    
    // Delete file
    deleteFile(news.image_url);
    
    // Update news
    await news.update({ image_url: null });
    
    logger.info(`News image deleted: ${news.slug} by ${req.user.email}`);
    
    res.json({
      success: true,
      message: 'News image deleted successfully'
    });
  } catch (error) {
    logger.error('Delete news image error:', error);
    next(error);
  }
};

/**
 * Upload general file
 * POST /api/upload/file
 */
const uploadFile = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'NO_FILE',
          message: 'No file uploaded'
        }
      });
    }
    
    const filePath = `uploads/${req.file.filename}`;
    const fileUrl = getFileUrl(req, filePath);
    
    logger.info(`File uploaded: ${req.file.filename} by ${req.user?.email || 'guest'}`);
    
    res.json({
      success: true,
      data: {
        file_url: fileUrl,
        filename: req.file.filename,
        original_name: req.file.originalname,
        mimetype: req.file.mimetype,
        size: req.file.size
      },
      message: 'File uploaded successfully'
    });
  } catch (error) {
    // Clean up uploaded file on error
    if (req.file) {
      deleteFile(req.file.path);
    }
    logger.error('Upload file error:', error);
    next(error);
  }
};

module.exports = {
  uploadStudentPhoto,
  deleteStudentPhoto,
  uploadNewsImage,
  deleteNewsImage,
  uploadFile
};
