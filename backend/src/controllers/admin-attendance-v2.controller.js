/**
 * ============================================================
 * ADMIN ATTENDANCE CONTROLLER
 * ============================================================
 * 
 * Admin quản lý và xem tổng quan chuyên cần toàn hệ thống
 */

const AttendanceService = require('../services/AttendanceService');
const { Student, Course, sequelize } = require('../models');
const logger = require('../config/logger');
const { Op } = require('sequelize');

/**
 * @route   GET /api/admin/attendance/student/:studentId
 * @desc    Xem tổng quan chuyên cần của một sinh viên (Admin view)
 * @access  Private (Admin)
 */
exports.getStudentAttendance = async (req, res) => {
  try {
    const { studentId } = req.params;

    const student = await Student.findByPk(studentId);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy sinh viên',
        error: { code: 'STUDENT_NOT_FOUND' }
      });
    }

    const summary = await AttendanceService.getAttendanceSummary(studentId);
    const warnings = await AttendanceService.checkAttendanceWarnings(studentId);

    logger.info(`[Admin] Got attendance for student=${studentId}, rate=${summary.overall_attendance_rate}%`);

    res.json({
      success: true,
      message: 'Thông tin chuyên cần đã được tải',
      data: {
        student_id: studentId,
        student_code: student.student_code,
        summary,
        warnings
      }
    });

  } catch (error) {
    logger.error('[Admin] Error getting student attendance:', error);
    res.status(500).json({
      success: false,
      message: 'Không thể tải thông tin chuyên cần',
      error: { 
        code: 'ATTENDANCE_FETCH_ERROR',
        details: [error.message]
      }
    });
  }
};

/**
 * @route   GET /api/admin/attendance/at-risk
 * @desc    Lấy danh sách sinh viên có nguy cơ cấm thi do chuyên cần
 * @access  Private (Admin)
 */
exports.getAtRiskStudents = async (req, res) => {
  try {
    const { threshold = 80, use_new_table } = req.query;
    const useNewTable = use_new_table === 'true';

    let atRiskStudents;

    if (useNewTable) {
      atRiskStudents = await sequelize.query(
        `SELECT 
           s.id as student_id,
           s.student_code,
           u.full_name,
           u.email,
           c.code as course_code,
           c.name as course_name,
           COUNT(*) as total_sessions,
           SUM(CASE WHEN ar.status IN ('present','late') THEN 1 ELSE 0 END) as attended,
           ROUND(SUM(CASE WHEN ar.status IN ('present','late') THEN 1 ELSE 0 END) / COUNT(*) * 100, 1) as attendance_rate
         FROM students s
         JOIN users u ON s.user_id = u.id
         JOIN attendance_records ar ON s.id = ar.student_id
         JOIN courses c ON ar.course_id = c.id
         GROUP BY s.id, s.student_code, u.full_name, u.email, c.code, c.name
         HAVING attendance_rate < :threshold
         ORDER BY attendance_rate ASC`,
        {
          replacements: { threshold: parseFloat(threshold) },
          type: sequelize.QueryTypes.SELECT
        }
      );
    } else {
      atRiskStudents = await sequelize.query(
        `SELECT 
           s.id as student_id,
           s.student_code,
           u.full_name,
           u.email,
           c.code as course_code,
           c.name as course_name,
           COUNT(*) as total_sessions,
           SUM(CASE WHEN a.status IN ('present','late') THEN 1 ELSE 0 END) as attended,
           ROUND(SUM(CASE WHEN a.status IN ('present','late') THEN 1 ELSE 0 END) / COUNT(*) * 100, 1) as attendance_rate
         FROM students s
         JOIN users u ON s.user_id = u.id
         JOIN attendance a ON s.id = a.student_id
         JOIN schedules sch ON a.schedule_id = sch.id
         JOIN courses c ON sch.course_id = c.id
         GROUP BY s.id, s.student_code, u.full_name, u.email, c.code, c.name
         HAVING attendance_rate < :threshold
         ORDER BY attendance_rate ASC`,
        {
          replacements: { threshold: parseFloat(threshold) },
          type: sequelize.QueryTypes.SELECT
        }
      );
    }

    const students = atRiskStudents.map(row => ({
      student_id: row.student_id,
      student_code: row.student_code,
      full_name: row.full_name,
      email: row.email,
      course_code: row.course_code,
      course_name: row.course_name,
      total_sessions: Number(row.total_sessions),
      attended: Number(row.attended),
      attendance_rate: parseFloat(row.attendance_rate),
      status: row.attendance_rate < 70 ? 'critical' : 'warning'
    }));

    logger.info(`[Admin] Found ${students.length} at-risk students (threshold=${threshold}%)`);

    res.json({
      success: true,
      message: `Tìm thấy ${students.length} sinh viên có chuyên cần dưới ${threshold}%`,
      data: {
        threshold: parseFloat(threshold),
        total_at_risk: students.length,
        critical: students.filter(s => s.status === 'critical').length,
        warning: students.filter(s => s.status === 'warning').length,
        students
      }
    });

  } catch (error) {
    logger.error('[Admin] Error getting at-risk students:', error);
    res.status(500).json({
      success: false,
      message: 'Không thể tải danh sách sinh viên nguy cơ',
      error: { 
        code: 'AT_RISK_FETCH_ERROR',
        details: [error.message]
      }
    });
  }
};

