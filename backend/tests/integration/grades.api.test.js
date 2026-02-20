// ========================================
// GRADES API INTEGRATION TESTS
// Tests for backend/src/routes/grades-NEW.routes.js
// Fixed: Proper mock strategy without conflicts
// ========================================

const request = require('supertest');
const express = require('express');

// Mock middleware FIRST (before any other imports)
jest.mock('../../src/middlewares/auth.middleware', () => ({
  authenticate: jest.fn((req, res, next) => {
    req.user = { id: 1, role: 'student' };
    next();
  }),
  isStudent: jest.fn((req, res, next) => next()),
  isInstructor: jest.fn((req, res, next) => next()),
  isAdmin: jest.fn((req, res, next) => next())
}));

// Mock models SECOND (before service imports)
const mockStudentGrade = {
  findAll: jest.fn(),
  findOne: jest.fn(),
  upsert: jest.fn(),
  count: jest.fn()
};

const mockStudent = {
  findOne: jest.fn(),
  findAll: jest.fn()
};

const mockCourse = {
  findOne: jest.fn()
};

jest.mock('../../src/models', () => ({
  StudentGrade: mockStudentGrade,
  Student: mockStudent,
  Course: mockCourse
}));

// Import after mocks
const gradesRouter = require('../../src/routes/grades-NEW.routes');
const { authenticate, isStudent } = require('../../src/middlewares/auth.middleware');

const app = express();
app.use(express.json());
app.use('/api/students/grades', gradesRouter);
app.use('/api/grades', gradesRouter);

