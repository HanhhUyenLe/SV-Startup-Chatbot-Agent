// Create stable symbols for Sequelize operators
const OpSymbols = {
  or: Symbol.for('or'),
  like: Symbol.for('like'),
  gte: Symbol.for('gte'),
  lte: Symbol.for('lte')
};

// Mock Sequelize BEFORE importing controller (Op is used in controller)
jest.mock('sequelize', () => {
  const actualSequelize = jest.requireActual('sequelize');
  return {
    ...actualSequelize,
    Op: OpSymbols
  };
});

// Mock models
jest.mock('../src/models', () => ({
  User: {
    findOne: jest.fn(),
    findByPk: jest.fn(),
    create: jest.fn(),
    destroy: jest.fn()
  },
  Student: {
    findOne: jest.fn(),
    findByPk: jest.fn(),
    findAndCountAll: jest.fn(),
    findAll: jest.fn(),
    create: jest.fn(),
    count: jest.fn(),
    sequelize: {
      fn: jest.fn((fn, col) => fn),
      col: jest.fn((col) => col)
    }
  }
}));

// Mock logger
jest.mock('../src/config/logger', () => ({
  info: jest.fn(),
  error: jest.fn(),
  warn: jest.fn()
}));

// Mock pagination utils - MUST be before controller import
jest.mock('../src/utils/pagination', () => ({
  getPaginationParams: (query = {}) => ({
    page: parseInt(query.page) || 1,
    limit: parseInt(query.limit) || 10,
    offset: ((parseInt(query.page) || 1) - 1) * (parseInt(query.limit) || 10),
    sortBy: query.sort_by || 'created_at',
    sortOrder: (query.sort_order || 'DESC').toUpperCase()
  }),
  paginatedResponse: (data, total, pagination, message) => ({
    success: true,
    data,
    meta: {
      pagination: {
        total,
        page: pagination.page,
        limit: pagination.limit,
        totalPages: Math.ceil(total / pagination.limit)
      }
    },
    message
  })
}));

// Now import controller AFTER all mocks
const {
  getAllStudents,
  getStudentById,
  getStudentByCode,
  getStudentStats,
  createStudent,
  updateStudent,
  deleteStudent
} = require('../src/controllers/student.controller');
const { User, Student } = require('../src/models');

