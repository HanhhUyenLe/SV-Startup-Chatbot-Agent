// Mock models FIRST
jest.mock('../src/models', () => ({
  Student: {
    findByPk: jest.fn()
  },
  News: {
    findByPk: jest.fn()
  }
}));

// Mock upload config - Use mockReturnValue approach
jest.mock('../src/config/upload', () => ({
  deleteFile: jest.fn(),
  getFileUrl: jest.fn()
}));

// Now import controller AFTER mocks
const {
  uploadStudentPhoto,
  deleteStudentPhoto,
  uploadNewsImage,
  deleteNewsImage,
  uploadFile
} = require('../src/controllers/upload.controller');
const { Student, News } = require('../src/models');
const { deleteFile, getFileUrl } = require('../src/config/upload');

// Mock logger
jest.mock('../src/config/logger', () => ({
  info: jest.fn(),
  error: jest.fn(),
  warn: jest.fn()
}));

describe('Upload Controller', () => {
  let req, res, next;

  beforeEach(() => {
    req = {
      params: {},
      file: null,
      user: { id: 1, email: 'admin@ntt.edu.vn' }
    };

    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis()
    };

    next = jest.fn();

    // Setup getFileUrl mock to return proper URL
    getFileUrl.mockImplementation((req, path) => `http://localhost:3000/${path}`);

    jest.clearAllMocks();
  });

  describe('uploadStudentPhoto', () => {
    it('should upload student photo successfully', async () => {
      req.params = { id: 1 };
      req.file = {
        filename: 'student-123.jpg',
        path: 'uploads/students/student-123.jpg',
        size: 50000
      };

      const mockStudent = {
        id: 1,
        student_code: 'NTT001',
        photo_url: null,
        update: jest.fn().mockResolvedValue(true)
      };

      Student.findByPk.mockResolvedValue(mockStudent);

      await uploadStudentPhoto(req, res, next);

      expect(Student.findByPk).toHaveBeenCalledWith(1);
      expect(mockStudent.update).toHaveBeenCalledWith({
        photo_url: 'uploads/students/student-123.jpg'
      });
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: {
          photo_url: 'http://localhost:3000/uploads/students/student-123.jpg',
          filename: 'student-123.jpg',
          size: 50000
        },
        message: 'Student photo uploaded successfully'
      });
    });

    it('should delete old photo when uploading new one', async () => {
      req.params = { id: 1 };
      req.file = {
        filename: 'new-photo.jpg',
        path: 'uploads/students/new-photo.jpg',
        size: 60000
       };

      const mockStudent = {
        id: 1,
        photo_url: 'uploads/students/old-photo.jpg',
        update: jest.fn().mockResolvedValue(true)
      };

      Student.findByPk.mockResolvedValue(mockStudent);

      await uploadStudentPhoto(req, res, next);

      expect(deleteFile).toHaveBeenCalledWith('uploads/students/old-photo.jpg');
      expect(mockStudent.update).toHaveBeenCalled();
    });

    it('should return 400 if no file uploaded', async () => {
      req.params = { id: 1 };
      req.file = null;

      await uploadStudentPhoto(req, res, next);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: {
          code: 'NO_FILE',
          message: 'No file uploaded'
        }
      });
    });

    it('should return 404 if student not found', async () => {
      req.params = { id: 999 };
      req.file = {
        filename: 'photo.jpg',
        path: 'uploads/students/photo.jpg',
        size: 50000
      };

      Student.findByPk.mockResolvedValue(null);

      await uploadStudentPhoto(req, res, next);

      expect(deleteFile).toHaveBeenCalledWith('uploads/students/photo.jpg');
      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: {
          code: 'STUDENT_NOT_FOUND',
          message: 'Student not found'
        }
      });
    });

    it('should handle database errors', async () => {
      req.params = { id: 1 };
      req.file = {
        filename: 'photo.jpg',
        path: 'uploads/students/photo.jpg',
        size: 50000
      };

      Student.findByPk.mockRejectedValue(new Error('Database error'));

      await uploadStudentPhoto(req, res, next);

      expect(deleteFile).toHaveBeenCalledWith('uploads/students/photo.jpg');
      expect(next).toHaveBeenCalledWith(expect.any(Error));
    });
  });

  describe('deleteStudentPhoto', () => {
    it('should delete student photo successfully', async () => {
      req.params = { id: 1 };

      const mockStudent = {
        id: 1,
        photo_url: 'uploads/students/photo.jpg',
        update: jest.fn().mockResolvedValue(true)
      };

      Student.findByPk.mockResolvedValue(mockStudent);

      await deleteStudentPhoto(req, res, next);

      expect(Student.findByPk).toHaveBeenCalledWith(1);
      expect(deleteFile).toHaveBeenCalledWith('uploads/students/photo.jpg');
      expect(mockStudent.update).toHaveBeenCalledWith({ photo_url: null });
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        message: 'Student photo deleted successfully'
      });
    });

    it('should return 404 if student not found', async () => {
      req.params = { id: 999 };

      Student.findByPk.mockResolvedValue(null);

      await deleteStudentPhoto(req, res, next);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: {
          code: 'STUDENT_NOT_FOUND',
          message: 'Student not found'
        }
      });
    });

    it('should return 404 if no photo to delete', async () => {
      req.params = { id: 1 };

      const mockStudent = {
        id: 1,
        photo_url: null
      };

      Student.findByPk.mockResolvedValue(mockStudent);

      await deleteStudentPhoto(req, res, next);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: {
          code: 'NO_PHOTO',
          message: 'Student has no photo'
        }
      });
    });

    it('should handle database errors', async () => {
      req.params = { id: 1 };

      Student.findByPk.mockRejectedValue(new Error('Database error'));

      await deleteStudentPhoto(req, res, next);

      expect(next).toHaveBeenCalledWith(expect.any(Error));
    });
  });

  describe('uploadNewsImage', () => {
    it('should upload news image successfully', async () => {
      req.params = { id: 1 };
      req.file = {
        filename: 'news-image.jpg',
        path: 'uploads/news/news-image.jpg',
        size: 80000
      };

      const mockNews = {
        id: 1,
        image_url: null,
        update: jest.fn().mockResolvedValue(true)
      };

      News.findByPk.mockResolvedValue(mockNews);

      await uploadNewsImage(req, res, next);

      expect(News.findByPk).toHaveBeenCalledWith(1);
      expect(mockNews.update).toHaveBeenCalledWith({
        image_url: 'uploads/news/news-image.jpg'
      });
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: expect.objectContaining({
          image_url: expect.stringContaining('news-image.jpg'),
          filename: 'news-image.jpg'
        }),
        message: 'News image uploaded successfully'
      });
    });

    it('should return 400 if no file uploaded', async () => {
      req.params = { id: 1 };
      req.file = null;

      await uploadNewsImage(req, res, next);

      expect(res.status).toHaveBeenCalledWith(400);
    });

    it('should return 404 if news not found', async () => {
      req.params = { id: 999 };
      req.file = {
        filename: 'image.jpg',
        path: 'uploads/news/image.jpg',
        size: 50000
      };

      News.findByPk.mockResolvedValue(null);

      await uploadNewsImage(req, res, next);

      expect(deleteFile).toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(404);
    });
  });

  describe('deleteNewsImage', () => {
    it('should delete news image successfully', async () => {
      req.params = { id: 1 };

      const mockNews = {
        id: 1,
        image_url: 'uploads/news/image.jpg',
        update: jest.fn().mockResolvedValue(true)
      };

      News.findByPk.mockResolvedValue(mockNews);

      await deleteNewsImage(req, res, next);

      expect(deleteFile).toHaveBeenCalledWith('uploads/news/image.jpg');
      expect(mockNews.update).toHaveBeenCalledWith({ image_url: null });
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        message: 'News image deleted successfully'
      });
    });

    it('should return 404 if news not found', async () => {
      req.params = { id: 999 };

      News.findByPk.mockResolvedValue(null);

      await deleteNewsImage(req, res, next);

      expect(res.status).toHaveBeenCalledWith(404);
    });
  });

  describe('uploadFile', () => {
    it('should upload file successfully', async () => {
      req.file = {
        filename: 'document.pdf',
        originalname: 'test-document.pdf',
        path: 'uploads/document.pdf',
        size: 120000,
        mimetype: 'application/pdf'
      };

      await uploadFile(req, res, next);

      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: {
          file_url: expect.stringContaining('document.pdf'),
          filename: 'document.pdf',
          original_name: 'test-document.pdf',
          mimetype: 'application/pdf',
          size: 120000
        },
        message: 'File uploaded successfully'
      });
    });

    it('should return 400 if no file uploaded', async () => {
      req.file = null;

      await uploadFile(req, res, next);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: {
          code: 'NO_FILE',
          message: 'No file uploaded'
        }
      });
    });
  });
});