describe('Grades API Integration Tests', () => {
  
  beforeEach(() => {
    jest.clearAllMocks();
    
    // Reset mock implementations
    authenticate.mockImplementation((req, res, next) => {
      req.user = { id: 1, role: 'student' };
      next();
    });
    
    isStudent.mockImplementation((req, res, next) => {
      next();
    });
  });

  // ========================================
  // GET /api/students/grades - Get All Grades
  // ========================================
  describe('GET /api/students/grades', () => {
    test('should return all grades for authenticated student', async () => {
      // Mock student lookup
      mockStudent.findOne.mockResolvedValue({
        id: 1,
        student_code: 'SV001',
        full_name: 'Test Student',
        user_id: 1
      });

      // Mock grades with proper structure
      mockStudentGrade.findAll.mockResolvedValue([
        {
          student_id: 1,
          course_id: 101,
          semester: 1,
          year: 2024,
          midterm_score: 8.5,
          final_score: 9.0,
          overall_score: 8.8,
          grade: 'A',
          course: {
            code: 'CS101',
            name: 'Programming',
            credits: 3
          },
          isPassed: jest.fn(() => true),
          getGradeColor: jest.fn(() => 'success')
        }
      ]);

      const response = await request(app)
        .get('/api/students/grades')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.semesters).toBeDefined();
      expect(response.body.data.semesters).toHaveLength(1);
      expect(response.body.data.statistics.totalCourses).toBe(1);
      expect(mockStudent.findOne).toHaveBeenCalledWith({ where: { user_id: 1 } });
    });

    test('should filter grades by semester and year', async () => {
      mockStudent.findOne.mockResolvedValue({ id: 1, user_id: 1 });
      mockStudentGrade.findAll.mockResolvedValue([]);

      await request(app)
        .get('/api/students/grades?semester=1&year=2024')
        .expect(200);

      expect(mockStudentGrade.findAll).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            student_id: 1,
            semester: 1,
            year: 2024
          })
        })
      );
    });

    test('should return 404 if student not found', async () => {
      mockStudent.findOne.mockResolvedValue(null);

      const response = await request(app)
        .get('/api/students/grades')
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('STUDENT_NOT_FOUND');
    });
  });

  // ========================================
  // GET /api/students/grades/transcript - Get Transcript
  // ========================================
  describe('GET /api/students/grades/transcript', () => {
    test('should return complete academic transcript', async () => {
      mockStudent.findOne.mockResolvedValue({
        id: 1,
        student_code: 'SV001',
        full_name: 'Test Student',
        enrollment_year: 2020,
        user_id: 1,
        major: { name: 'Computer Science' }
      });

      mockStudentGrade.findAll.mockResolvedValue([
        {
          student_id: 1,
          course_id: 101,
          semester: 1,
          year: 2024,
          midterm_score: 8.5,
          final_score: 9.0,
          overall_score: 8.8,
          grade: 'A',
          course: {
            course_code: 'CS101',
            course_name: 'Programming',
            credits: 3
          }
        }
      ]);

      const response = await request(app)
        .get('/api/students/grades/transcript')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.studentInfo).toBeDefined();
      expect(response.body.data.studentInfo.studentCode).toBe('SV001');
      expect(response.body.data.transcript).toBeDefined();
      expect(response.body.data.summary).toBeDefined();
    });
  });

  // ========================================
  // GET /api/students/grades/gpa-history - Get GPA History
  // ========================================
  describe('GET /api/students/grades/gpa-history', () => {
    test('should return GPA progression over semesters', async () => {
      mockStudent.findOne.mockResolvedValue({ id: 1, user_id: 1 });

      mockStudentGrade.findAll
        .mockResolvedValueOnce([
          {
            semester: 1,
            year: 2024,
            overall_score: 8.8,
            grade: 'A',
            course: { credits: 3, course_code: 'CS101', course_name: 'Programming' }
          }
        ])
        .mockResolvedValueOnce([
          {
            semester: 1,
            year: 2024,
            overall_score: 8.8,
            grade: 'A',
            course: { credits: 3 }
          }
        ]);

      const response = await request(app)
        .get('/api/students/grades/gpa-history')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.history).toBeDefined();
      expect(response.body.data.statistics).toBeDefined();
    });
  });

  // ========================================
  // GET /api/students/grades/semester/:semester - Get Semester Grades
  // ========================================
  describe('GET /api/students/grades/semester/:semester', () => {
    test('should return grades for specific semester', async () => {
      mockStudent.findOne.mockResolvedValue({ id: 1, user_id: 1 });

      mockStudentGrade.findAll.mockResolvedValue([
        {
          course_id: 101,
          semester: 1,
          year: 2024,
          midterm_score: 8.5,
          final_score: 9.0,
          overall_score: 8.8,
          grade: 'A',
          course: { code: 'CS101', name: 'Programming', credits: 3 },
          isPassed: jest.fn(() => true),
          getGradeColor: jest.fn(() => 'success')
        }
      ]);

      const response = await request(app)
        .get('/api/students/grades/semester/1?year=2024')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.semester).toBe(1);
      expect(response.body.data.year).toBe(2024);
      expect(response.body.data.courses).toBeDefined();
      expect(response.body.data.statistics.totalCourses).toBe(1);
    });

    test('should return 400 for invalid semester', async () => {
      mockStudent.findOne.mockResolvedValue({ id: 1, user_id: 1 });

      const response = await request(app)
        .get('/api/students/grades/semester/4?year=2024')
        .expect(400);

      expect(response.body.error.code).toBe('INVALID_SEMESTER');
    });

    test('should return 400 for invalid year', async () => {
      mockStudent.findOne.mockResolvedValue({ id: 1, user_id: 1 });

      const response = await request(app)
        .get('/api/students/grades/semester/1?year=2019')
        .expect(400);

      expect(response.body.error.code).toBe('INVALID_YEAR');
    });
  });

  // ========================================
  // GET /api/students/grades/statistics - Get Statistics
  // ========================================
  describe('GET /api/students/grades/statistics', () => {
    test('should return grade distribution and statistics', async () => {
      mockStudent.findOne.mockResolvedValue({ id: 1, user_id: 1 });

      mockStudentGrade.findAll.mockResolvedValue([
        {
          grade: 'A+',
          overall_score: 9.5,
          course: { credits: 3 },
          isPassed: jest.fn(() => true)
        },
        {
          grade: 'A',
          overall_score: 8.8,
          course: { credits: 3 },
          isPassed: jest.fn(() => true)
        },
        {
          grade: 'B',
          overall_score: 7.5,
          course: { credits: 3 },
          isPassed: jest.fn(() => true)
        },
        {
          grade: 'F',
          overall_score: 3.0,
          course: { credits: 3 },
          isPassed: jest.fn(() => false)
        }
      ]);

      const response = await request(app)
        .get('/api/students/grades/statistics')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.gradeDistribution).toBeDefined();
      expect(response.body.data.gradeDistribution['A+']).toBe(1);
      expect(response.body.data.gradeDistribution['F']).toBe(1);
      expect(response.body.data.performance.totalCourses).toBe(4);
      expect(response.body.data.performance.passedCourses).toBe(3);
      expect(response.body.data.performance.passRate).toBe(75);
    });
  });

  // ========================================
  // POST /api/grades - Record Grade (Instructor)
  // ========================================
  describe('POST /api/grades', () => {
    test('should record new grade successfully', async () => {
      const mockGrade = {
        student_id: 123,
        course_id: 456,
        semester: 1,
        year: 2024,
        midterm_score: 8.5,
        final_score: 9.0,
        overall_score: 8.8,
        grade: 'A'
      };

      mockStudentGrade.upsert.mockResolvedValue([mockGrade, true]);

      const response = await request(app)
        .post('/api/grades')
        .send({
          studentId: 123,
          courseId: 456,
          semester: 1,
          year: 2024,
          midtermScore: 8.5,
          finalScore: 9.0
        })
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.overallScore).toBe(8.8);
      expect(response.body.data.grade).toBe('A');
    });

    test('should return 400 if required fields missing', async () => {
      const response = await request(app)
        .post('/api/grades')
        .send({
          studentId: 123
          // Missing courseId, semester, year
        })
        .expect(400);

      expect(response.body.error.code).toBe('MISSING_FIELDS');
    });

    test('should return 400 if no scores provided', async () => {
      const response = await request(app)
        .post('/api/grades')
        .send({
          studentId: 123,
          courseId: 456,
          semester: 1,
          year: 2024,
          midtermScore: null,
          finalScore: null
        })
        .expect(400);

      expect(response.body.error.code).toBe('NO_SCORES');
    });
  });

  // ========================================
  // GET /api/grades/course/:courseId - Get Course Grades
  // ========================================
  describe('GET /api/grades/course/:courseId', () => {
    test('should return all student grades for course', async () => {
      mockStudentGrade.findAll.mockResolvedValue([
        {
          student_id: 1,
          course_id: 456,
          midterm_score: 8.5,
          final_score: 9.0,
          overall_score: 8.8,
          grade: 'A',
          student: {
            student_code: 'SV001',
            full_name: 'Student A'
          }
        }
      ]);

      const response = await request(app)
        .get('/api/grades/course/456')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.students).toBeDefined();
      expect(response.body.data.statistics).toBeDefined();
      expect(response.body.data.statistics.pass_rate).toBeDefined();
    });
  });

  // ========================================
  // GET /api/grades/at-risk - Get At-Risk Students
  // ========================================
  describe('GET /api/grades/at-risk', () => {
    test('should return list of at-risk students', async () => {
      mockStudent.findAll.mockResolvedValue([
        {
          id: 1,
          student_code: 'SV001',
          full_name: 'Student A',
          gpa: 1.8
        }
      ]);

      mockStudentGrade.count.mockResolvedValue(2);

      const response = await request(app)
        .get('/api/grades/at-risk')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.students).toBeDefined();
      expect(response.body.data.students[0].riskLevel).toBe('MEDIUM');
    });
  });
});