describe('Student Controller', () => {
  let req, res, next;

  beforeEach(() => {
    req = {
      params: {},
      query: {},
      body: {},
      user: null
    };

    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis()
    };

    next = jest.fn();

    jest.clearAllMocks();
  });

  describe('getAllStudents', () => {
    it('should get all students with pagination', async () => {
      req.query = { page: 1, limit: 10 };

      const mockStudents = [
        {
          id: 1,
          student_code: 'NTT001',
          user: { id: 1, email: 'student1@ntt.edu.vn', full_name: 'Student 1' }
        },
        {
          id: 2,
          student_code: 'NTT002',
          user: { id: 2, email: 'student2@ntt.edu.vn', full_name: 'Student 2' }
        }
      ];

      Student.findAndCountAll.mockResolvedValue({
        count: 2,
        rows: mockStudents
      });

      await getAllStudents(req, res, next);

      expect(Student.findAndCountAll).toHaveBeenCalled();
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: true,
          data: mockStudents,
          meta: expect.objectContaining({
            pagination: expect.objectContaining({
              total: 2,
              page: 1,
              limit: 10
            })
          })
        })
      );
    });

    it('should filter students by status', async () => {
      req.query = { status: 'active' };

      Student.findAndCountAll.mockResolvedValue({
        count: 5,
        rows: []
      });

      await getAllStudents(req, res, next);

      expect(Student.findAndCountAll).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ status: 'active' })
        })
      );
    });

    it('should filter students by enrollment year', async () => {
      req.query = { enrollment_year: 2024 };

      Student.findAndCountAll.mockResolvedValue({
        count: 3,
        rows: []
      });

      await getAllStudents(req, res, next);

      expect(Student.findAndCountAll).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ enrollment_year: 2024 })
        })
      );
    });

    it('should search students by student_code or user name/email', async () => {
      req.query = { search: 'NTT001' };

      Student.findAndCountAll.mockResolvedValue({
        count: 1,
        rows: []
      });

      await getAllStudents(req, res, next);

      expect(Student.findAndCountAll).toHaveBeenCalled();
    });

    it('should handle database errors', async () => {
      Student.findAndCountAll.mockRejectedValue(new Error('Database error'));

      await getAllStudents(req, res, next);

      expect(next).toHaveBeenCalledWith(expect.any(Error));
    });
  });

  describe('getStudentById', () => {
    it('should get student by ID successfully', async () => {
      req.params = { id: 1 };

      const mockStudent = {
        id: 1,
        student_code: 'NTT001',
        user: { id: 1, email: 'student@ntt.edu.vn', full_name: 'Student 1' }
      };

      Student.findByPk.mockResolvedValue(mockStudent);

      await getStudentById(req, res, next);

      expect(Student.findByPk).toHaveBeenCalledWith(1, expect.objectContaining({
        include: expect.any(Array)
      }));
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: mockStudent
      });
    });

    it('should return 404 if student not found', async () => {
      req.params = { id: 999 };

      Student.findByPk.mockResolvedValue(null);

      await getStudentById(req, res, next);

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

      Student.findByPk.mockRejectedValue(new Error('Database error'));

      await getStudentById(req, res, next);

      expect(next).toHaveBeenCalledWith(expect.any(Error));
    });
  });

  describe('getStudentByCode', () => {
    it('should get student by student_code successfully', async () => {
      req.params = { code: 'NTT001' }; // FIX: Param name is 'code' not 'student_code'

      const mockStudent = {
        id: 1,
        student_code: 'NTT001',
        user: { id: 1, email: 'student@ntt.edu.vn', full_name: 'Student 1' }
      };

      Student.findOne.mockResolvedValue(mockStudent);

      await getStudentByCode(req, res, next);

      expect(Student.findOne).toHaveBeenCalledWith({
        where: { student_code: 'NTT001' },
        include: expect.any(Array)
      });
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: mockStudent
      });
    });

    it('should return 404 if student code not found', async () => {
      req.params = { code: 'INVALID123' }; // FIX: Param name

      Student.findOne.mockResolvedValue(null);

      await getStudentByCode(req, res, next);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: {
          code: 'STUDENT_NOT_FOUND',
          message: 'Student not found'
        }
      });
    });
  });

  describe('getStudentStats', () => {
    it('should return student statistics', async () => {
      // Mock Student.findAll for status stats (first call)
      Student.findAll = jest.fn()
        .mockResolvedValueOnce([
          { status: 'active', count: 80 },
          { status: 'inactive', count: 15 },
          { status: 'graduated', count: 5 }
        ])
        // Second call for year stats
        .mockResolvedValueOnce([
          { enrollment_year: 2024, count: 30 },
          { enrollment_year: 2023, count: 40 }
        ]);

      // Mock Student.findOne for average GPA
      Student.findOne = jest.fn().mockResolvedValue({
        dataValues: {
          average_gpa: 3.2,
          total_students: 100
        }
      });

      await getStudentStats(req, res, next);

      expect(Student.findAll).toHaveBeenCalledTimes(2);
      expect(Student.findOne).toHaveBeenCalledTimes(1);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: expect.objectContaining({
          by_status: expect.any(Array),
          by_year: expect.any(Array),
          gpa_stats: expect.any(Object)
        })
      });
    });

    it('should handle database errors', async () => {
      Student.findAll = jest.fn().mockRejectedValue(new Error('Database error'));

      await getStudentStats(req, res, next);

      expect(next).toHaveBeenCalledWith(expect.any(Error));
    });
  });

  describe('createStudent', () => {
    it('should create student successfully (admin only)', async () => {
      req.body = {
        email: 'newstudent@ntt.edu.vn',
        password: 'password123',
        full_name: 'New Student',
        student_code: 'NTT100',
        enrollment_year: 2024,
        major_id: 1
      };
      req.user = { email: 'admin@ntt.edu.vn' };

      const mockUser = {
        id: 10,
        email: 'newstudent@ntt.edu.vn',
        full_name: 'New Student',
        role: 'student'
      };

      const mockStudent = {
        id: 100,
        user_id: 10,
        student_code: 'NTT100',
        enrollment_year: 2024,
        major_id: 1
      };

      const mockCompleteStudent = {
        ...mockStudent,
        user: mockUser
      };

      User.findOne.mockResolvedValue(null); // email doesn't exist
      Student.findOne.mockResolvedValue(null); // student_code doesn't exist
      User.create.mockResolvedValue(mockUser);
      Student.create.mockResolvedValue(mockStudent);
      Student.findByPk.mockResolvedValue(mockCompleteStudent);

      await createStudent(req, res, next);

      expect(User.findOne).toHaveBeenCalledWith({
        where: { email: 'newstudent@ntt.edu.vn' }
      });
      expect(Student.findOne).toHaveBeenCalledWith({
        where: { student_code: 'NTT100' }
      });
      expect(User.create).toHaveBeenCalled();
      expect(Student.create).toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: mockCompleteStudent,
        message: 'Student created successfully'
      });
    });

    it('should reject if email already exists', async () => {
      req.body = {
        email: 'existing@ntt.edu.vn',
        password: 'password123',
        student_code: 'NTT999'
      };

      User.findOne.mockResolvedValue({ id: 5, email: 'existing@ntt.edu.vn' });

      await createStudent(req, res, next);

      expect(res.status).toHaveBeenCalledWith(409);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: {
          code: 'EMAIL_EXISTS',
          message: 'Email already registered'
        }
      });
    });

    it('should reject duplicate student_code', async () => {
      req.body = {
        email: 'newstudent@ntt.edu.vn',
        password: 'password123',
        student_code: 'NTT001'
      };

      User.findOne.mockResolvedValue(null); // email is unique
      Student.findOne.mockResolvedValue({ id: 1, student_code: 'NTT001' }); // but code exists

      await createStudent(req, res, next);

      expect(res.status).toHaveBeenCalledWith(409);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: {
          code: 'STUDENT_CODE_EXISTS',
          message: 'Student code already exists'
        }
      });
    });

    it('should handle database errors', async () => {
      req.body = {
        email: 'newstudent@ntt.edu.vn',
        password: 'password123',
        student_code: 'NTT100'
      };

      User.findOne.mockResolvedValue(null);
      Student.findOne.mockResolvedValue(null);
      User.create.mockRejectedValue(new Error('Database error'));

      await createStudent(req, res, next);

      expect(next).toHaveBeenCalledWith(expect.any(Error));
    });
  });

  describe('updateStudent', () => {
    it('should update student successfully (admin only)', async () => {
      req.params = { id: 1 };
      req.body = {
        phone: '0123456789',
        address: 'New Address',
        gpa: 3.8
      };
      req.user = { email: 'admin@ntt.edu.vn' };

      const mockStudent = {
        id: 1,
        user_id: 10,
        student_code: 'NTT001',
        phone: '0987654321',
        update: jest.fn().mockResolvedValue(true)
      };

      const mockUpdatedStudent = {
        ...mockStudent,
        phone: '0123456789',
        address: 'New Address',
        gpa: 3.8,
        user: { id: 10, email: 'student@ntt.edu.vn', full_name: 'Student 1' }
      };

      Student.findByPk
        .mockResolvedValueOnce(mockStudent)  // First call to find student
        .mockResolvedValueOnce(mockUpdatedStudent);  // Second call to fetch updated

      await updateStudent(req, res, next);

      expect(Student.findByPk).toHaveBeenCalledTimes(2);
      expect(mockStudent.update).toHaveBeenCalled();
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: mockUpdatedStudent,
        message: 'Student updated successfully'
      });
    });

    it('should return 404 if student not found', async () => {
      req.params = { id: 999 };
      req.body = { phone: '0123456789' };

      Student.findByPk.mockResolvedValue(null);

      await updateStudent(req, res, next);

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
      req.body = { phone: '0123456789' };

      const mockStudent = {
        id: 1,
        update: jest.fn().mockRejectedValue(new Error('Database error'))
      };

      Student.findByPk.mockResolvedValue(mockStudent);

      await updateStudent(req, res, next);

      expect(next).toHaveBeenCalledWith(expect.any(Error));
    });
  });

  describe('deleteStudent', () => {
    it('should delete student successfully (admin only)', async () => {
      req.params = { id: 1 };
      req.user = { email: 'admin@ntt.edu.vn' };

      const mockStudent = {
        id: 1,
        user_id: 10,
        student_code: 'NTT001'
      };

      Student.findByPk.mockResolvedValue(mockStudent);
      User.destroy = jest.fn().mockResolvedValue(1);

      await deleteStudent(req, res, next);

      expect(Student.findByPk).toHaveBeenCalledWith(1);
      expect(User.destroy).toHaveBeenCalledWith({ where: { id: 10 } });
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        message: 'Student deleted successfully'
      });
    });

    it('should return 404 if student not found', async () => {
      req.params = { id: 999 };

      Student.findByPk.mockResolvedValue(null);

      await deleteStudent(req, res, next);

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

      const mockStudent = {
        id: 1,
        destroy: jest.fn().mockRejectedValue(new Error('Database error'))
      };

      Student.findByPk.mockResolvedValue(mockStudent);

      await deleteStudent(req, res, next);

      expect(next).toHaveBeenCalledWith(expect.any(Error));
    });
  });
});
