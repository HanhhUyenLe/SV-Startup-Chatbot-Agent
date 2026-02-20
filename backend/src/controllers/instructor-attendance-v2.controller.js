/**
 * ============================================================
 * INSTRUCTOR ATTENDANCE CONTROLLER (REFACTORED)
 * ============================================================
 * 
 * Sử dụng AttendanceService để đảm bảo logic đồng nhất
 */

const AttendanceService = require('../services/AttendanceService');
const { Instructor, Schedule, CourseSchedule, Course } = require('../models');
const logger = require('../config/logger');

/**
 * @route   GET /api/instructors/attendance/roster
 * @desc    Lấy danh sách sinh viên để điểm danh
 * @access  Private (Instructor)
 */
exports.getAttendanceRoster = async (req, res) => {
  try {
    const userId = req.user.id;
    const { schedule_id, date, use_new_table } = req.query;

    const useNewTable = use_new_table === 'true';

    // Verify instructor owns this schedule
    const instructor = await Instructor.findOne({
      where: { user_id: userId }
    });

    if (!instructor) {
      return res.status(403).json({
        success: false,
        message: 'Không tìm thấy thông tin giảng viên',
        error: { code: 'INSTRUCTOR_NOT_FOUND' }
      });
    }

    // Check schedule ownership
    let schedule;
    if (useNewTable) {
      schedule = await CourseSchedule.findOne({
        where: { 
          id: schedule_id,
          instructor_id: instructor.id 
        }
      });
    } else {
      schedule = await Schedule.findOne({
        where: { 
          id: schedule_id,
          instructor_id: instructor.id 
        }
      });
    }

    if (!schedule) {
      return res.status(403).json({
        success: false,
        message: 'Bạn không có quyền truy cập lớp học này',
        error: { code: 'FORBIDDEN' }
      });
    }

    // Get roster from service
    const roster = await AttendanceService.getAttendanceRoster(schedule_id, date, useNewTable);

    logger.info(`[Instructor] Got roster for schedule=${schedule_id}, date=${date}, students=${roster.total_students}`);

    res.json({
      success: true,
      message: 'Danh sách điểm danh đã được tải',
      data: roster
    });

  } catch (error) {
    logger.error('[Instructor] Error getting attendance roster:', error);
    res.status(500).json({
      success: false,
      message: 'Không thể tải danh sách điểm danh',
      error: { 
        code: 'ROSTER_FETCH_ERROR',
        details: [error.message]
      }
    });
  }
};

/**
 * @route   POST /api/instructors/attendance
 * @desc    Lưu điểm danh cho một buổi học
 * @access  Private (Instructor)
 * 
 * Body:
 * {
 *   schedule_id: 1,
 *   date: "2025-12-09",
 *   use_new_table: true,
 *   students: [
 *     { student_id: 1, status: "present", note: "" },
 *     { student_id: 2, status: "absent", note: "Nghỉ ốm" }
 *   ]
 * }
 */
exports.recordAttendance = async (req, res) => {
  try {
    const userId = req.user.id;
    const { schedule_id, date, students, use_new_table } = req.body;

    const useNewTable = use_new_table === true;

    if (!students || students.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Danh sách sinh viên không được để trống',
        error: { code: 'INVALID_INPUT' }
      });
    }

    // Verify instructor owns this schedule
    const instructor = await Instructor.findOne({
      where: { user_id: userId }
    });

    if (!instructor) {
      return res.status(403).json({
        success: false,
        message: 'Không tìm thấy thông tin giảng viên',
        error: { code: 'INSTRUCTOR_NOT_FOUND' }
      });
    }

    // Check schedule ownership
    let schedule;
    if (useNewTable) {
      schedule = await CourseSchedule.findOne({
        where: { 
          id: schedule_id,
          instructor_id: instructor.id 
        }
      });
    } else {
      schedule = await Schedule.findOne({
        where: { 
          id: schedule_id,
          instructor_id: instructor.id 
        }
      });
    }

    if (!schedule) {
      return res.status(403).json({
        success: false,
        message: 'Bạn không có quyền truy cập lớp học này',
        error: { code: 'FORBIDDEN' }
      });
    }

    // Record attendance using service
    const result = await AttendanceService.recordAttendance(
      schedule_id,
      date,
      students,
      userId,
      useNewTable
    );

    logger.info(`[Instructor] Recorded attendance for schedule=${schedule_id}, date=${date}, students=${students.length}`);

    res.json({
      success: true,
      message: `Điểm danh thành công cho ${result.recordsProcessed} sinh viên`,
      data: {
        schedule_id,
        date,
        records_processed: result.recordsProcessed,
        new_records: result.newRecords,
        updated_records: result.updatedRecords
      }
    });

  } catch (error) {
    logger.error('[Instructor] Error recording attendance:', error);
    res.status(500).json({
      success: false,
      message: 'Không thể lưu điểm danh',
      error: { 
        code: 'ATTENDANCE_RECORD_ERROR',
        details: [error.message]
      }
    });
  }
};

