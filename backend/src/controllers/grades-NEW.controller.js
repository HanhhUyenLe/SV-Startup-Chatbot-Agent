// ========================================
// GRADES CONTROLLER - UPDATED
// Uses GradeService for all grade operations
// After database optimization (student_grades table)
// ========================================

const GradeService = require('../services/GradeService');
const { Student, Course } = require('../models');
const { Op } = require('sequelize');

/**
 * @route   GET /api/students/grades
 * @desc    Get all grades for authenticated student with filtering
 * @query   semester (optional) - Filter by semester (1, 2, 3)
 * @query   year (optional) - Filter by academic year
 * @query   courseId (optional) - Filter by specific course
 * @access  Private (Student)
 */
exports.getMyGrades = async (req, res) => {
  try {
    const userId = req.user.id;
    const { semester, year, courseId } = req.query;

    // Get student record
    const student = await Student.findOne({ where: { user_id: userId } });
    if (!student) {
      return res.status(404).json({
        success: false,
        error: { code: 'STUDENT_NOT_FOUND', message: 'Student record not found' }
      });
    }

    // Use GradeService to get grades
    const grades = await GradeService.getStudentGrades(
      student.id,
      semester ? parseInt(semester) : null,
      year ? parseInt(year) : null
    );

    // Filter by course if requested
    let filteredGrades = grades;
    if (courseId) {
      filteredGrades = grades.filter(g => g.course_id === parseInt(courseId));
    }

    // Calculate GPA for filtered results
    const gpaData = await GradeService.calculateGPA(
      student.id,
      semester ? parseInt(semester) : null,
      year ? parseInt(year) : null
    );

    // LUÔN tính cumulative GPA (tất cả kỳ học) để hiển thị cho student
    const cumulativeGPAData = await GradeService.calculateGPA(student.id, null, null);

    // Đồng bộ GPA tổng vào bảng students
    await Student.update(
      { gpa: parseFloat(cumulativeGPAData.gpa) || 0 },
      { where: { id: student.id } }
    );

    // Group by semester for better organization
    const semesterMap = {};
    filteredGrades.forEach(grade => {
      const key = `${grade.year}-${grade.semester}`;
      if (!semesterMap[key]) {
        semesterMap[key] = {
          year: grade.year,
          semester: grade.semester,
          semesterDisplay: `HK${grade.semester} - ${grade.year}`,
          courses: [],
          semesterGPA: null,
          semesterCredits: 0
        };
      }
      semesterMap[key].courses.push({
        courseId: grade.course_id,
        courseCode: grade.course?.code,
        courseName: grade.course?.name,
        credits: grade.course?.credits || 0,
        midtermScore: grade.midterm_score,
        finalScore: grade.final_score,
        overallScore: grade.overall_score,
        grade: grade.grade,
        passed: grade.isPassed(),
        gradeColor: grade.getGradeColor()
      });
      semesterMap[key].semesterCredits += (grade.course?.credits || 0);
    });

    // Calculate semester GPAs
    for (const key in semesterMap) {
      const [year, semester] = key.split('-');
      const semesterGPA = await GradeService.calculateGPA(
        student.id,
        parseInt(semester),
        parseInt(year)
      );
      semesterMap[key].semesterGPA = semesterGPA.gpa;
    }

    const semesters = Object.values(semesterMap).sort((a, b) => {
      if (a.year !== b.year) return b.year - a.year;
      return b.semester - a.semester;
    });

    // Calculate statistics
    const totalCourses = filteredGrades.length;
    const passedCourses = filteredGrades.filter(g => g.isPassed()).length;
    const failedCourses = totalCourses - passedCourses;

    res.json({
      success: true,
      message: 'Grades retrieved successfully',
      data: {
        semesters,
        statistics: {
          totalCourses,
          passedCourses,
          failedCourses,
          totalCreditsEarned: cumulativeGPAData.total_credits,
          cumulativeGPA: parseFloat(cumulativeGPAData.gpa)
        },
        totalRecords: totalCourses
      }
    });

  } catch (error) {
    console.error('Get grades error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve grades',
      error: { code: 'GRADES_FETCH_ERROR', details: [error.message] }
    });
  }
};

