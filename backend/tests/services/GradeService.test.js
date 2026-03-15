// ========================================
// GRADESERVICE UNIT TESTS
// Tests for backend/src/services/GradeService.js
// After database optimization
// ========================================

const GradeService = require('../../src/services/GradeService');
const { StudentGrade, Student, Course } = require('../../src/models');

// Mock Sequelize models
jest.mock('../../src/models');

describe('GradeService', () => {
  
  beforeEach(() => {
    jest.clearAllMocks();
  });

  // ========================================
  // calculateLetterGrade() Tests
  // ========================================
  describe('calculateLetterGrade', () => {
    test('should return A+ for score >= 9.0', () => {
      expect(GradeService.calculateLetterGrade(9.5)).toBe('A+');
      expect(GradeService.calculateLetterGrade(9.0)).toBe('A+');
      expect(GradeService.calculateLetterGrade(10.0)).toBe('A+');
    });

    test('should return A for score >= 8.5 and < 9.0', () => {
      expect(GradeService.calculateLetterGrade(8.8)).toBe('A');
      expect(GradeService.calculateLetterGrade(8.5)).toBe('A');
    });

    test('should return B+ for score >= 8.0 and < 8.5', () => {
      expect(GradeService.calculateLetterGrade(8.2)).toBe('B+');
      expect(GradeService.calculateLetterGrade(8.0)).toBe('B+');
    });

    test('should return B for score >= 7.0 and < 8.0', () => {
      expect(GradeService.calculateLetterGrade(7.5)).toBe('B');
      expect(GradeService.calculateLetterGrade(7.0)).toBe('B');
    });

    test('should return C+ for score >= 6.5 and < 7.0', () => {
      expect(GradeService.calculateLetterGrade(6.7)).toBe('C+');
      expect(GradeService.calculateLetterGrade(6.5)).toBe('C+');
    });

    test('should return C for score >= 5.5 and < 6.5', () => {
      expect(GradeService.calculateLetterGrade(6.0)).toBe('C');
      expect(GradeService.calculateLetterGrade(5.5)).toBe('C');
    });

    test('should return D+ for score >= 5.0 and < 5.5', () => {
      expect(GradeService.calculateLetterGrade(5.2)).toBe('D+');
      expect(GradeService.calculateLetterGrade(5.0)).toBe('D+');
    });

    test('should return D for score >= 4.0 and < 5.0', () => {
      expect(GradeService.calculateLetterGrade(4.5)).toBe('D');
      expect(GradeService.calculateLetterGrade(4.0)).toBe('D');
    });

    test('should return F for score < 4.0', () => {
      expect(GradeService.calculateLetterGrade(3.5)).toBe('F');
      expect(GradeService.calculateLetterGrade(0)).toBe('F');
    });
  });

  // ========================================
  // gradeToPoints() Tests
  // ========================================
  describe('gradeToPoints', () => {
    test('should convert letter grades to grade points correctly', () => {
      expect(GradeService.gradeToPoints('A+')).toBe(4.0);
      expect(GradeService.gradeToPoints('A')).toBe(3.7);
      expect(GradeService.gradeToPoints('B+')).toBe(3.5);
      expect(GradeService.gradeToPoints('B')).toBe(3.0);
      expect(GradeService.gradeToPoints('C+')).toBe(2.5);
      expect(GradeService.gradeToPoints('C')).toBe(2.0);
      expect(GradeService.gradeToPoints('D+')).toBe(1.5);
      expect(GradeService.gradeToPoints('D')).toBe(1.0);
      expect(GradeService.gradeToPoints('F')).toBe(0.0);
    });

    test('should return 0.0 for invalid grade', () => {
      expect(GradeService.gradeToPoints('X')).toBe(0.0);
      expect(GradeService.gradeToPoints('')).toBe(0.0);
      expect(GradeService.gradeToPoints(null)).toBe(0.0);
    });
  });

  // ========================================
  // recordGrade() Tests
  // ========================================
  describe('recordGrade', () => {
    test('should record grade with both midterm and final scores', async () => {
      const mockGrade = {
        student_id: 1,
        course_id: 101,
        semester: 1,
        year: 2024,
        midterm_score: 8.5,
        final_score: 9.0,
        overall_score: 8.8,
        grade: 'A'
      };

      StudentGrade.upsert = jest.fn().mockResolvedValue([mockGrade, true]);

      const result = await GradeService.recordGrade(1, 101, 1, 2024, {
        midterm: 8.5,
        final: 9.0
      });

      expect(StudentGrade.upsert).toHaveBeenCalledWith({
        student_id: 1,
        course_id: 101,
        semester: 1,
        year: 2024,
        midterm_score: 8.5,
        final_score: 9.0,
        overall_score: 8.8, // 8.5 * 0.4 + 9.0 * 0.6 = 8.8
        grade: 'A'
      }, {
        returning: true
      });

      expect(result).toEqual(mockGrade);
    });

    test('should calculate overall score correctly (40% midterm + 60% final)', async () => {
      StudentGrade.upsert = jest.fn().mockResolvedValue([{}, true]);

      await GradeService.recordGrade(1, 101, 1, 2024, {
        midterm: 7.0,
        final: 8.0
      });

      const calledWith = StudentGrade.upsert.mock.calls[0][0];
      // 7.0 * 0.4 + 8.0 * 0.6 = 2.8 + 4.8 = 7.6
      expect(calledWith.overall_score).toBe(7.6);
    });

    test('should throw error if scores are out of range (0-10)', async () => {
      await expect(
        GradeService.recordGrade(1, 101, 1, 2024, { midterm: 11, final: 9 })
      ).rejects.toThrow('Midterm score must be between 0 and 10');

      await expect(
        GradeService.recordGrade(1, 101, 1, 2024, { midterm: -1, final: 9 })
      ).rejects.toThrow('Midterm score must be between 0 and 10');
    });

    test('should throw error if semester is invalid', async () => {
      await expect(
        GradeService.recordGrade(1, 101, 4, 2024, { midterm: 8, final: 9 })
      ).rejects.toThrow('Semester must be 1, 2, or 3');
    });

    test('should handle only midterm score', async () => {
      StudentGrade.upsert = jest.fn().mockResolvedValue([{}, true]);

      await GradeService.recordGrade(1, 101, 1, 2024, {
        midterm: 8.0,
        final: null
      });

      const calledWith = StudentGrade.upsert.mock.calls[0][0];
      expect(calledWith.midterm_score).toBe(8.0);
      expect(calledWith.final_score).toBeNull();
      expect(calledWith.overall_score).toBe(8.0); // Only midterm
    });
  });

  // ========================================
  // calculateGPA() Tests
  // ========================================
  describe('calculateGPA', () => {
    test('should calculate weighted GPA correctly', async () => {
      const mockGrades = [
        { grade: 'A+', course: { credits: 3 } }, // 4.0 * 3 = 12
        { grade: 'A', course: { credits: 4 } },  // 3.7 * 4 = 14.8
        { grade: 'B', course: { credits: 3 } }   // 3.0 * 3 = 9
      ];
      // Total: 12 + 14.8 + 9 = 35.8
      // Credits: 3 + 4 + 3 = 10
      // GPA: 35.8 / 10 = 3.58

      StudentGrade.findAll = jest.fn().mockResolvedValue(mockGrades);

      const result = await GradeService.calculateGPA(1);

      expect(result.gpa).toBe('3.58');
      expect(result.total_credits).toBe(10);
    });

    test('should return 0.00 GPA if no grades', async () => {
      StudentGrade.findAll = jest.fn().mockResolvedValue([]);

      const result = await GradeService.calculateGPA(1);

      expect(result.gpa).toBe('0.00');
      expect(result.total_credits).toBe(0);
    });

    test('should filter by semester and year if provided', async () => {
      StudentGrade.findAll = jest.fn().mockResolvedValue([]);

      await GradeService.calculateGPA(1, 1, 2024);

      expect(StudentGrade.findAll).toHaveBeenCalledWith(
        expect.objectContaining({
          where: {
            student_id: 1,
            semester: 1,
            year: 2024
          }
        })
      );
    });

    test('should round GPA to 2 decimal places', async () => {
      const mockGrades = [
        { grade: 'A+', course: { credits: 3 } }, // 4.0 * 3 = 12
        { grade: 'A', course: { credits: 3 } }   // 3.7 * 3 = 11.1
      ];
      // Total: 23.1, Credits: 6, GPA: 3.85

      StudentGrade.findAll = jest.fn().mockResolvedValue(mockGrades);

      const result = await GradeService.calculateGPA(1);

      expect(result).toBeTruthy();
      expect(result.gpa).toBe('3.85');
      expect(result.gpa).toMatch(/^\d+\.\d{2}$/); // Exactly 2 decimals
    });
  });

  // ========================================
  // getTranscript() Tests
  // ========================================
  describe('getTranscript', () => {
    test('should group grades by semester and calculate semester GPAs', async () => {
      const mockGrades = [
        {
          semester: 1,
          year: 2024,
          course: { code: 'CS101', name: 'Programming', credits: 3 },
          midterm_score: 8.0,
          final_score: 9.0,
          overall_score: 8.6,
          grade: 'A'
        },
        {
          semester: 1,
          year: 2024,
          course: { code: 'MATH101', name: 'Calculus', credits: 4 },
          midterm_score: 7.5,
          final_score: 8.0,
          overall_score: 7.8,
          grade: 'B'
        }
      ];

      StudentGrade.findAll = jest.fn().mockResolvedValue(mockGrades);

      // Mock calculateGPA for semester GPA
      GradeService.calculateGPA = jest.fn().mockResolvedValue({
        gpa: '3.55',
        total_credits: 7
      });

      const result = await GradeService.getTranscript(1);

      expect(result).toHaveLength(1); // 1 semester
      expect(result[0].semester).toBe(1);
      expect(result[0].year).toBe(2024);
      expect(result[0].courses).toHaveLength(2);
      expect(result[0].semester_gpa).toBe('3.55');
      expect(result[0].total_credits).toBe(7);
    });
  });

  // ========================================
  // getAtRiskStudents() Tests
  // ========================================
  describe('getAtRiskStudents', () => {
    test('should identify students with GPA < 2.0', async () => {
      const mockStudents = [
        { id: 1, student_code: 'SV001', full_name: 'Student A', gpa: 1.8 },
        { id: 2, student_code: 'SV002', full_name: 'Student B', gpa: 1.5 }
      ];

      Student.findAll = jest.fn().mockResolvedValue(mockStudents);

      // Mock failed courses count
      StudentGrade.count = jest.fn()
        .mockResolvedValueOnce(2) // Student 1 has 2 F grades
        .mockResolvedValueOnce(3); // Student 2 has 3 F grades

      const result = await GradeService.getAtRiskStudents();

      expect(result).toHaveLength(2);
      expect(result[0].student_code).toBe('SV001');
      expect(result[0].current_gpa).toBe(1.8);
      expect(result[0].failed_courses).toBe(2);
    });

    test('should filter by semester and year if provided', async () => {
      Student.findAll = jest.fn().mockResolvedValue([]);

      await GradeService.getAtRiskStudents(1, 2024);

      // Should query grades for specific semester
      expect(Student.findAll).toHaveBeenCalled();
    });
  });

  // ========================================
  // getCourseGrades() Tests
  // ========================================
  describe('getCourseGrades', () => {
    test('should return all student grades for a course with statistics', async () => {
      const mockGrades = [
        {
          student: { id: 1, student_code: 'SV001', full_name: 'Student A' },
          midterm_score: 8.0,
          final_score: 9.0,
          overall_score: 8.6,
          grade: 'A'
        },
        {
          student: { id: 2, student_code: 'SV002', full_name: 'Student B' },
          midterm_score: 6.0,
          final_score: 7.0,
          overall_score: 6.6,
          grade: 'C+'
        }
      ];

      StudentGrade.findAll = jest.fn().mockResolvedValue(mockGrades);

      const result = await GradeService.getCourseGrades(101);

      expect(result.students).toHaveLength(2);
      expect(result.statistics.average_score).toBe(7.6); // (8.6 + 6.6) / 2
      expect(result.statistics.highest_score).toBe(8.6);
      expect(result.statistics.lowest_score).toBe(6.6);
      expect(result.statistics.pass_rate).toBe(100); // Both passed
    });

    test('should calculate grade distribution correctly', async () => {
      const mockGrades = [
        { grade: 'A+', overall_score: 9.5, student: {} },
        { grade: 'A', overall_score: 8.8, student: {} },
        { grade: 'A', overall_score: 8.6, student: {} },
        { grade: 'B', overall_score: 7.5, student: {} },
        { grade: 'F', overall_score: 3.0, student: {} }
      ];

      StudentGrade.findAll = jest.fn().mockResolvedValue(mockGrades);

      const result = await GradeService.getCourseGrades(101);

      expect(result.statistics.grade_distribution['A+']).toBe(1);
      expect(result.statistics.grade_distribution['A']).toBe(2);
      expect(result.statistics.grade_distribution['B']).toBe(1);
      expect(result.statistics.grade_distribution['F']).toBe(1);
    });
  });

  // ========================================
  // calculateGradeDistribution() Tests
  // ========================================
  describe('calculateGradeDistribution', () => {
    test('should count each grade correctly', () => {
      const grades = [
        { grade: 'A+' },
        { grade: 'A' },
        { grade: 'A' },
        { grade: 'B+' },
        { grade: 'F' }
      ];

      const distribution = GradeService.calculateGradeDistribution(grades);

      expect(distribution['A+']).toBe(1);
      expect(distribution['A']).toBe(2);
      expect(distribution['B+']).toBe(1);
      expect(distribution['B']).toBe(0);
      expect(distribution['F']).toBe(1);
    });

    test('should return all zeros for empty array', () => {
      const distribution = GradeService.calculateGradeDistribution([]);

      expect(distribution['A+']).toBe(0);
      expect(distribution['A']).toBe(0);
      expect(distribution['F']).toBe(0);
    });
  });

  // ========================================
  // Edge Cases & Error Handling
  // ========================================
  describe('Edge Cases', () => {
    test('should handle null/undefined scores gracefully', async () => {
      StudentGrade.upsert = jest.fn().mockResolvedValue([{}, true]);

      await GradeService.recordGrade(1, 101, 1, 2024, {
        midterm: null,
        final: 8.0
      });

      const calledWith = StudentGrade.upsert.mock.calls[0][0];
      expect(calledWith.overall_score).toBe(8.0); // Only final score
    });

    test('should validate year range (2020-2100)', async () => {
      await expect(
        GradeService.recordGrade(1, 101, 1, 2019, { midterm: 8, final: 9 })
      ).rejects.toThrow('Year must be between 2020 and 2100');

      await expect(
        GradeService.recordGrade(1, 101, 1, 2101, { midterm: 8, final: 9 })
      ).rejects.toThrow('Year must be between 2020 and 2100');
    });
  });
});