/**
 * @route   GET /api/instructors/attendance/summary
 * @desc    Xem tổng quan điểm danh của một lớp
 * @access  Private (Instructor)
 */
exports.getAttendanceSummary = async (req, res) => {
  try {
    const userId = req.user.id;
    const { schedule_id, use_new_table } = req.query;

    const useNewTable = use_new_table === 'true';

    // Verify instructor owns this schedule
    const instructor = await Instructor.findOne({
      where: { user_id: userId }
    });

    if (!instructor) {
      return res.status(403).json({
        success: false,
        message: 'Không tìm thấy thông tin giảng viên',
        error: { code: 'INSTRUCTOR_NOT_FOUND' }
      });
    }

    // Check schedule ownership
    let schedule;
    if (useNewTable) {
      schedule = await CourseSchedule.findOne({
        where: { 
          id: schedule_id,
          instructor_id: instructor.id 
        },
        include: [{ model: Course, as: 'course' }]
      });
    } else {
      schedule = await Schedule.findOne({
        where: { 
          id: schedule_id,
          instructor_id: instructor.id 
        },
        include: [{ model: Course, as: 'course' }]
      });
    }

    if (!schedule) {
      return res.status(403).json({
        success: false,
        message: 'Bạn không có quyền truy cập lớp học này',
        error: { code: 'FORBIDDEN' }
      });
    }

    // Get all students in this course and their attendance summary
    const { sequelize } = require('../config/database');
    const courseId = schedule.course_id;

    let summaryQuery;
    if (useNewTable) {
      [summaryQuery] = await sequelize.query(
        `SELECT 
           s.id as student_id,
           s.student_code,
           u.full_name,
           COUNT(*) as total_sessions,
           SUM(CASE WHEN ar.status = 'present' THEN 1 ELSE 0 END) as present,
           SUM(CASE WHEN ar.status = 'late' THEN 1 ELSE 0 END) as late,
           SUM(CASE WHEN ar.status = 'absent' THEN 1 ELSE 0 END) as absent,
           SUM(CASE WHEN ar.status = 'excused' THEN 1 ELSE 0 END) as excused,
           ROUND(SUM(CASE WHEN ar.status IN ('present','late') THEN 1 ELSE 0 END) / COUNT(*) * 100, 1) as attendance_rate
         FROM students s
         JOIN users u ON s.user_id = u.id
         JOIN enrollments e ON s.id = e.student_id
         LEFT JOIN attendance_records ar ON s.id = ar.student_id AND ar.course_id = :courseId
         WHERE e.course_id = :courseId
         GROUP BY s.id, s.student_code, u.full_name
         ORDER BY s.student_code`,
        {
          replacements: { courseId },
          type: sequelize.QueryTypes.SELECT
        }
      );
    } else {
      [summaryQuery] = await sequelize.query(
        `SELECT 
           s.id as student_id,
           s.student_code,
           u.full_name,
           COUNT(*) as total_sessions,
           SUM(CASE WHEN a.status = 'present' THEN 1 ELSE 0 END) as present,
           SUM(CASE WHEN a.status = 'late' THEN 1 ELSE 0 END) as late,
           SUM(CASE WHEN a.status = 'absent' THEN 1 ELSE 0 END) as absent,
           SUM(CASE WHEN a.status = 'excused' THEN 1 ELSE 0 END) as excused,
           ROUND(SUM(CASE WHEN a.status IN ('present','late') THEN 1 ELSE 0 END) / COUNT(*) * 100, 1) as attendance_rate
         FROM students s
         JOIN users u ON s.user_id = u.id
         JOIN enrollments e ON s.id = e.student_id
         LEFT JOIN attendance a ON s.id = a.student_id AND a.schedule_id = :scheduleId
         WHERE e.course_id = :courseId
         GROUP BY s.id, s.student_code, u.full_name
         ORDER BY s.student_code`,
        {
          replacements: { scheduleId: schedule_id, courseId },
          type: sequelize.QueryTypes.SELECT
        }
      );
    }

    const students = summaryQuery.map(row => ({
      student_id: row.student_id,
      student_code: row.student_code,
      full_name: row.full_name,
      total_sessions: Number(row.total_sessions || 0),
      present: Number(row.present || 0),
      late: Number(row.late || 0),
      absent: Number(row.absent || 0),
      excused: Number(row.excused || 0),
      attendance_rate: parseFloat(row.attendance_rate || 0),
      status: row.attendance_rate < 70 ? 'critical' : row.attendance_rate < 80 ? 'warning' : 'good'
    }));

    res.json({
      success: true,
      message: 'Tổng quan điểm danh đã được tải',
      data: {
        course_code: schedule.course?.code,
        course_name: schedule.course?.name,
        total_students: students.length,
        at_risk_students: students.filter(s => s.status !== 'good').length,
        students
      }
    });

  } catch (error) {
    logger.error('[Instructor] Error getting attendance summary:', error);
    res.status(500).json({
      success: false,
      message: 'Không thể tải tổng quan điểm danh',
      error: { 
        code: 'SUMMARY_FETCH_ERROR',
        details: [error.message]
      }
    });
  }
};