/**
 * @route   GET /api/students/grades/transcript
 * @desc    Get complete academic transcript with semester GPAs
 * @access  Private (Student)
 */
exports.getTranscript = async (req, res) => {
  try {
    const userId = req.user.id;

    // Get student record
    const student = await Student.findOne({ 
      where: { user_id: userId },
      include: ['major']
    });
    
    if (!student) {
      return res.status(404).json({
        success: false,
        error: { code: 'STUDENT_NOT_FOUND', message: 'Student record not found' }
      });
    }

    // Use GradeService to get transcript
    const transcript = await GradeService.getTranscript(student.id);

    // Calculate overall statistics
    const totalCredits = transcript.reduce((sum, sem) => sum + sem.total_credits, 0);
    const totalGradePoints = transcript.reduce((sum, sem) => 
      sum + (parseFloat(sem.semester_gpa) * sem.total_credits), 0
    );
    const cumulativeGPA = totalCredits > 0 ? (totalGradePoints / totalCredits).toFixed(2) : '0.00';

    // Grade distribution across all semesters
    const allGrades = transcript.flatMap(sem => sem.courses);
    const gradeDistribution = {
      'A+': allGrades.filter(g => g.grade === 'A+').length,
      'A': allGrades.filter(g => g.grade === 'A').length,
      'B+': allGrades.filter(g => g.grade === 'B+').length,
      'B': allGrades.filter(g => g.grade === 'B').length,
      'C+': allGrades.filter(g => g.grade === 'C+').length,
      'C': allGrades.filter(g => g.grade === 'C').length,
      'D+': allGrades.filter(g => g.grade === 'D+').length,
      'D': allGrades.filter(g => g.grade === 'D').length,
      'F': allGrades.filter(g => g.grade === 'F').length
    };

    res.json({
      success: true,
      message: 'Transcript retrieved successfully',
      data: {
        studentInfo: {
          studentCode: student.student_code,
          fullName: student.full_name,
          majorName: student.major?.name,
          enrollmentYear: student.enrollment_year
        },
        transcript: transcript.map(sem => ({
          year: sem.year,
          semester: sem.semester,
          semesterDisplay: `HK${sem.semester} - ${sem.year}`,
          courses: sem.courses.map(c => ({
            courseCode: c.course_code,
            courseName: c.course_name,
            credits: c.credits,
            midtermScore: c.midterm_score,
            finalScore: c.final_score,
            overallScore: c.overall_score,
            grade: c.grade
          })),
          semesterGPA: sem.semester_gpa,
          totalCredits: sem.total_credits
        })),
        summary: {
          totalCourses: allGrades.length,
          totalCreditsEarned: totalCredits,
          cumulativeGPA,
          gradeDistribution
        }
      }
    });

  } catch (error) {
    console.error('Get transcript error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve transcript',
      error: { code: 'TRANSCRIPT_FETCH_ERROR', details: [error.message] }
    });
  }
};

/**
 * @route   GET /api/students/grades/gpa-history
 * @desc    Get GPA progression over all semesters
 * @access  Private (Student)
 */
