/**
 * Tests cho Major Controller
 * 
 * Endpoints:
 * - GET /api/majors - Lấy danh sách ngành học
 * - GET /api/majors/:id - Lấy chi tiết ngành học
 * - GET /api/majors/:id/students - Lấy sinh viên theo ngành
 */

// ===== CRITICAL: Mock database config FIRST =====
const mockSequelize = {
  define: jest.fn(),
  authenticate: jest.fn().mockResolvedValue(true),
  sync: jest.fn().mockResolvedValue(true),
  close: jest.fn().mockResolvedValue(true)
};

jest.mock('../src/config/database', () => ({
  sequelize: mockSequelize,
  testConnection: jest.fn().mockResolvedValue(true)
}));

// ===== Mock Sequelize BEFORE any imports =====
jest.mock('sequelize', () => {
  const actual = jest.requireActual('sequelize');
  return {
    ...actual,
    Op: {
      or: Symbol('or'),
      like: Symbol('like'),
      gte: Symbol('gte'),
      lte: Symbol('lte'),
      between: Symbol('between')
    },
    // Mock Model class to prevent Major.init() from running
    Model: class MockModel {
      static init() {
        return this;
      }
      static findByPk = jest.fn();
      static findAndCountAll = jest.fn();
      static findAll = jest.fn();
      static create = jest.fn();
      static update = jest.fn();
      static destroy = jest.fn();
    }
  };
});

// ===== Mock models BEFORE controller import =====
const mockStudent = {
  findAll: jest.fn(),
  findByPk: jest.fn(),
  findAndCountAll: jest.fn()
};

const mockUser = {
  findByPk: jest.fn(),
  findOne: jest.fn()
};

jest.mock('../src/models', () => ({
  Student: mockStudent,
  User: mockUser
}));

// ===== Import controller AFTER mocks =====
const majorController = require('../src/controllers/major.controller');
const { getAllMajors, getMajorById, getStudentsByMajor } = majorController;

// Get the Major class from controller (it's the mocked Model)
const Major = majorController.Major;

