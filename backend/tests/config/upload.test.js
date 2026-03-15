/**
 * Tests for Upload Configuration
 * Tests multer upload middleware configuration
 */

const path = require('path');
const fs = require('fs');

describe('Upload Configuration', () => {
  let upload;

  beforeAll(() => {
    // Import upload configuration
    upload = require('../../src/config/upload');
  });

  describe('Upload Middleware Exports', () => {
    test('should export uploadStudentPhoto middleware', () => {
      expect(upload.uploadStudentPhoto).toBeDefined();
      expect(typeof upload.uploadStudentPhoto).toBe('function');
    });

    test('should export uploadNewsImage middleware', () => {
      expect(upload.uploadNewsImage).toBeDefined();
      expect(typeof upload.uploadNewsImage).toBe('function');
    });

    test('should export uploadDocument middleware', () => {
      expect(upload.uploadDocument).toBeDefined();
      expect(typeof upload.uploadDocument).toBe('function');
    });

    test('should export uploadSingleImage middleware', () => {
      expect(upload.uploadSingleImage).toBeDefined();
      expect(typeof upload.uploadSingleImage).toBe('function');
    });

    test('should export uploadMultipleImages middleware', () => {
      expect(upload.uploadMultipleImages).toBeDefined();
      expect(typeof upload.uploadMultipleImages).toBe('function');
    });
  });

  describe('Upload Directories', () => {
    test('should create uploads root directory', () => {
      const uploadsDir = path.join(__dirname, '../../uploads');
      expect(fs.existsSync(uploadsDir)).toBe(true);
    });

    test('should create students upload directory', () => {
      const studentsDir = path.join(__dirname, '../../uploads/students');
      expect(fs.existsSync(studentsDir)).toBe(true);
    });

    test('should create news upload directory', () => {
      const newsDir = path.join(__dirname, '../../uploads/news');
      expect(fs.existsSync(newsDir)).toBe(true);
    });

    test('should create documents upload directory', () => {
      const documentsDir = path.join(__dirname, '../../uploads/documents');
      expect(fs.existsSync(documentsDir)).toBe(true);
    });
  });

  describe('File Validation', () => {
    test('should have upload functions defined', () => {
      expect(upload.uploadStudentPhoto).toBeDefined();
      expect(upload.uploadDocument).toBeDefined();
    });
  });

  describe('File Size Limits', () => {
    test('should have uploadStudentPhoto function', () => {
      expect(upload.uploadStudentPhoto).toBeDefined();
    });

    test('should have uploadDocument function', () => {
      expect(upload.uploadDocument).toBeDefined();
    });
  });

  describe('Helper Functions', () => {
    test('should export getFileUrl helper', () => {
      expect(upload.getFileUrl).toBeDefined();
      expect(typeof upload.getFileUrl).toBe('function');
    });

    test('should export deleteFile helper', () => {
      expect(upload.deleteFile).toBeDefined();
      expect(typeof upload.deleteFile).toBe('function');
    });

    test('should export handleUploadError helper', () => {
      expect(upload.handleUploadError).toBeDefined();
      expect(typeof upload.handleUploadError).toBe('function');
    });
  });

  describe('File Name Sanitization', () => {
    test('should have upload configuration', () => {
      expect(upload).toBeDefined();
      expect(upload.uploadStudentPhoto).toBeDefined();
    });

    test('should have helper functions', () => {
      expect(upload.getFileUrl).toBeDefined();
      expect(upload.deleteFile).toBeDefined();
    });

    test('should have error handler', () => {
      expect(upload.handleUploadError).toBeDefined();
    });

    test('should have multiple upload functions', () => {
      expect(upload.uploadSingleImage).toBeDefined();
      expect(upload.uploadMultipleImages).toBeDefined();
    });
  });

  describe('Helper Functions', () => {
    describe('deleteFile', () => {
      test('should return false for non-existent file', () => {
        const result = upload.deleteFile('nonexistent/file.jpg');
        expect(result).toBe(false);
      });

      test('should handle error gracefully', () => {
        // Try to delete a path that will cause an error
        const result = upload.deleteFile('/invalid/path/\0/file.jpg');
        expect(result).toBe(false);
      });

      test('should return true when file exists and is deleted', () => {
        // Create a temporary test file
        const testFilePath = 'uploads/test-delete-file.txt';
        const fullPath = path.join(__dirname, '../../', testFilePath);
        
        // Ensure directory exists
        const dir = path.dirname(fullPath);
        if (!fs.existsSync(dir)) {
          fs.mkdirSync(dir, { recursive: true });
        }
        
        // Create test file
        fs.writeFileSync(fullPath, 'test content');
        expect(fs.existsSync(fullPath)).toBe(true);
        
        // Delete it
        const result = upload.deleteFile(testFilePath);
        
        expect(result).toBe(true);
        expect(fs.existsSync(fullPath)).toBe(false);
      });
    });

    describe('getFileUrl', () => {
      test('should construct URL from request and path', () => {
        const mockReq = {
          protocol: 'http',
          get: (header) => 'localhost:3000'
        };
        
        const url = upload.getFileUrl(mockReq, 'uploads/test.jpg');
        expect(url).toBe('http://localhost:3000/uploads/test.jpg');
      });

      test('should handle path without leading slash', () => {
        const mockReq = {
          protocol: 'https',
          get: (header) => 'example.com'
        };
        
        const url = upload.getFileUrl(mockReq, 'uploads/file.pdf');
        expect(url).toBe('https://example.com/uploads/file.pdf');
      });

      test('should handle path with leading slash', () => {
        const mockReq = {
          protocol: 'http',
          get: (header) => 'localhost:3000'
        };
        
        const url = upload.getFileUrl(mockReq, '/uploads/photo.png');
        expect(url).toBe('http://localhost:3000/uploads/photo.png');
      });

      test('should return null for empty path', () => {
        const mockReq = {
          protocol: 'http',
          get: (header) => 'localhost:3000'
        };
        
        const url = upload.getFileUrl(mockReq, null);
        expect(url).toBeNull();
      });

      test('should return full URL as-is if already full URL', () => {
        const mockReq = {
          protocol: 'http',
          get: (header) => 'localhost:3000'
        };
        
        const fullUrl = 'https://cdn.example.com/image.jpg';
        const url = upload.getFileUrl(mockReq, fullUrl);
        expect(url).toBe(fullUrl);
      });

      test('should handle http:// URLs', () => {
        const mockReq = {
          protocol: 'https',
          get: (header) => 'example.com'
        };
        
        const httpUrl = 'http://other-site.com/file.pdf';
        const url = upload.getFileUrl(mockReq, httpUrl);
        expect(url).toBe(httpUrl);
      });
    });

    describe('handleUploadError', () => {
      let mockReq, mockRes, mockNext;

      beforeEach(() => {
        mockReq = {};
        mockRes = {
          status: jest.fn().mockReturnThis(),
          json: jest.fn().mockReturnThis()
        };
        mockNext = jest.fn();
      });

      test('should handle LIMIT_FILE_SIZE error', () => {
        const multer = require('multer');
        const error = new multer.MulterError('LIMIT_FILE_SIZE');
        
        upload.handleUploadError(error, mockReq, mockRes, mockNext);
        
        expect(mockRes.status).toHaveBeenCalledWith(400);
        expect(mockRes.json).toHaveBeenCalledWith({
          success: false,
          error: {
            code: 'FILE_TOO_LARGE',
            message: 'File size exceeds the allowed limit'
          }
        });
        expect(mockNext).not.toHaveBeenCalled();
      });

      test('should handle LIMIT_FILE_COUNT error', () => {
        const multer = require('multer');
        const error = new multer.MulterError('LIMIT_FILE_COUNT');
        
        upload.handleUploadError(error, mockReq, mockRes, mockNext);
        
        expect(mockRes.status).toHaveBeenCalledWith(400);
        expect(mockRes.json).toHaveBeenCalledWith({
          success: false,
          error: {
            code: 'TOO_MANY_FILES',
            message: 'Too many files uploaded'
          }
        });
      });

      test('should handle LIMIT_UNEXPECTED_FILE error', () => {
        const multer = require('multer');
        const error = new multer.MulterError('LIMIT_UNEXPECTED_FILE');
        
        upload.handleUploadError(error, mockReq, mockRes, mockNext);
        
        expect(mockRes.status).toHaveBeenCalledWith(400);
        expect(mockRes.json).toHaveBeenCalledWith({
          success: false,
          error: {
            code: 'UNEXPECTED_FIELD',
            message: 'Unexpected file field'
          }
        });
      });

      test('should handle custom file filter errors', () => {
        const error = new Error('Invalid file type');
        
        upload.handleUploadError(error, mockReq, mockRes, mockNext);
        
        expect(mockRes.status).toHaveBeenCalledWith(400);
        expect(mockRes.json).toHaveBeenCalledWith({
          success: false,
          error: {
            code: 'INVALID_FILE',
            message: 'Invalid file type'
          }
        });
      });

      test('should call next() when no error', () => {
        upload.handleUploadError(null, mockReq, mockRes, mockNext);
        
        expect(mockNext).toHaveBeenCalled();
        expect(mockRes.status).not.toHaveBeenCalled();
        expect(mockRes.json).not.toHaveBeenCalled();
      });

      test('should call next() when undefined error', () => {
        upload.handleUploadError(undefined, mockReq, mockRes, mockNext);
        
        expect(mockNext).toHaveBeenCalled();
      });
    });
  });
});

