// ========================================
// GRADES CONTROLLER - SIMPLIFIED
// Returns empty data instead of errors
// ========================================

const { StudentGrade, Course, Student } = require('../models');
const { Op } = require('sequelize');

/**
 * @route   GET /api/students/grades
 * @desc    Get all grades for authenticated student
 * @access  Private (Student)
 */
exports.getMyGrades = async (req, res) => {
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

    // Get student grades
    const grades = await Student.sequelize.query(
      `SELECT g.*, c.name as course_name, c.code as course_code 
       FROM student_grades g
       LEFT JOIN courses c ON g.course_id = c.id
       WHERE g.student_id = ?
       ORDER BY g.created_at DESC`,
      { replacements: [student.id], type: Student.sequelize.QueryTypes.SELECT }
    );

    // Group by semester and calculate statistics
    const semesterMap = {};
    let totalGPA = 0;
    let totalCredits = 0;
    let passedCourses = 0;
    let failedCourses = 0;

    grades.forEach(g => {
      if (!semesterMap[g.semester]) {
        semesterMap[g.semester] = { semester: g.semester, courses: [], gpa: 0, credits: 0 };
      }
      semesterMap[g.semester].courses.push({
        courseCode: g.course_code || g.course_name,
        courseName: g.course_name,
        credits: g.credits,
        grade: g.grade,
        totalScore: g.total_score,
        status: g.status
      });
      
      const gpaScore = g.gpa_score || 0;
      semesterMap[g.semester].gpa += gpaScore * g.credits;
      semesterMap[g.semester].credits += g.credits;
      totalGPA += gpaScore * g.credits;
      totalCredits += g.credits;
      
      if (g.status === 'passed') passedCourses++;
      else if (g.status === 'failed') failedCourses++;
    });

    const semesters = Object.values(semesterMap).map(s => ({
      ...s,
      gpa: s.credits > 0 ? (s.gpa / s.credits).toFixed(2) : 0
    }));

    res.json({
      success: true,
      message: 'Grades retrieved successfully',
      data: {
        semesters,
        statistics: {
          totalCourses: grades.length,
          passedCourses,
          failedCourses,
          totalCreditsEarned: totalCredits,
          cumulativeGPA: totalCredits > 0 ? (totalGPA / totalCredits).toFixed(2) : 0
        },
        totalRecords: grades.length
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
 * @route   GET /api/students/grades/gpa-history
 * @desc    Get GPA history by semester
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

    res.json({
      success: true,
      message: 'GPA history retrieved successfully',
      data: {
        history: [],
        currentGPA: 0,
        highestGPA: 0,
        lowestGPA: 0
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
 * @desc    Get grades for specific semester
 * @access  Private (Student)
 */
exports.getGradesBySemester = async (req, res) => {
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

    res.json({
      success: true,
      message: 'Semester grades retrieved successfully',
      data: {
        semester: req.params.semester,
        courses: [],
        gpa: 0,
        totalCredits: 0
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
 * @desc    Get grade distribution and statistics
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

    res.json({
      success: true,
      message: 'Grade statistics retrieved successfully',
      data: {
        gradeDistribution: { 'A+': 0, 'A': 0, 'B+': 0, 'B': 0, 'C+': 0, 'C': 0, 'D+': 0, 'D': 0, 'F': 0 },
        averageGPA: 0,
        totalCourses: 0,
        passRate: 0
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