exports.getGPAHistory = async (req, res) => {
  try {
    const userId = req.user.id;
    
    // Get student record
    const student = await Student.findOne({ where: { user_id: userId } });
    if (!student) {
      return res.status(404).json({
        success: false,
        error: { code: 'STUDENT_NOT_FOUND', message: 'Student record not found' }
      });
    }

    // Get transcript to extract GPA history
    const transcript = await GradeService.getTranscript(student.id);

    // Build GPA history with cumulative calculation
    let cumulativeCredits = 0;
    let cumulativeGradePoints = 0;

    const history = transcript.map(sem => {
      const semesterCredits = sem.total_credits;
      const semesterGPA = parseFloat(sem.semester_gpa);
      const semesterGradePoints = semesterGPA * semesterCredits;

      cumulativeCredits += semesterCredits;
      cumulativeGradePoints += semesterGradePoints;

      const cumulativeGPA = cumulativeCredits > 0 
        ? (cumulativeGradePoints / cumulativeCredits).toFixed(2) 
        : '0.00';

      return {
        year: sem.year,
        semester: sem.semester,
        semesterDisplay: `HK${sem.semester} - ${sem.year}`,
        semesterGPA: sem.semester_gpa,
        cumulativeGPA: parseFloat(cumulativeGPA),
        creditsEarned: semesterCredits,
        totalCreditsToDate: cumulativeCredits
      };
    });

    // Sort by year and semester (oldest first for cumulative calculation)
    history.sort((a, b) => {
      if (a.year !== b.year) return a.year - b.year;
      return a.semester - b.semester;
    });

    // Calculate statistics
    const gpaValues = history.map(h => h.semesterGPA).filter(g => g > 0);
    const currentGPA = history.length > 0 ? history[history.length - 1].cumulativeGPA : 0;
    const highestGPA = gpaValues.length > 0 ? Math.max(...gpaValues.map(parseFloat)).toFixed(2) : '0.00';
    const lowestGPA = gpaValues.length > 0 ? Math.min(...gpaValues.map(parseFloat)).toFixed(2) : '0.00';
    const averageGPA = gpaValues.length > 0 
      ? (gpaValues.reduce((sum, gpa) => sum + parseFloat(gpa), 0) / gpaValues.length).toFixed(2) 
      : '0.00';

    res.json({
      success: true,
      message: 'GPA history retrieved successfully',
      data: {
        history,
        statistics: {
          currentGPA: parseFloat(currentGPA),
          highestSemesterGPA: parseFloat(highestGPA),
          lowestSemesterGPA: parseFloat(lowestGPA),
          averageSemesterGPA: parseFloat(averageGPA),
          totalSemesters: history.length
        }
      }
    });

  } catch (error) {
    console.error('Get GPA history error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve GPA history',
      error: { code: 'GPA_HISTORY_ERROR', details: [error.message] }
    });
  }
};

/**
 * @route   GET /api/students/grades/semester/:semester
 * @desc    Get grades for specific semester and year
 * @param   semester - Semester number (1, 2, 3)
 * @query   year - Academic year (required, e.g., 2024)
 * @access  Private (Student)
 */
exports.getGradesBySemester = async (req, res) => {
  try {
    const userId = req.user.id;
    const semester = parseInt(req.params.semester);
    const year = parseInt(req.query.year);

    // Validate semester
    if (![1, 2, 3].includes(semester)) {
      return res.status(400).json({
        success: false,
        error: { code: 'INVALID_SEMESTER', message: 'Semester must be 1, 2, or 3' }
      });
    }

    // Validate year
    if (!year || year < 2020 || year > 2100) {
      return res.status(400).json({
        success: false,
        error: { code: 'INVALID_YEAR', message: 'Year is required and must be between 2020-2100' }
      });
    }

    // Get student record
    const student = await Student.findOne({ where: { user_id: userId } });
    if (!student) {
      return res.status(404).json({
        success: false,
        error: { code: 'STUDENT_NOT_FOUND', message: 'Student record not found' }
      });
    }

    // Use GradeService to get semester grades
    const grades = await GradeService.getStudentGrades(student.id, semester, year);

    // Calculate semester GPA
    const gpaData = await GradeService.calculateGPA(student.id, semester, year);

    // Format course data
    const courses = grades.map(grade => ({
      courseId: grade.course_id,
      courseCode: grade.course?.code,
      courseName: grade.course?.name,
      credits: grade.course?.credits || 0,
      midtermScore: grade.midterm_score,
      finalScore: grade.final_score,
      overallScore: grade.overall_score,
      grade: grade.grade,
      passed: grade.isPassed(),
      gradeColor: grade.getGradeColor()
    }));

    res.json({
      success: true,
      message: 'Semester grades retrieved successfully',
      data: {
        semester,
        year,
        semesterDisplay: `HK${semester} - ${year}`,
        courses,
        statistics: {
          totalCourses: courses.length,
          semesterGPA: parseFloat(gpaData.gpa),
          totalCredits: gpaData.total_credits,
          passedCourses: courses.filter(c => c.passed).length,
          failedCourses: courses.filter(c => !c.passed).length
        }
      }
    });

  } catch (error) {
    console.error('Get semester grades error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve semester grades',
      error: { code: 'SEMESTER_GRADES_ERROR', details: [error.message] }
    });
  }
};