/**
 * @route   GET /api/instructors/my-courses
 * @desc    Lấy danh sách môn học giảng viên đang giảng dạy
 * @access  Private (Instructor)
 */
exports.getMyCourses = async (req, res) => {
  try {
    const userId = req.user.id;
    const { use_new_table } = req.query;
    const useNewTable = use_new_table === 'true';

    const instructor = await Instructor.findOne({
      where: { user_id: userId }
    });

    if (!instructor) {
      return res.status(403).json({
        success: false,
        message: 'Không tìm thấy thông tin giảng viên',
        error: { code: 'INSTRUCTOR_NOT_FOUND' }
      });
    }

    let schedules;
    if (useNewTable) {
      schedules = await CourseSchedule.findAll({
        where: { instructor_id: instructor.id },
        include: [
          {
            model: Course,
            as: 'course',
            attributes: ['id', 'code', 'name', 'credits'],
            where: { status: 'active' }, // Only active courses
            required: true // Inner join to exclude inactive courses
          }
        ],
        attributes: ['id', 'course_id', 'semester', 'year', 'day_of_week', 'start_time', 'end_time', 'room'],
        order: [['year', 'DESC'], ['semester', 'DESC']]
      });
    } else {
      schedules = await Schedule.findAll({
        where: { instructor_id: instructor.id },
        include: [
          {
            model: Course,
            as: 'course',
            attributes: ['id', 'code', 'name', 'credits'],
            where: { status: 'active' }, // Only active courses
            required: true // Inner join to exclude inactive courses
          }
        ],
        attributes: ['id', 'course_id', 'day_of_week', 'start_time', 'end_time', 'room'],
        order: [['created_at', 'DESC']]
      });
    }

    // Group by course
    const courseMap = new Map();
    schedules.forEach(schedule => {
      const courseId = schedule.course_id;
      if (!courseMap.has(courseId)) {
        courseMap.set(courseId, {
          course_id: courseId,
          course_code: schedule.course?.code,
          course_name: schedule.course?.name,
          credits: schedule.course?.credits,
          schedules: []
        });
      }
      courseMap.get(courseId).schedules.push({
        schedule_id: schedule.id,
        semester: schedule.semester,
        year: schedule.academic_year,
        day_of_week: schedule.day_of_week,
        start_time: schedule.start_time,
        end_time: schedule.end_time,
        room: schedule.room
      });
    });

    const courses = Array.from(courseMap.values());

    res.json({
      success: true,
      message: `Tìm thấy ${courses.length} môn học`,
      data: {
        instructor_id: instructor.id,
        total_courses: courses.length,
        courses
      }
    });

  } catch (error) {
    logger.error('[Instructor] Error getting my courses:', error);
    res.status(500).json({
      success: false,
      message: 'Không thể tải danh sách môn học',
      error: { 
        code: 'COURSES_FETCH_ERROR',
        details: [error.message]
      }
    });
  }
};

module.exports = exports;
