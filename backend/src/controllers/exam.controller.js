// ========================================
// EXAM SCHEDULE CONTROLLER
// Student exam schedule viewing and notifications
// ========================================

const { Exam, Course, Student, Enrollment, sequelize } = require('../models');
const { Op } = require('sequelize');
const logger = require('../config/logger');

/**
 * @route   GET /api/students/exams
 * @desc    Get all exams for authenticated student
 * @query   semester, year, upcoming
 * @access  Private (Student)
 */
exports.getMyExams = async (req, res) => {
  try {
    const userId = req.user.id;
    const { semester, year, upcoming } = req.query;
    
    // Get student record
    const student = await Student.findOne({ where: { user_id: userId } });
    if (!student) {
      return res.status(404).json({
        success: false,
        error: { code: 'STUDENT_NOT_FOUND', message: 'Student record not found' }
      });
    }

    // Get student's enrolled courses
    const enrollments = await Enrollment.findAll({
      where: { student_id: student.id },
      attributes: ['course_id']
    });

    const courseIds = enrollments.map(e => e.course_id);
    
    if (courseIds.length === 0) {
      return res.json({
        success: true,
        message: 'No enrolled courses found',
        data: {
          all: [],
          today: [],
          upcoming: [],
          past: [],
          totalExams: 0,
          upcomingCount: 0,
          todayCount: 0
        }
      });
    }

    // Build WHERE clause for exams
    const where = { 
      course_id: { [Op.in]: courseIds }
    };
    if (semester) where.semester = semester;
    if (year) where.academic_year = year;

    // If upcoming=true, only show future exams
    if (upcoming === 'true') {
      where.exam_date = { [Op.gte]: new Date() };
    }

    // Get exam schedules for enrolled courses
    const exams = await Exam.findAll({
      where,
      include: [
        {
          model: Course,
          as: 'course',
          attributes: ['id', 'code', 'name', 'credits']
        }
      ],
      order: [['exam_date', 'ASC'], ['exam_time', 'ASC']]
    });

    // Categorize exams
    const now = new Date();
    const upcomingExams = [];
    const pastExams = [];
    const todayExams = [];

    exams.forEach(exam => {
      const examDate = new Date(exam.exam_date);
      const isToday = examDate.toDateString() === now.toDateString();
      const isPast = examDate < now && !isToday;

      if (isToday) {
        todayExams.push(exam);
      } else if (isPast) {
        pastExams.push(exam);
      } else {
        upcomingExams.push(exam);
      }
    });

    res.json({
      success: true,
      message: 'Exam schedule retrieved successfully',
      data: {
        all: exams,
        today: todayExams,
        upcoming: upcomingExams,
        past: pastExams,
        totalExams: exams.length,
        upcomingCount: upcomingExams.length,
        todayCount: todayExams.length
      }
    });

  } catch (error) {
    logger.error('Get my exams error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve exam schedule',
      error: {
        code: 'EXAMS_FETCH_ERROR',
        details: [error.message]
      }
    });
  }
};

/**
 * @route   GET /api/students/exams/upcoming
 * @desc    Get upcoming exams (next 30 days)
 * @access  Private (Student)
 */
exports.getUpcomingExams = async (req, res) => {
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

    // Get student's enrolled courses
    const enrollments = await Enrollment.findAll({
      where: { student_id: student.id },
      attributes: ['course_id']
    });

    const courseIds = enrollments.map(e => e.course_id);
    if (courseIds.length === 0) {
      return res.json({
        success: true,
        message: 'No enrolled courses found',
        data: { exams: [], totalUpcoming: 0, urgentExams: 0 }
      });
    }

    const now = new Date();
    const thirtyDaysLater = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

    const exams = await Exam.findAll({
      where: {
        course_id: { [Op.in]: courseIds },
        exam_date: {
          [Op.between]: [now, thirtyDaysLater]
        }
      },
      include: [
        {
          model: Course,
          as: 'course',
          attributes: ['id', 'code', 'name', 'credits']
        }
      ],
      order: [['exam_date', 'ASC'], ['exam_time', 'ASC']]
    });

    // Calculate days until each exam
    const examsWithCountdown = exams.map(exam => {
      const examDate = new Date(exam.exam_date);
      const daysUntil = Math.ceil((examDate - now) / (1000 * 60 * 60 * 24));
      
      return {
        ...exam.toJSON(),
        daysUntil,
        isUrgent: daysUntil <= 7,
        isToday: daysUntil === 0
      };
    });

    res.json({
      success: true,
      message: 'Upcoming exams retrieved successfully',
      data: {
        exams: examsWithCountdown,
        totalUpcoming: exams.length,
        urgentExams: examsWithCountdown.filter(e => e.isUrgent).length
      }
    });

  } catch (error) {
    logger.error('Get upcoming exams error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve upcoming exams',
      error: {
        code: 'UPCOMING_EXAMS_ERROR',
        details: [error.message]
      }
    });
  }
};