/**
 * @route   GET /api/students/grades/statistics
 * @desc    Get grade distribution and performance statistics
 * @access  Private (Student)
 */
exports.getGradeStatistics = async (req, res) => {
  try {
    const userId = req.user.id;
    
    // Get student record
    const student = await Student.findOne({ where: { user_id: userId } });
    if (!student) {
      return res.status(404).json({
        success: false,
        error: { code: 'STUDENT_NOT_FOUND', message: 'Student record not found' }
      });
    }

    // Get all grades
    const grades = await GradeService.getStudentGrades(student.id);

    // Calculate grade distribution
    const gradeDistribution = {
      'A+': grades.filter(g => g.grade === 'A+').length,
      'A': grades.filter(g => g.grade === 'A').length,
      'B+': grades.filter(g => g.grade === 'B+').length,
      'B': grades.filter(g => g.grade === 'B').length,
      'C+': grades.filter(g => g.grade === 'C+').length,
      'C': grades.filter(g => g.grade === 'C').length,
      'D+': grades.filter(g => g.grade === 'D+').length,
      'D': grades.filter(g => g.grade === 'D').length,
      'F': grades.filter(g => g.grade === 'F').length
    };

    // Calculate overall GPA
    const gpaData = await GradeService.calculateGPA(student.id);

    // Calculate statistics
    const totalCourses = grades.length;
    const passedCourses = grades.filter(g => g.isPassed()).length;
    const failedCourses = totalCourses - passedCourses;
    const passRate = totalCourses > 0 ? ((passedCourses / totalCourses) * 100).toFixed(1) : '0.0';

    // Score distribution
    const scores = grades.map(g => g.overall_score).filter(s => s !== null);
    const averageScore = scores.length > 0 
      ? (scores.reduce((sum, s) => sum + s, 0) / scores.length).toFixed(2) 
      : '0.00';
    const highestScore = scores.length > 0 ? Math.max(...scores).toFixed(2) : '0.00';
    const lowestScore = scores.length > 0 ? Math.min(...scores).toFixed(2) : '0.00';

    res.json({
      success: true,
      message: 'Grade statistics retrieved successfully',
      data: {
        gradeDistribution,
        performance: {
          totalCourses,
          passedCourses,
          failedCourses,
          passRate: parseFloat(passRate),
          cumulativeGPA: parseFloat(gpaData.gpa),
          totalCredits: gpaData.total_credits
        },
        scoreStatistics: {
          averageScore: parseFloat(averageScore),
          highestScore: parseFloat(highestScore),
          lowestScore: parseFloat(lowestScore)
        }
      }
    });

  } catch (error) {
    console.error('Get grade statistics error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve grade statistics',
      error: { code: 'GRADE_STATS_ERROR', details: [error.message] }
    });
  }
};

/**
 * @route   POST /api/grades
 * @desc    Record new grade for a student (Admin/Instructor only)
 * @body    studentId, courseId, semester, year, midtermScore, finalScore
 * @access  Private (Admin/Instructor)
 */
