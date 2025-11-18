// backend/src/controllers/student/attendance.controller.js
const Attendance = require('../../models/attendance.model');
const AttendanceRecord = require('../../models/attendanceRecord.model');
const { sequelize } = require('../../config/database');
const logger = require('../../config/logger');

/**
 * Get student's attendance statistics
 * GET /api/student/attendance/stats
 */
exports.getAttendanceStats = async (req, res) => {
  try {
    const studentId = req.user.student_id;

    if (!studentId) {
      return res.status(400).json({
        success: false,
        message: 'Student ID not found in session',
        data: null
      });
    }

    // Try AttendanceRecord table first (newer structure)
    let stats = await AttendanceRecord.findAll({
      where: { student_id: studentId },
      attributes: [
        'status',
        [sequelize.fn('COUNT', sequelize.col('id')), 'count']
      ],
      group: ['status'],
      raw: true
    });

    // If no records in AttendanceRecord, try old Attendance table
    if (stats.length === 0) {
      stats = await Attendance.findAll({
        where: { student_id: studentId },
        attributes: [
          'status',
          [sequelize.fn('COUNT', sequelize.col('id')), 'count']
        ],
        group: ['status'],
        raw: true
      });
    }

    // If still no records, return empty stats
    if (stats.length === 0) {
      return res.status(200).json({
        success: true,
        message: 'No attendance records found',
        data: {
          total: 0,
          present: 0,
          late: 0,
          absent: 0,
          excused: 0,
          attendance_rate: 0,
          details: []
        }
      });
    }

    // Calculate totals
    const total = stats.reduce((sum, s) => sum + parseInt(s.count), 0);
    const present = parseInt(stats.find(s => s.status === 'present')?.count || 0);
    const late = parseInt(stats.find(s => s.status === 'late')?.count || 0);
    const absent = parseInt(stats.find(s => s.status === 'absent')?.count || 0);
    const excused = parseInt(stats.find(s => s.status === 'excused')?.count || 0);

    // Calculate attendance rate (present + late counts as attended)
    const attended = present + late;
    const attendanceRate = total > 0 ? ((attended / total) * 100).toFixed(1) : 0;

    res.status(200).json({
      success: true,
      message: 'Attendance stats retrieved successfully',
      data: {
        total,
        present,
        late,
        absent,
        excused,
        attendance_rate: parseFloat(attendanceRate),
        details: stats.map(s => ({
          status: s.status,
          count: parseInt(s.count)
        }))
      }
    });

  } catch (error) {
    logger.error('Get attendance stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve attendance statistics',
      data: null,
      error: {
        code: 'ATTENDANCE_STATS_ERROR',
        details: [error.message]
      }
    });
  }
};