/**
 * @route   GET /api/students/exams/semester/:semester
 * @desc    Get exams for specific semester
 * @param   semester - Semester number (1, 2, 3)
 * @query   year - Academic year (e.g., 2024)
 * @access  Private (Student)
 */
exports.getExamsBySemester = async (req, res) => {
  try {
    const userId = req.user.id;
    const { semester } = req.params;
    const { year } = req.query;
    
    // Get student record
    const student = await Student.findOne({ where: { user_id: userId } });
    if (!student) {
      return res.status(404).json({
        success: false,
        error: { code: 'STUDENT_NOT_FOUND', message: 'Student record not found' }
      });
    }

    // Get student's enrolled courses
    const enrollments = await Enrollment.findAll({
      where: { student_id: student.id },
      attributes: ['course_id']
    });

    const courseIds = enrollments.map(e => e.course_id);
    if (courseIds.length === 0) {
      return res.json({
        success: true,
        message: `No enrolled courses found for semester ${semester}`,
        data: { semester, year: year || 'all', exams: [], totalExams: 0 }
      });
    }

    const where = {
      course_id: { [Op.in]: courseIds },
      semester: semester
    };
    if (year) where.academic_year = year;

    const exams = await Exam.findAll({
      where,
      include: [
        {
          model: Course,
          as: 'course',
          attributes: ['id', 'code', 'name', 'credits']
        }
      ],
      order: [['exam_date', 'ASC'], ['exam_time', 'ASC']]
    });

    res.json({
      success: true,
      message: `Exams for semester ${semester} retrieved successfully`,
      data: {
        semester,
        year: year || 'all',
        exams,
        totalExams: exams.length
      }
    });

  } catch (error) {
    logger.error('Get exams by semester error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve semester exams',
      error: {
        code: 'SEMESTER_EXAMS_ERROR',
        details: [error.message]
      }
    });
  }
};

/**
 * @route   GET /api/students/exams/calendar
 * @desc    Get exam calendar (grouped by month)
 * @query   year - Academic year (default: current year)
 * @access  Private (Student)
 */
exports.getExamCalendar = async (req, res) => {
  try {
    const userId = req.user.id;
    const { year } = req.query;
    const currentYear = year || new Date().getFullYear();
    
    // Get student record
    const student = await Student.findOne({ where: { user_id: userId } });
    if (!student) {
      return res.status(404).json({
        success: false,
        error: { code: 'STUDENT_NOT_FOUND', message: 'Student record not found' }
      });
    }

    // Get student's enrolled courses
    const enrollments = await Enrollment.findAll({
      where: { student_id: student.id },
      attributes: ['course_id']
    });

    const courseIds = enrollments.map(e => e.course_id);
    if (courseIds.length === 0) {
      return res.json({
        success: true,
        message: 'No enrolled courses found',
        data: { year: currentYear, calendar: [], totalMonthsWithExams: 0, totalExams: 0 }
      });
    }

    const exams = await Exam.findAll({
      where: {
        course_id: { [Op.in]: courseIds },
        academic_year: currentYear
      },
      include: [
        {
          model: Course,
          as: 'course',
          attributes: ['id', 'code', 'name', 'credits']
        }
      ],
      order: [['exam_date', 'ASC']]
    });

    // Group by month
    const calendar = {};
    exams.forEach(exam => {
      const examDate = new Date(exam.exam_date);
      const monthKey = `${examDate.getFullYear()}-${String(examDate.getMonth() + 1).padStart(2, '0')}`;
      
      if (!calendar[monthKey]) {
        calendar[monthKey] = {
          month: examDate.getMonth() + 1,
          year: examDate.getFullYear(),
          monthName: examDate.toLocaleString('vi-VN', { month: 'long' }),
          exams: []
        };
      }
      
      calendar[monthKey].exams.push(exam);
    });

    res.json({
      success: true,
      message: 'Exam calendar retrieved successfully',
      data: {
        year: currentYear,
        calendar: Object.values(calendar),
        totalMonthsWithExams: Object.keys(calendar).length,
        totalExams: exams.length
      }
    });

  } catch (error) {
    logger.error('Get exam calendar error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve exam calendar',
      error: {
        code: 'EXAM_CALENDAR_ERROR',
        details: [error.message]
      }
    });
  }
};

/**
 * @route   GET /api/students/exams/conflicts
 * @desc    Check for exam conflicts (same day exams)
 * @query   semester, year
 * @access  Private (Student)
 */