exports.recordGrade = async (req, res) => {
  try {
    const { studentId, courseId, semester, year, midtermScore, finalScore } = req.body;

    // Validate required fields
    if (!studentId || !courseId || !semester || !year) {
      return res.status(400).json({
        success: false,
        error: { code: 'MISSING_FIELDS', message: 'studentId, courseId, semester, and year are required' }
      });
    }

    // Validate at least one score
    if (midtermScore === null && finalScore === null) {
      return res.status(400).json({
        success: false,
        error: { code: 'NO_SCORES', message: 'At least one score (midterm or final) is required' }
      });
    }

    // Use GradeService to record grade
    const grade = await GradeService.recordGrade(
      studentId,
      courseId,
      semester,
      year,
      { midterm: midtermScore, final: finalScore }
    );

    res.status(201).json({
      success: true,
      message: 'Grade recorded successfully',
      data: {
        studentId: grade.student_id,
        courseId: grade.course_id,
        semester: grade.semester,
        year: grade.year,
        midtermScore: grade.midterm_score,
        finalScore: grade.final_score,
        overallScore: grade.overall_score,
        grade: grade.grade
      }
    });

  } catch (error) {
    console.error('Record grade error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to record grade',
      error: { code: 'GRADE_RECORD_ERROR', details: [error.message] }
    });
  }
};

/**
 * @route   GET /api/grades/course/:courseId
 * @desc    Get all student grades for a specific course (Instructor only)
 * @param   courseId - Course ID
 * @query   semester - Semester number (optional)
 * @query   year - Academic year (optional)
 * @access  Private (Instructor/Admin)
 */
exports.getCourseGrades = async (req, res) => {
  try {
    const courseId = parseInt(req.params.courseId);
    const semester = req.query.semester ? parseInt(req.query.semester) : null;
    const year = req.query.year ? parseInt(req.query.year) : null;

    // Use GradeService to get course grades
    const result = await GradeService.getCourseGrades(courseId, semester, year);

    res.json({
      success: true,
      message: 'Course grades retrieved successfully',
      data: {
        courseId,
        semester,
        year,
        students: result.students.map(s => ({
          studentId: s.student_id,
          studentCode: s.student_code,
          studentName: s.student_name,
          midtermScore: s.midterm_score,
          finalScore: s.final_score,
          overallScore: s.overall_score,
          grade: s.grade,
          passed: s.overall_score >= 4.0
        })),
        statistics: result.statistics,
        totalStudents: result.students.length
      }
    });

  } catch (error) {
    console.error('Get course grades error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve course grades',
      error: { code: 'COURSE_GRADES_ERROR', details: [error.message] }
    });
  }
};

/**
 * @route   GET /api/grades/at-risk
 * @desc    Get list of at-risk students (GPA < 2.0 or F grades)
 * @query   semester - Filter by semester (optional)
 * @query   year - Filter by year (optional)
 * @access  Private (Admin/Academic Advisor)
 */
exports.getAtRiskStudents = async (req, res) => {
  try {
    const semester = req.query.semester ? parseInt(req.query.semester) : null;
    const year = req.query.year ? parseInt(req.query.year) : null;

    // Use GradeService to identify at-risk students
    const atRiskStudents = await GradeService.getAtRiskStudents(semester, year);

    res.json({
      success: true,
      message: 'At-risk students retrieved successfully',
      data: {
        students: atRiskStudents.map(s => ({
          studentId: s.student_id,
          studentCode: s.student_code,
          studentName: s.student_name,
          currentGPA: s.current_gpa,
          failedCourses: s.failed_courses,
          riskLevel: s.current_gpa < 1.5 ? 'HIGH' : s.current_gpa < 2.0 ? 'MEDIUM' : 'LOW'
        })),
        totalAtRisk: atRiskStudents.length,
        filters: { semester, year }
      }
    });

  } catch (error) {
    console.error('Get at-risk students error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve at-risk students',
      error: { code: 'AT_RISK_FETCH_ERROR', details: [error.message] }
    });
  }
};

module.exports = exports;