/**
 * @route   GET /api/admin/attendance/statistics
 * @desc    Thống kê chuyên cần toàn hệ thống
 * @access  Private (Admin)
 */
exports.getAttendanceStatistics = async (req, res) => {
  try {
    const { semester, year, use_new_table } = req.query;
    const useNewTable = use_new_table === 'true';

    const currentYear = year || new Date().getFullYear();
    const currentSemester = semester || 1;

    let stats;

    if (useNewTable) {
      stats = await sequelize.query(
        `SELECT 
           COUNT(DISTINCT ar.student_id) as total_students,
           COUNT(DISTINCT ar.course_id) as total_courses,
           COUNT(*) as total_sessions,
           SUM(CASE WHEN ar.status = 'present' THEN 1 ELSE 0 END) as total_present,
           SUM(CASE WHEN ar.status = 'late' THEN 1 ELSE 0 END) as total_late,
           SUM(CASE WHEN ar.status = 'absent' THEN 1 ELSE 0 END) as total_absent,
           SUM(CASE WHEN ar.status = 'excused' THEN 1 ELSE 0 END) as total_excused,
           ROUND(SUM(CASE WHEN ar.status IN ('present','late') THEN 1 ELSE 0 END) / COUNT(*) * 100, 1) as overall_rate
         FROM attendance_records ar
         WHERE ar.year = :year AND ar.semester = :semester`,
        {
          replacements: { year: currentYear, semester: currentSemester },
          type: sequelize.QueryTypes.SELECT
        }
      );
    } else {
      stats = await sequelize.query(
        `SELECT 
           COUNT(DISTINCT a.student_id) as total_students,
           COUNT(DISTINCT s.course_id) as total_courses,
           COUNT(*) as total_sessions,
           SUM(CASE WHEN a.status = 'present' THEN 1 ELSE 0 END) as total_present,
           SUM(CASE WHEN a.status = 'late' THEN 1 ELSE 0 END) as total_late,
           SUM(CASE WHEN a.status = 'absent' THEN 1 ELSE 0 END) as total_absent,
           SUM(CASE WHEN a.status = 'excused' THEN 1 ELSE 0 END) as total_excused,
           ROUND(SUM(CASE WHEN a.status IN ('present','late') THEN 1 ELSE 0 END) / COUNT(*) * 100, 1) as overall_rate
         FROM attendance a
         JOIN schedules s ON a.schedule_id = s.id
         WHERE YEAR(a.date) = :year`,
        {
          replacements: { year: currentYear },
          type: sequelize.QueryTypes.SELECT
        }
      );
    }

    const result = {
      semester: currentSemester,
      year: currentYear,
      total_students: Number(stats[0]?.total_students || 0),
      total_courses: Number(stats[0]?.total_courses || 0),
      total_sessions: Number(stats[0]?.total_sessions || 0),
      total_present: Number(stats[0]?.total_present || 0),
      total_late: Number(stats[0]?.total_late || 0),
      total_absent: Number(stats[0]?.total_absent || 0),
      total_excused: Number(stats[0]?.total_excused || 0),
      overall_attendance_rate: parseFloat(stats[0]?.overall_rate || 0)
    };

    logger.info(`[Admin] Got attendance statistics for ${currentSemester}/${currentYear}, rate=${result.overall_attendance_rate}%`);

    res.json({
      success: true,
      message: 'Thống kê chuyên cần đã được tải',
      data: result
    });

  } catch (error) {
    logger.error('[Admin] Error getting attendance statistics:', error);
    res.status(500).json({
      success: false,
      message: 'Không thể tải thống kê chuyên cần',
      error: { 
        code: 'STATISTICS_FETCH_ERROR',
        details: [error.message]
      }
    });
  }
};

/**
 * @route   PUT /api/admin/attendance/:attendanceId
 * @desc    Sửa một bản ghi điểm danh (Admin override)
 * @access  Private (Admin)
 */
exports.updateAttendanceRecord = async (req, res) => {
  try {
    const { attendanceId } = req.params;
    const { status, notes, use_new_table } = req.body;
    const useNewTable = use_new_table === true;

    let record;

    if (useNewTable) {
      record = await AttendanceRecord.findByPk(attendanceId);
    } else {
      record = await Attendance.findByPk(attendanceId);
    }

    if (!record) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy bản ghi điểm danh',
        error: { code: 'RECORD_NOT_FOUND' }
      });
    }

    const oldStatus = record.status;
    record.status = status || record.status;
    record.notes = notes !== undefined ? notes : record.notes;
    await record.save();

    logger.info(`[Admin] Updated attendance record=${attendanceId}, status: ${oldStatus} → ${record.status}`);

    // Trigger recalculation
    // This will be handled by model hooks or we can call service manually
    // For now, just return success

    res.json({
      success: true,
      message: 'Cập nhật điểm danh thành công',
      data: {
        id: record.id,
        student_id: record.student_id,
        status: record.status,
        notes: record.notes,
        old_status: oldStatus
      }
    });

  } catch (error) {
    logger.error('[Admin] Error updating attendance record:', error);
    res.status(500).json({
      success: false,
      message: 'Không thể cập nhật điểm danh',
      error: { 
        code: 'UPDATE_ERROR',
        details: [error.message]
      }
    });
  }
};

module.exports = exports;
