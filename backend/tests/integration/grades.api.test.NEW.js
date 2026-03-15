// ========================================
// GRADES API INTEGRATION TESTS - FIXED
// Tests for grades API endpoints
// Mocks GradeService methods instead of models
// ========================================

const request = require('supertest');
const express = require('express');

// Step 1: Mock middleware before any imports
jest.mock('../../src/middlewares/auth.middleware');

// Step 2: Mock GradeService before imports
jest.mock('../../src/services/GradeService');

// Step 3: Import mocked modules
const { authenticate, isStudent, isInstructor, isAdmin } = require('../../src/middlewares/auth.middleware');
const GradeService = require('../../src/services/GradeService');

// Step 4: Import routes (which imports controller which uses mocked GradeService)
const gradesRouter = require('../../src/routes/grades-NEW.routes');

// Setup Express app
const app = express();
app.use(express.json());
app.use('/api/students/grades', gradesRouter);
app.use('/api/grades', gradesRouter);

describe('Grades API Integration Tests', () => {
  
  beforeEach(() => {
    jest.clearAllMocks();
    
    // Setup default middleware mocks
    authenticate.mockImplementation((req, res, next) => {
      req.user = { id: 1, studentId: 1, role: 'student' };
      next();
    });
    
    isStudent.mockImplementation((req, res, next) => next());
    isInstructor.mockImplementation((req, res, next) => next());
    isAdmin.mockImplementation((req, res, next) => next());
  });

  // ========================================
  // GET /api/students/grades
  // ========================================
  describe('GET /api/students/grades', () => {
    test('should return all grades for authenticated student', async () => {
      const mockGrades = [
        {
          id: 1,
          student_id: 1,
          course_id: 101,
          semester: 1,
          year: 2024,
          midterm_score: 8.0,
          final_score: 9.0,
          overall_score: 8.6,
          grade: 'A',
          course: {
            id: 101,
            code: 'CS101',
            name: 'Intro to CS',
            credits: 3
          }
        }
      ];

      // Mock GradeService method
      GradeService.getStudentGrades = jest.fn().mockResolvedValue(mockGrades);

      const response = await request(app)
        .get('/api/students/grades')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toBeDefined();
      expect(GradeService.getStudentGrades).toHaveBeenCalledWith(1, {});
    });

    test('should filter grades by semester', async () => {
      GradeService.getStudentGrades = jest.fn().mockResolvedValue([]);

      await request(app)
        .get('/api/students/grades?semester=1')
        .expect(200);

      expect(GradeService.getStudentGrades).toHaveBeenCalledWith(1, { semester: 1 });
    });

    test('should return 404 if student not found', async () => {
      authenticate.mockImplementation((req, res, next) => {
        req.user = { id: 999, studentId: null, role: 'student' };
        next();
      });

      const response = await request(app)
        .get('/api/students/grades')
        .expect(404);

      expect(response.body.success).toBe(false);
    });
  });

  // ========================================
  // GET /api/students/grades/transcript
  // ========================================
  describe('GET /api/students/grades/transcript', () => {
    test('should return complete transcript', async () => {
      const mockTranscript = [
        {
          semester: 1,
          year: 2024,
          courses: [
            { course_code: 'CS101', course_name: 'Intro to CS', credits: 3, grade: 'A' }
          ],
          semester_gpa: '3.70',
          total_credits: 3
        }
      ];

      GradeService.getTranscript = jest.fn().mockResolvedValue(mockTranscript);

      const response = await request(app)
        .get('/api/students/grades/transcript')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toEqual(mockTranscript);
    });
  });

  // ========================================
  // GET /api/students/grades/gpa-history
  // ========================================
  describe('GET /api/students/grades/gpa-history', () => {
    test('should return GPA progression by semester', async () => {
      const mockGPAHistory = [
        { semester: 1, year: 2024, gpa: '3.70', credits: 15 },
        { semester: 2, year: 2024, gpa: '3.85', credits: 16 }
      ];

      GradeService.getGPAHistory = jest.fn().mockResolvedValue(mockGPAHistory);

      const response = await request(app)
        .get('/api/students/grades/gpa-history')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveLength(2);
    });
  });

  // ========================================
  // GET /api/students/grades/semester/:semester
  // ========================================
  describe('GET /api/students/grades/semester/:semester', () => {
    test('should return grades for specific semester', async () => {
      const mockGrades = [
        { course_code: 'CS101', grade: 'A', overall_score: 8.6 }
      ];

      GradeService.getStudentGrades = jest.fn().mockResolvedValue(mockGrades);

      const response = await request(app)
        .get('/api/students/grades/semester/1')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(GradeService.getStudentGrades).toHaveBeenCalledWith(1, { semester: 1 });
    });

    test('should validate semester parameter', async () => {
      const response = await request(app)
        .get('/api/students/grades/semester/5')
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('Invalid semester');
    });

    test('should filter by year if provided', async () => {
      GradeService.getStudentGrades = jest.fn().mockResolvedValue([]);

      await request(app)
        .get('/api/students/grades/semester/1?year=2024')
        .expect(200);

      expect(GradeService.getStudentGrades).toHaveBeenCalledWith(1, { semester: 1, year: 2024 });
    });
  });

  // ========================================
  // GET /api/students/grades/statistics
  // ========================================
  describe('GET /api/students/grades/statistics', () => {
    test('should return grade statistics', async () => {
      const mockStats = {
        total_courses: 10,
        average_score: 8.2,
        grade_distribution: { 'A': 3, 'B': 5, 'C': 2 }
      };

      GradeService.getGradeStatistics = jest.fn().mockResolvedValue(mockStats);

      const response = await request(app)
        .get('/api/students/grades/statistics')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.total_courses).toBe(10);
    });
  });

  // ========================================
  // POST /api/grades (Instructor)
  // ========================================
  describe('POST /api/grades', () => {
    beforeEach(() => {
      authenticate.mockImplementation((req, res, next) => {
        req.user = { id: 2, role: 'instructor' };
        next();
      });
    });

    test('should record grade successfully', async () => {
      const mockGrade = {
        id: 1,
        student_id: 1,
        course_id: 101,
        semester: 1,
        year: 2024,
        midterm_score: 8.0,
        final_score: 9.0,
        overall_score: 8.6,
        grade: 'A'
      };

      GradeService.recordGrade = jest.fn().mockResolvedValue(mockGrade);

      const response = await request(app)
        .post('/api/grades')
        .send({
          studentId: 1,
          courseId: 101,
          semester: 1,
          year: 2024,
          midterm: 8.0,
          final: 9.0
        })
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.grade).toBe('A');
      expect(GradeService.recordGrade).toHaveBeenCalledWith(1, 101, 1, 2024, {
        midterm: 8.0,
        final: 9.0
      });
    });

    test('should validate required fields', async () => {
      const response = await request(app)
        .post('/api/grades')
        .send({
          studentId: 1,
          courseId: 101
          // Missing semester, year, scores
        })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('required');
    });

    test('should validate that at least one score is provided', async () => {
      const response = await request(app)
        .post('/api/grades')
        .send({
          studentId: 1,
          courseId: 101,
          semester: 1,
          year: 2024
          // No midterm or final
        })
        .expect(400);

      expect(response.body.success).toBe(false);
    });
  });

  // ========================================
  // GET /api/grades/course/:courseId (Instructor)
  // ========================================
  describe('GET /api/grades/course/:courseId', () => {
    test('should return all grades for a course with statistics', async () => {
      const mockResult = {
        students: [
          { student_code: 'SV001', overall_score: 8.6, grade: 'A' },
          { student_code: 'SV002', overall_score: 7.5, grade: 'B' }
        ],
        statistics: {
          average_score: 8.05,
          highest_score: 8.6,
          lowest_score: 7.5,
          pass_rate: 100
        }
      };

      GradeService.getCourseGrades = jest.fn().mockResolvedValue(mockResult);

      const response = await request(app)
        .get('/api/grades/course/101')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.students).toHaveLength(2);
      expect(response.body.data.statistics.pass_rate).toBe(100);
    });
  });

  // ========================================
  // GET /api/grades/at-risk (Admin)
  // ========================================
  describe('GET /api/grades/at-risk', () => {
    test('should return list of at-risk students', async () => {
      const mockStudents = [
        { id: 1, student_code: 'SV001', full_name: 'Student A', gpa: 1.8 },
        { id: 2, student_code: 'SV002', full_name: 'Student B', gpa: 1.5 }
      ];

      GradeService.getAtRiskStudents = jest.fn().mockResolvedValue(mockStudents);

      const response = await request(app)
        .get('/api/grades/at-risk')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveLength(2);
    });
  });
});
