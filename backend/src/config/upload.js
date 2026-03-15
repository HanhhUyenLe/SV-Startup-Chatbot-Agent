const multer = require('multer');
const path = require('path');
const fs = require('fs');
const logger = require('./logger');

/**
 * Upload Configuration for Multer
 * Handles file uploads for students photos, news images, and documents
 */

// Create upload directories if they don't exist
const uploadDirs = [
  path.join(__dirname, '../../uploads'),
  path.join(__dirname, '../../uploads/students'),
  path.join(__dirname, '../../uploads/news'),
  path.join(__dirname, '../../uploads/documents')
];

uploadDirs.forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
    logger.info(`Created upload directory: ${dir}`);
  }
});

/**
 * Configure storage for different file types
 */
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    let uploadPath = 'uploads/';
    
    // Determine upload path based on field name or route
    if (file.fieldname === 'student_photo' || req.baseUrl.includes('/students')) {
      uploadPath = 'uploads/students/';
    } else if (file.fieldname === 'news_image' || req.baseUrl.includes('/news')) {
      uploadPath = 'uploads/news/';
    } else if (file.fieldname === 'document') {
      uploadPath = 'uploads/documents/';
    }
    
    cb(null, path.join(__dirname, '../../', uploadPath));
  },
  filename: (req, file, cb) => {
    // Generate unique filename: timestamp-random-originalname
    const uniqueSuffix = `${Date.now()  }-${  Math.round(Math.random() * 1E9)}`;
    const ext = path.extname(file.originalname);
    const nameWithoutExt = path.basename(file.originalname, ext);
    
    // Sanitize filename (remove special characters)
    const sanitizedName = nameWithoutExt
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '') // Remove diacritics
      .replace(/đ/g, 'd')
      .replace(/[^a-z0-9]/g, '-')
      .replace(/-+/g, '-')
      .substring(0, 50); // Limit length
    
    cb(null, `${sanitizedName}-${uniqueSuffix}${ext}`);
  }
});

/**
 * File filter to validate file types
 */
const fileFilter = (req, file, cb) => {
  // Allowed file types
  const allowedImageTypes = /jpeg|jpg|png|gif|webp/;
  const allowedDocTypes = /pdf|doc|docx|xls|xlsx|txt/;
  
  const ext = path.extname(file.originalname).toLowerCase().substring(1);
  const {mimetype} = file;
  
  // Check based on field name
  if (file.fieldname === 'student_photo' || file.fieldname === 'news_image') {
    // Images only
    const isValidImage = allowedImageTypes.test(ext) && mimetype.startsWith('image/');
    
    if (isValidImage) {
      cb(null, true);
    } else {
      cb(new Error('Only image files (JPEG, JPG, PNG, GIF, WEBP) are allowed for photos'), false);
    }
  } else if (file.fieldname === 'document') {
    // Documents only
    const isValidDoc = allowedDocTypes.test(ext);
    
    if (isValidDoc) {
      cb(null, true);
    } else {
      cb(new Error('Only document files (PDF, DOC, DOCX, XLS, XLSX, TXT) are allowed'), false);
    }
  } else {
    // Default: allow both images and documents
    const isValid = allowedImageTypes.test(ext) || allowedDocTypes.test(ext);
    
    if (isValid) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type'), false);
    }
  }
};

/**
 * Multer upload instances for different use cases
 */

// Single image upload (for student photo, news image)
const uploadSingleImage = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit for images
  }
}).single('image');

// Student photo upload
const uploadStudentPhoto = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB
  }
}).single('student_photo');

// News image upload
const uploadNewsImage = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB
  }
}).single('news_image');

// Document upload
const uploadDocument = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB for documents
  }
}).single('document');

// Multiple images upload (up to 5)
const uploadMultipleImages = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 5
  }
}).array('images', 5);

/**
 * Helper function to delete a file
 */
const deleteFile = (filePath) => {
  try {
    const fullPath = path.join(__dirname, '../../', filePath);
    if (fs.existsSync(fullPath)) {
      fs.unlinkSync(fullPath);
      logger.info(`Deleted file: ${filePath}`);
      return true;
    }
    return false;
  } catch (error) {
    logger.error(`Error deleting file ${filePath}:`, error);
    return false;
  }
};

/**
 * Helper function to get file URL
 */
const getFileUrl = (req, filePath) => {
  if (!filePath) return null;
  
  // If already a full URL, return as is
  if (filePath.startsWith('http://') || filePath.startsWith('https://')) {
    return filePath;
  }
  
  // Construct URL from request
  const {protocol} = req;
  const host = req.get('host');
  
  // Ensure path starts with /
  const cleanPath = filePath.startsWith('/') ? filePath : `/${filePath}`;
  
  return `${protocol}://${host}${cleanPath}`;
};

/**
 * Middleware to handle multer errors
 */
const handleUploadError = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    // Multer-specific errors
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        error: {
          code: 'FILE_TOO_LARGE',
          message: 'File size exceeds the allowed limit'
        }
      });
    } else if (err.code === 'LIMIT_FILE_COUNT') {
      return res.status(400).json({
        success: false,
        error: {
          code: 'TOO_MANY_FILES',
          message: 'Too many files uploaded'
        }
      });
    } else if (err.code === 'LIMIT_UNEXPECTED_FILE') {
      return res.status(400).json({
        success: false,
        error: {
          code: 'UNEXPECTED_FIELD',
          message: 'Unexpected file field'
        }
      });
    }
  } else if (err) {
    // Custom errors from fileFilter
    return res.status(400).json({
      success: false,
      error: {
        code: 'INVALID_FILE',
        message: err.message
      }
    });
  }
  
  next();
};

module.exports = {
  uploadSingleImage,
  uploadStudentPhoto,
  uploadNewsImage,
  uploadDocument,
  uploadMultipleImages,
  deleteFile,
  getFileUrl,
  handleUploadError
};