describe('Major Controller', () => {
  let req, res, next;

  beforeEach(() => {
    req = {
      query: {},
      params: {},
      user: { id: 1, role: 'admin' }
    };
    res = {
      json: jest.fn().mockReturnThis(),
      status: jest.fn().mockReturnThis()
    };
    next = jest.fn();
    
    // Clear all mocks including Major methods
    jest.clearAllMocks();
    if (Major) {
      Major.findByPk.mockClear();
      Major.findAndCountAll.mockClear();
      Major.findAll.mockClear();
    }
  });

  // ===== getAllMajors Tests =====
  describe('getAllMajors', () => {
    it('should get all majors with default pagination', async () => {
      const mockMajors = [
        { 
          id: 1, 
          major_name: 'Computer Science', 
          code: 'CS',
          status: 'active',
          degree_type: 'bachelor'
        },
        { 
          id: 2, 
          major_name: 'Business Administration', 
          code: 'BA',
          status: 'active',
          degree_type: 'bachelor'
        }
      ];

      Major.findAndCountAll.mockResolvedValue({
        count: 2,
        rows: mockMajors
      });

      await getAllMajors(req, res, next);

      expect(Major.findAndCountAll).toHaveBeenCalledWith({
        where: {},
        limit: 10,
        offset: 0,
        order: [['created_at', 'DESC']]
      });

      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: true,
          data: mockMajors,
          message: 'Majors retrieved successfully',
          meta: expect.objectContaining({
            pagination: expect.objectContaining({
              page: 1,
              limit: 10,
              total: 2,
              total_pages: 1
            })
          })
        })
      );
    });

    it('should get majors with custom pagination', async () => {
      req.query = { page: 2, limit: 5 };

      Major.findAndCountAll.mockResolvedValue({
        count: 15,
        rows: []
      });

      await getAllMajors(req, res, next);

      expect(Major.findAndCountAll).toHaveBeenCalledWith({
        where: {},
        limit: 5,
        offset: 5, // (page 2 - 1) * limit 5
        order: [['created_at', 'DESC']]
      });

      expect(res.json).toHaveBeenCalled();
    });

    it('should filter majors by status', async () => {
      req.query = { status: 'active' };

      Major.findAndCountAll.mockResolvedValue({
        count: 10,
        rows: []
      });

      await getAllMajors(req, res, next);

      expect(Major.findAndCountAll).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { status: 'active' }
        })
      );

      expect(res.json).toHaveBeenCalled();
    });

    it('should filter majors by degree_type', async () => {
      req.query = { degree_type: 'master' };

      Major.findAndCountAll.mockResolvedValue({
        count: 5,
        rows: []
      });

      await getAllMajors(req, res, next);

      expect(Major.findAndCountAll).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { degree_type: 'master' }
        })
      );

      expect(res.json).toHaveBeenCalled();
    });

    it('should search majors by name or code', async () => {
      req.query = { search: 'computer' };

      Major.findAndCountAll.mockResolvedValue({
        count: 1,
        rows: []
      });

      await getAllMajors(req, res, next);

      // Verify search is in where clause
      const callArgs = Major.findAndCountAll.mock.calls[0][0];
      const whereKeys = Object.getOwnPropertySymbols(callArgs.where);
      expect(whereKeys.length).toBeGreaterThan(0); // Has Symbol key (Op.or)

      expect(res.json).toHaveBeenCalled();
    });

    it('should handle database errors', async () => {
      const error = new Error('Database connection error');
      Major.findAndCountAll.mockRejectedValue(error);

      await getAllMajors(req, res, next);

      expect(next).toHaveBeenCalledWith(error);
    });
  });

  // ===== getMajorById Tests =====
  describe('getMajorById', () => {
    it('should get major by ID successfully', async () => {
      req.params.id = '1';

      const mockMajorData = {
        id: 1,
        major_name: 'Computer Science',
        code: 'CS',
        description: 'Computer Science program',
        status: 'active'
      };

      Major.findByPk.mockResolvedValue(mockMajorData);

      await getMajorById(req, res, next);

      expect(Major.findByPk).toHaveBeenCalledWith('1');
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: mockMajorData
      });
    });

    it('should return 404 if major not found', async () => {
      req.params.id = '999';

      Major.findByPk.mockResolvedValue(null);

      await getMajorById(req, res, next);

      expect(Major.findByPk).toHaveBeenCalledWith('999');
      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: {
          code: 'MAJOR_NOT_FOUND',
          message: 'Major not found'
        }
      });
    });

    it('should handle database errors', async () => {
      req.params.id = '1';
      const error = new Error('Database error');

      Major.findByPk.mockRejectedValue(error);

      await getMajorById(req, res, next);

      expect(next).toHaveBeenCalledWith(error);
    });
  });

  // ===== getStudentsByMajor Tests =====
  describe('getStudentsByMajor', () => {
    it('should get students by major successfully', async () => {
      req.params.id = '1';

      const mockMajorData = {
        id: 1,
        major_name: 'Computer Science',
        code: 'CS'
      };

      const mockStudents = [
        {
          id: 1,
          student_code: 'NTT001',
          user: {
            id: 1,
            email: 'student1@ntt.edu.vn',
            full_name: 'Nguyen Van A',
            status: 'active'
          }
        },
        {
          id: 2,
          student_code: 'NTT002',
          user: {
            id: 2,
            email: 'student2@ntt.edu.vn',
            full_name: 'Tran Thi B',
            status: 'active'
          }
        }
      ];

      Major.findByPk.mockResolvedValue(mockMajorData);
      mockStudent.findAll.mockResolvedValue(mockStudents);

      await getStudentsByMajor(req, res, next);

      expect(Major.findByPk).toHaveBeenCalledWith('1');
      expect(mockStudent.findAll).toHaveBeenCalledWith({
        where: { major_id: '1' },
        include: [
          {
            model: mockUser,
            as: 'user',
            attributes: ['id', 'email', 'full_name', 'status']
          }
        ]
      });

      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: {
          major: mockMajorData,
          students: mockStudents,
          count: 2
        }
      });
    });

    it('should return 404 if major not found', async () => {
      req.params.id = '999';

      Major.findByPk.mockResolvedValue(null);

      await getStudentsByMajor(req, res, next);

      expect(Major.findByPk).toHaveBeenCalledWith('999');
      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: {
          code: 'MAJOR_NOT_FOUND',
          message: 'Major not found'
        }
      });

      // Should NOT call Student.findAll if major not found
      expect(mockStudent.findAll).not.toHaveBeenCalled();
    });

    it('should return empty students array if no students in major', async () => {
      req.params.id = '1';

      const mockMajorData = {
        id: 1,
        major_name: 'New Major',
        code: 'NM'
      };

      Major.findByPk.mockResolvedValue(mockMajorData);
      mockStudent.findAll.mockResolvedValue([]);

      await getStudentsByMajor(req, res, next);

      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: {
          major: mockMajorData,
          students: [],
          count: 0
        }
      });
    });

    it('should handle database errors', async () => {
      req.params.id = '1';
      const error = new Error('Database error');

      Major.findByPk.mockRejectedValue(error);

      await getStudentsByMajor(req, res, next);

      expect(next).toHaveBeenCalledWith(error);
    });
  });
});
