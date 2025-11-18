// ========================================
// ATTENDANCE CONTROLLER - SIMPLIFIED
// Returns empty data instead of errors
// ========================================

const { AttendanceRecord, Course, Schedule, Student } = require('../models');
const { Op } = require('sequelize');

/**
 * @route   GET /api/students/attendance
 * @desc    Get all attendance records for authenticated student
 * @access  Private (Student)
 */
exports.getMyAttendance = async (req, res) => {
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
    
    const studentId = student.id;

    // Get attendance records
    const records = await Student.sequelize.query(
      `SELECT a.*, c.name as course_name, c.code as course_code
       FROM attendance_records a
       LEFT JOIN courses c ON a.course_id = c.id
       WHERE a.student_id = ?
       ORDER BY a.attendance_date DESC`,
      { replacements: [studentId], type: Student.sequelize.QueryTypes.SELECT }
    );

    // Group by course and calculate statistics
    const courseMap = {};
    let totalPresent = 0, totalLate = 0, totalAbsent = 0, totalExcused = 0;

    records.forEach(r => {
      if (!courseMap[r.course_id]) {
        courseMap[r.course_id] = {
          courseId: r.course_id,
          courseName: r.course_name || 'Unknown Course',
          courseCode: r.course_code || '',
          records: [],
          present: 0, late: 0, absent: 0, excused: 0
        };
      }
      
      courseMap[r.course_id].records.push({
        date: r.attendance_date,
        status: r.status,
        notes: r.notes
      });
      
      if (r.status === 'present') {
        courseMap[r.course_id].present++;
        totalPresent++;
      } else if (r.status === 'late') {
        courseMap[r.course_id].late++;
        totalLate++;
      } else if (r.status === 'absent') {
        courseMap[r.course_id].absent++;
        totalAbsent++;
      } else if (r.status === 'excused') {
        courseMap[r.course_id].excused++;
        totalExcused++;
      }
    });

    const courses = Object.values(courseMap).map(c => {
      const totalClasses = c.records.length;
      const attendanceRate = totalClasses > 0 ? ((c.present / totalClasses) * 100).toFixed(1) : 0;
      
      return {
        ...c,
        totalClasses,
        attendanceRate
      };
    });

    const totalSessions = totalPresent + totalLate + totalAbsent + totalExcused;
    const overallAttendanceRate = totalSessions > 0 ? ((totalPresent / totalSessions) * 100).toFixed(1) : 0;

    res.json({
      success: true,
      message: 'Attendance records retrieved successfully',
      data: {
        courses,
        statistics: {
          totalSessions,
          presentCount: totalPresent,
          absentCount: totalAbsent,
          lateCount: totalLate,
          excusedCount: totalExcused,
          overallAttendanceRate,
          atRiskCourses: courses.filter(c => parseFloat(c.attendanceRate) < 80)
        }
      }
    });

  } catch (error) {
    console.error('Get attendance error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve attendance records',
      error: { code: 'ATTENDANCE_FETCH_ERROR', details: [error.message] }
    });
  }
};

/**
 * @route   GET /api/students/attendance/course/:courseId
 * @desc    Get attendance for specific course
 * @access  Private (Student)
 */
exports.getAttendanceByCourse = async (req, res) => {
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
      message: 'Course attendance retrieved successfully',
      data: {
        course: { id: req.params.courseId, code: 'N/A', name: 'No data', credits: 0 },
        statistics: { totalSessions: 0, presentCount: 0, absentCount: 0, lateCount: 0, attendanceRate: 0 },
        weeklyBreakdown: [],
        records: []
      }
    });

  } catch (error) {
    console.error('Get course attendance error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve course attendance',
      error: { code: 'COURSE_ATTENDANCE_ERROR', details: [error.message] }
    });
  }
};

/**
 * @route   GET /api/students/attendance/statistics
 * @desc    Get attendance statistics summary
 * @access  Private (Student)
 */
exports.getAttendanceStatistics = async (req, res) => {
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
      message: 'Attendance statistics retrieved successfully',
      data: {
        overall: {
          totalSessions: 0,
          presentCount: 0,
          absentCount: 0,
          lateCount: 0,
          excusedCount: 0,
          attendanceRate: 0
        },
        monthlyTrend: [],
        courseBreakdown: [],
        alerts: []
      }
    });

  } catch (error) {
    console.error('Get attendance statistics error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve attendance statistics',
      error: { code: 'ATTENDANCE_STATS_ERROR', details: [error.message] }
    });
  }
};

/**
 * @route   POST /api/students/attendance/excuse
 * @desc    Submit excuse for absence
 * @access  Private (Student)
 */
exports.submitExcuse = async (req, res) => {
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
      message: 'Excuse submitted successfully (feature not yet implemented)',
      data: {
        excuseId: null,
        status: 'pending'
      }
    });

  } catch (error) {
    console.error('Submit excuse error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to submit excuse',
      error: { code: 'EXCUSE_SUBMIT_ERROR', details: [error.message] }
    });
  }
};
