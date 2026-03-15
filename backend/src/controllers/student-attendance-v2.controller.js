/**
 * ============================================================
 * STUDENT ATTENDANCE CONTROLLER
 * ============================================================
 * 
 * Student xem thông tin chuyên cần của mình
 */

const AttendanceService = require('../services/AttendanceService');
const { Student } = require('../models');
const logger = require('../config/logger');

/**
 * @route   GET /api/students/attendance/summary
 * @desc    Xem tổng quan chuyên cần của sinh viên
 * @access  Private (Student)
 */
exports.getMyAttendanceSummary = async (req, res) => {
  try {
    const userId = req.user.id;

    const student = await Student.findOne({
      where: { user_id: userId }
    });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy thông tin sinh viên',
        error: { code: 'STUDENT_NOT_FOUND' }
      });
    }

    const summary = await AttendanceService.getAttendanceSummary(student.id);

    logger.info(`[Student] Got attendance summary for student=${student.id}, rate=${summary.overall_attendance_rate}%`);

    // Map to frontend format
    // Map + merge trùng course_id (có thể khác semester/year) để hiển thị 1 dòng duy nhất
    const merged = {};
    summary.courses.forEach(course => {
      const key = course.course_id;
      if (!merged[key]) {
        merged[key] = {
          courseId: course.course_id,
          courseCode: course.course_code,
          courseName: course.course_name,
          instructorName: course.instructor_name || 'Chưa phân công',
          totalSessions: 0,
          presentCount: 0,
          absentCount: 0,
          lateCount: 0,
          excusedCount: 0
        };
      }
      merged[key].totalSessions += course.total_sessions || 0;
      merged[key].presentCount += course.present || 0;
      merged[key].absentCount += course.absent || 0;
      merged[key].lateCount += course.late || 0;
      merged[key].excusedCount += course.excused || 0;
    });

    const mappedCourses = Object.values(merged).map(c => {
      const denom = c.totalSessions || 0;
      const attendanceRate = denom > 0 ? parseFloat(((c.presentCount + c.lateCount) / denom * 100).toFixed(1)) : 0;
      return { ...c, attendanceRate };
    });

    const totalPresent = mappedCourses.reduce((sum, c) => sum + c.presentCount, 0);
    const totalAbsent = mappedCourses.reduce((sum, c) => sum + c.absentCount, 0);
    const totalLate = mappedCourses.reduce((sum, c) => sum + c.lateCount, 0);
    const totalExcused = mappedCourses.reduce((sum, c) => sum + c.excusedCount, 0);

    res.json({
      success: true,
      message: 'Tổng quan chuyên cần đã được tải',
      data: {
        totalCourses: summary.courses.length,
        totalSessions: summary.total_sessions,
        presentCount: totalPresent,
        absentCount: totalAbsent,
        lateCount: totalLate,
        excusedCount: totalExcused,
        averageAttendanceRate: summary.overall_attendance_rate,
        courses: mappedCourses
      }
    });

  } catch (error) {
    logger.error('[Student] Error getting attendance summary:', error);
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
 * @route   GET /api/students/attendance/warnings
 * @desc    Kiểm tra cảnh báo chuyên cần
 * @access  Private (Student)
 */
exports.getAttendanceWarnings = async (req, res) => {
  try {
    const userId = req.user.id;

    const student = await Student.findOne({
      where: { user_id: userId }
    });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy thông tin sinh viên',
        error: { code: 'STUDENT_NOT_FOUND' }
      });
    }

    const warnings = await AttendanceService.checkAttendanceWarnings(student.id);

    logger.info(`[Student] Checked warnings for student=${student.id}, has_warnings=${warnings.has_warnings}`);

    res.json({
      success: true,
      message: warnings.has_warnings 
        ? `Bạn có ${warnings.warnings.length} cảnh báo chuyên cần`
        : 'Chuyên cần của bạn đang tốt',
      data: warnings
    });

  } catch (error) {
    logger.error('[Student] Error checking attendance warnings:', error);
    res.status(500).json({
      success: false,
      message: 'Không thể kiểm tra cảnh báo chuyên cần',
      error: { 
        code: 'WARNINGS_CHECK_ERROR',
        details: [error.message]
      }
    });
  }
};

/**
 * @route   GET /api/students/attendance/course/:courseId
 * @desc    Xem chi tiết chuyên cần của một môn học
 * @access  Private (Student)
 */
exports.getAttendanceByCourse = async (req, res) => {
  try {
    const userId = req.user.id;
    const { courseId } = req.params;
    const { use_new_table } = req.query;
    const useNewTable = use_new_table === 'true';

    const student = await Student.findOne({
      where: { user_id: userId }
    });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy thông tin sinh viên',
        error: { code: 'STUDENT_NOT_FOUND' }
      });
    }

    const { sequelize } = require('../config/database');

    let records;
    if (useNewTable) {
      [records] = await sequelize.query(
        `SELECT 
           ar.attendance_date as date,
           ar.status,
           ar.notes,
           c.code as course_code,
           c.name as course_name
         FROM attendance_records ar
         JOIN courses c ON ar.course_id = c.id
         WHERE ar.student_id = :studentId AND ar.course_id = :courseId
         ORDER BY ar.attendance_date DESC`,
        {
          replacements: { studentId: student.id, courseId },
          type: sequelize.QueryTypes.SELECT
        }
      );
    } else {
      [records] = await sequelize.query(
        `SELECT 
           a.date,
           a.status,
           a.notes,
           c.code as course_code,
           c.name as course_name
         FROM attendance a
         JOIN schedules s ON a.schedule_id = s.id
         JOIN courses c ON s.course_id = c.id
         WHERE a.student_id = :studentId AND s.course_id = :courseId
         ORDER BY a.date DESC`,
        {
          replacements: { studentId: student.id, courseId },
          type: sequelize.QueryTypes.SELECT
        }
      );
    }

    const totalSessions = records.length;
    const present = records.filter(r => r.status === 'present').length;
    const late = records.filter(r => r.status === 'late').length;
    const absent = records.filter(r => r.status === 'absent').length;
    const excused = records.filter(r => r.status === 'excused').length;

    const attendanceRate = totalSessions > 0 
      ? parseFloat(((present + late) / totalSessions * 100).toFixed(1))
      : 0;

    res.json({
      success: true,
      message: 'Chi tiết chuyên cần đã được tải',
      data: {
        course_id: courseId,
        course_code: records[0]?.course_code,
        course_name: records[0]?.course_name,
        total_sessions: totalSessions,
        present,
        late,
        absent,
        excused,
        attendance_rate: attendanceRate,
        status: attendanceRate < 70 ? 'critical' : attendanceRate < 80 ? 'warning' : 'good',
        records: records.map(r => ({
          date: r.date,
          status: r.status,
          notes: r.notes
        }))
      }
    });

  } catch (error) {
    logger.error('[Student] Error getting attendance by course:', error);
    res.status(500).json({
      success: false,
      message: 'Không thể tải chi tiết chuyên cần',
      error: { 
        code: 'COURSE_ATTENDANCE_FETCH_ERROR',
        details: [error.message]
      }
    });
  }
};

module.exports = exports;