exports.checkExamConflicts = async (req, res) => {
  try {
    const userId = req.user.id;
    const { semester, year } = req.query;
    
    // Get student record
    const student = await Student.findOne({ where: { user_id: userId } });
    if (!student) {
      return res.status(404).json({
        success: false,
        error: { code: 'STUDENT_NOT_FOUND', message: 'Student record not found' }
      });
    }

    // Get student's enrolled courses
    const enrollments = await Enrollment.findAll({
      where: { student_id: student.id },
      attributes: ['course_id']
    });

    const courseIds = enrollments.map(e => e.course_id);
    if (courseIds.length === 0) {
      return res.json({
        success: true,
        message: 'No enrolled courses found',
        data: { hasConflicts: false, conflictCount: 0, conflicts: [], totalExamsChecked: 0 }
      });
    }

    const where = { course_id: { [Op.in]: courseIds } };
    if (semester) where.semester = semester;
    if (year) where.academic_year = year;

    const exams = await Exam.findAll({
      where,
      include: [
        {
          model: Course,
          as: 'course',
          attributes: ['id', 'code', 'name']
        }
      ],
      order: [['exam_date', 'ASC'], ['exam_time', 'ASC']]
    });

    // Group by date to find conflicts
    const dateGroups = {};
    exams.forEach(exam => {
      // exam_date is already a string (DATEONLY format: 'YYYY-MM-DD')
      const dateKey = typeof exam.exam_date === 'string' 
        ? exam.exam_date 
        : exam.exam_date.toISOString().split('T')[0];
      if (!dateGroups[dateKey]) {
        dateGroups[dateKey] = [];
      }
      dateGroups[dateKey].push(exam);
    });

    // Find days with multiple exams
    const conflicts = [];
    Object.entries(dateGroups).forEach(([date, examsOnDate]) => {
      if (examsOnDate.length > 1) {
        conflicts.push({
          date,
          examCount: examsOnDate.length,
          exams: examsOnDate.map(e => ({
            id: e.id,
            courseCode: e.course.code,
            courseName: e.course.name,
            startTime: e.exam_time,
            duration: e.duration,
            room: e.room
          }))
        });
      }
    });

    res.json({
      success: true,
      message: conflicts.length > 0 
        ? `Found ${conflicts.length} exam conflict(s)` 
        : 'No exam conflicts detected',
      data: {
        hasConflicts: conflicts.length > 0,
        conflictCount: conflicts.length,
        conflicts,
        totalExamsChecked: exams.length
      }
    });

  } catch (error) {
    logger.error('Check exam conflicts error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to check exam conflicts',
      error: {
        code: 'EXAM_CONFLICT_CHECK_ERROR',
        details: [error.message]
      }
    });
  }
};

/**
 * @route   GET /api/students/exams/statistics
 * @desc    Get exam statistics summary
 * @query   semester, year
 * @access  Private (Student)
 */
exports.getExamStatistics = async (req, res) => {
  try {
    const userId = req.user.id;
    const { semester, year } = req.query;
    
    // Get student record
    const student = await Student.findOne({ where: { user_id: userId } });
    if (!student) {
      return res.status(404).json({
        success: false,
        error: { code: 'STUDENT_NOT_FOUND', message: 'Student record not found' }
      });
    }

    // Get student's enrolled courses
    const enrollments = await Enrollment.findAll({
      where: { student_id: student.id },
      attributes: ['course_id']
    });

    const courseIds = enrollments.map(e => e.course_id);
    if (courseIds.length === 0) {
      return res.json({
        success: true,
        message: 'No enrolled courses found',
        data: {
          totalExams: 0,
          completedExams: 0,
          upcomingExams: 0,
          completionRate: 0,
          examsByMonth: {},
          examsByType: {},
          semester: semester || 'all',
          year: year || 'all'
        }
      });
    }

    const where = { course_id: { [Op.in]: courseIds } };
    if (semester) where.semester = semester;
    if (year) where.academic_year = year;

    const exams = await Exam.findAll({ where });

    const now = new Date();
    let totalExams = exams.length;
    let completedExams = 0;
    let upcomingExams = 0;
    let examsByMonth = {};
    let examsByType = {};

    exams.forEach(exam => {
      const examDate = new Date(exam.exam_date);
      
      // Count by status
      if (examDate < now) {
        completedExams++;
      } else {
        upcomingExams++;
      }

      // Count by month
      const monthKey = examDate.toLocaleString('vi-VN', { month: 'long', year: 'numeric' });
      examsByMonth[monthKey] = (examsByMonth[monthKey] || 0) + 1;

      // Count by type
      const examType = exam.exam_type || 'regular';
      examsByType[examType] = (examsByType[examType] || 0) + 1;
    });

    res.json({
      success: true,
      message: 'Exam statistics retrieved successfully',
      data: {
        totalExams,
        completedExams,
        upcomingExams,
        completionRate: totalExams > 0 ? ((completedExams / totalExams) * 100).toFixed(1) : 0,
        examsByMonth,
        examsByType,
        semester: semester || 'all',
        year: year || 'all'
      }
    });

  } catch (error) {
    logger.error('Get exam statistics error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve exam statistics',
      error: {
        code: 'EXAM_STATS_ERROR',
        details: [error.message]
      }
    });
  }
};

module.exports = exports;
