const { Op } = require('sequelize');
const { Attendance, Schedule, Student, Course, User, Instructor } = require('../../models');
const logger = require('../../config/logger');

/**
 * Get attendance records with filters and pagination
 * GET /api/admin/attendance
 */
exports.getAttendance = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      schedule_id,
      student_id,
      status,
      date_from,
      date_to,
      recorded_by
    } = req.query;

    // Build where clause
    const where = {};
    
    if (schedule_id) where.schedule_id = schedule_id;
    if (student_id) where.student_id = student_id;
    if (status) where.status = status;
    if (recorded_by) where.recorded_by = recorded_by;
    
    // Date range filter
    if (date_from || date_to) {
      where.date = {};
      if (date_from) where.date[Op.gte] = date_from;
      if (date_to) where.date[Op.lte] = date_to;
    }

    const offset = (page - 1) * limit;

    const { count, rows: attendance } = await Attendance.findAndCountAll({
      where,
      limit: parseInt(limit),
      offset,
      order: [['date', 'DESC'], ['created_at', 'DESC']],
      include: [
        {
          model: Schedule,
          as: 'schedule',
          attributes: ['id', 'room', 'day_of_week', 'start_time', 'end_time', 'semester'],
          include: [
            {
              model: Course,
              as: 'course',
              attributes: ['id', 'course_code', 'course_name']
            },
            {
              model: Instructor,
              as: 'instructor',
              attributes: ['id', 'employee_id'],
              include: [
                {
                  model: User,
                  as: 'user',
                  attributes: ['id', 'email', 'full_name']
                }
              ]
            }
          ]
        },
        {
          model: Student,
          as: 'student',
          attributes: ['id', 'student_code'],
          include: [
            {
              model: User,
              as: 'user',
              attributes: ['id', 'email', 'full_name']
            }
          ]
        },
        {
          model: User,
          as: 'recorder',
          attributes: ['id', 'email', 'full_name']
        }
      ]
    });

    logger.info(`Retrieved ${attendance.length} attendance records`);

    return res.status(200).json({
      success: true,
      message: 'Attendance records retrieved successfully',
      data: {
        attendance,
        pagination: {
          total: count,
          page: parseInt(page),
          limit: parseInt(limit),
          total_pages: Math.ceil(count / limit)
        }
      }
    });
  } catch (error) {
    logger.error('Get attendance error:', error);
    return res.status(500).json({
      success: false,
      error: {
        code: 'GET_ATTENDANCE_ERROR',
        message: error.message || 'Failed to retrieve attendance records'
      }
    });
  }
};

/**
 * Record single attendance
 * POST /api/admin/attendance
 */
exports.recordAttendance = async (req, res) => {
  try {
    const { schedule_id, student_id, date, status, notes } = req.body;
    const recorded_by = req.user.id;

    // Validate schedule exists
    const schedule = await Schedule.findByPk(schedule_id);
    if (!schedule) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'SCHEDULE_NOT_FOUND',
          message: 'Schedule not found'
        }
      });
    }

    // Validate student exists
    const student = await Student.findByPk(student_id);
    if (!student) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'STUDENT_NOT_FOUND',
          message: 'Student not found'
        }
      });
    }

    // Check if attendance already exists for this combination
    const existing = await Attendance.findOne({
      where: {
        schedule_id,
        student_id,
        date
      }
    });

    if (existing) {
      return res.status(409).json({
        success: false,
        error: {
          code: 'ATTENDANCE_ALREADY_EXISTS',
          message: 'Attendance record already exists for this schedule, student, and date',
          details: { existing_attendance_id: existing.id }
        }
      });
    }

    // Create attendance record
    const attendance = await Attendance.create({
      schedule_id,
      student_id,
      date,
      status,
      notes,
      recorded_by
    });

    // Fetch with associations for response
    const createdAttendance = await Attendance.findByPk(attendance.id, {
      include: [
        {
          model: Schedule,
          as: 'schedule',
          attributes: ['id', 'room', 'day_of_week', 'semester'],
          include: [
            {
              model: Course,
              as: 'course',
              attributes: ['id', 'course_code', 'course_name']
            }
          ]
        },
        {
          model: Student,
          as: 'student',
          attributes: ['id', 'student_code'],
          include: [
            {
              model: User,
              as: 'user',
              attributes: ['id', 'full_name']
            }
          ]
        },
        {
          model: User,
          as: 'recorder',
          attributes: ['id', 'full_name']
        }
      ]
    });

    logger.info(`Attendance recorded: schedule=${schedule_id}, student=${student_id}, status=${status}`);

    return res.status(201).json({
      success: true,
      message: 'Attendance recorded successfully',
      data: createdAttendance
    });
  } catch (error) {
    logger.error('Record attendance error:', error);
    return res.status(500).json({
      success: false,
      error: {
        code: 'RECORD_ATTENDANCE_ERROR',
        message: error.message || 'Failed to record attendance'
      }
    });
  }
};

/**
 * Update attendance record
 * PUT /api/admin/attendance/:id
 */
exports.updateAttendance = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, notes } = req.body;

    const attendance = await Attendance.findByPk(id);
    
    if (!attendance) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'ATTENDANCE_NOT_FOUND',
          message: 'Attendance record not found'
        }
      });
    }

    // Update fields
    if (status !== undefined) attendance.status = status;
    if (notes !== undefined) attendance.notes = notes;

    await attendance.save();

    // Fetch with associations
    const updatedAttendance = await Attendance.findByPk(id, {
      include: [
        {
          model: Schedule,
          as: 'schedule',
          attributes: ['id', 'room', 'day_of_week', 'semester'],
          include: [
            {
              model: Course,
              as: 'course',
              attributes: ['id', 'course_code', 'course_name']
            }
          ]
        },
        {
          model: Student,
          as: 'student',
          attributes: ['id', 'student_code'],
          include: [
            {
              model: User,
              as: 'user',
              attributes: ['id', 'full_name']
            }
          ]
        }
      ]
    });

    logger.info(`Attendance updated: id=${id}, status=${status}`);

    return res.status(200).json({
      success: true,
      message: 'Attendance updated successfully',
      data: updatedAttendance
    });
  } catch (error) {
    logger.error('Update attendance error:', error);
    return res.status(500).json({
      success: false,
      error: {
        code: 'UPDATE_ATTENDANCE_ERROR',
        message: error.message || 'Failed to update attendance'
      }
    });
  }
};

/**
 * Get attendance by course
 * GET /api/admin/attendance/course/:course_id
 */
exports.getAttendanceByCourse = async (req, res) => {
  try {
    const { course_id } = req.params;
    const { date_from, date_to, status, semester } = req.query;

    // Validate course exists
    const course = await Course.findByPk(course_id);
    if (!course) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'COURSE_NOT_FOUND',
          message: 'Course not found'
        }
      });
    }

    // Build schedule where clause
    const scheduleWhere = { course_id };
    if (semester) scheduleWhere.semester = semester;

    // Build attendance where clause
    const attendanceWhere = {};
    if (status) attendanceWhere.status = status;
    if (date_from || date_to) {
      attendanceWhere.date = {};
      if (date_from) attendanceWhere.date[Op.gte] = date_from;
      if (date_to) attendanceWhere.date[Op.lte] = date_to;
    }

    const attendance = await Attendance.findAll({
      where: attendanceWhere,
      include: [
        {
          model: Schedule,
          as: 'schedule',
          where: scheduleWhere,
          required: true,
          attributes: ['id', 'room', 'day_of_week', 'start_time', 'end_time', 'semester'],
          include: [
            {
              model: Course,
              as: 'course',
              attributes: ['id', 'course_code', 'course_name']
            }
          ]
        },
        {
          model: Student,
          as: 'student',
          attributes: ['id', 'student_code'],
          include: [
            {
              model: User,
              as: 'user',
              attributes: ['id', 'email', 'full_name']
            }
          ]
        }
      ],
      order: [['date', 'DESC'], ['created_at', 'DESC']]
    });

    // Calculate statistics
    const total = attendance.length;
    const present = attendance.filter(a => a.status === 'present').length;
    const absent = attendance.filter(a => a.status === 'absent').length;
    const late = attendance.filter(a => a.status === 'late').length;
    const excused = attendance.filter(a => a.status === 'excused').length;
    const attendance_rate = total > 0 ? ((present + late) / total * 100).toFixed(2) : 0;

    logger.info(`Retrieved ${attendance.length} attendance records for course ${course_id}`);

    return res.status(200).json({
      success: true,
      message: 'Course attendance retrieved successfully',
      data: {
        course: {
          id: course.id,
          course_code: course.course_code,
          course_name: course.course_name
        },
        attendance,
        statistics: {
          total,
          present,
          absent,
          late,
          excused,
          attendance_rate: parseFloat(attendance_rate)
        }
      }
    });
  } catch (error) {
    logger.error('Get attendance by course error:', error);
    return res.status(500).json({
      success: false,
      error: {
        code: 'GET_COURSE_ATTENDANCE_ERROR',
        message: error.message || 'Failed to retrieve course attendance'
      }
    });
  }
};

/**
 * Get attendance by student
 * GET /api/admin/attendance/student/:student_id
 */
exports.getAttendanceByStudent = async (req, res) => {
  try {
    const { student_id } = req.params;
    const { date_from, date_to, status, semester } = req.query;

    // Validate student exists
    const student = await Student.findByPk(student_id, {
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'email', 'full_name']
        }
      ]
    });

    if (!student) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'STUDENT_NOT_FOUND',
          message: 'Student not found'
        }
      });
    }

    // Build where clause
    const where = { student_id };
    if (status) where.status = status;
    if (date_from || date_to) {
      where.date = {};
      if (date_from) where.date[Op.gte] = date_from;
      if (date_to) where.date[Op.lte] = date_to;
    }

    // Build schedule where clause
    const scheduleWhere = {};
    if (semester) scheduleWhere.semester = semester;

    const attendance = await Attendance.findAll({
      where,
      include: [
        {
          model: Schedule,
          as: 'schedule',
          where: Object.keys(scheduleWhere).length > 0 ? scheduleWhere : undefined,
          attributes: ['id', 'room', 'day_of_week', 'start_time', 'end_time', 'semester'],
          include: [
            {
              model: Course,
              as: 'course',
              attributes: ['id', 'course_code', 'course_name']
            },
            {
              model: Instructor,
              as: 'instructor',
              attributes: ['id', 'employee_id'],
              include: [
                {
                  model: User,
                  as: 'user',
                  attributes: ['id', 'full_name']
                }
              ]
            }
          ]
        }
      ],
      order: [['date', 'DESC'], ['created_at', 'DESC']]
    });

    // Calculate statistics
    const total = attendance.length;
    const present = attendance.filter(a => a.status === 'present').length;
    const absent = attendance.filter(a => a.status === 'absent').length;
    const late = attendance.filter(a => a.status === 'late').length;
    const excused = attendance.filter(a => a.status === 'excused').length;
    const attendance_rate = total > 0 ? ((present + late) / total * 100).toFixed(2) : 0;

    logger.info(`Retrieved ${attendance.length} attendance records for student ${student_id}`);

    return res.status(200).json({
      success: true,
      message: 'Student attendance retrieved successfully',
      data: {
        student: {
          id: student.id,
          student_code: student.student_code,
          full_name: student.user?.full_name,
          email: student.user?.email
        },
        attendance,
        statistics: {
          total,
          present,
          absent,
          late,
          excused,
          attendance_rate: parseFloat(attendance_rate)
        }
      }
    });
  } catch (error) {
    logger.error('Get attendance by student error:', error);
    return res.status(500).json({
      success: false,
      error: {
        code: 'GET_STUDENT_ATTENDANCE_ERROR',
        message: error.message || 'Failed to retrieve student attendance'
      }
    });
  }
};

/**
 * Bulk record attendance for entire class
 * POST /api/admin/attendance/bulk
 */
exports.bulkRecordAttendance = async (req, res) => {
  try {
    const { schedule_id, date, attendance_list } = req.body;
    const recorded_by = req.user.id;

    // Validate schedule exists
    const schedule = await Schedule.findByPk(schedule_id);
    if (!schedule) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'SCHEDULE_NOT_FOUND',
          message: 'Schedule not found'
        }
      });
    }

    // Validate attendance_list is array
    if (!Array.isArray(attendance_list) || attendance_list.length === 0) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_ATTENDANCE_LIST',
          message: 'attendance_list must be a non-empty array'
        }
      });
    }

    const results = {
      created: [],
      updated: [],
      failed: [],
      created_count: 0,
      updated_count: 0,
      failed_count: 0
    };

    // Process each attendance record
    for (let i = 0; i < attendance_list.length; i++) {
      const item = attendance_list[i];
      const { student_id, status, notes } = item;

      try {
        // Validate student exists
        const student = await Student.findByPk(student_id);
        if (!student) {
          results.failed.push({
            index: i,
            student_id,
            reason: 'Student not found'
          });
          results.failed_count++;
          continue;
        }

        // Check if attendance already exists
        const existing = await Attendance.findOne({
          where: {
            schedule_id,
            student_id,
            date
          }
        });

        if (existing) {
          // Update existing record
          existing.status = status;
          if (notes !== undefined) existing.notes = notes;
          await existing.save();

          results.updated.push({
            id: existing.id,
            student_id,
            status
          });
          results.updated_count++;
        } else {
          // Create new record
          const attendance = await Attendance.create({
            schedule_id,
            student_id,
            date,
            status,
            notes,
            recorded_by
          });

          results.created.push({
            id: attendance.id,
            student_id,
            status
          });
          results.created_count++;
        }
      } catch (error) {
        results.failed.push({
          index: i,
          student_id,
          reason: error.message
        });
        results.failed_count++;
      }
    }

    const status_code = results.created_count > 0 || results.updated_count > 0 ? 200 : 400;

    logger.info(`Bulk attendance recorded: created=${results.created_count}, updated=${results.updated_count}, failed=${results.failed_count}`);

    return res.status(status_code).json({
      success: results.created_count > 0 || results.updated_count > 0,
      message: `Bulk attendance processed: ${results.created_count} created, ${results.updated_count} updated, ${results.failed_count} failed`,
      data: results
    });
  } catch (error) {
    logger.error('Bulk record attendance error:', error);
    return res.status(500).json({
      success: false,
      error: {
        code: 'BULK_RECORD_ATTENDANCE_ERROR',
        message: error.message || 'Failed to bulk record attendance'
      }
    });
  }
};

/**
 * Generate attendance report
 * GET /api/admin/attendance/report
 */
exports.generateReport = async (req, res) => {
  try {
    const { schedule_id, course_id, student_id, date_from, date_to, semester } = req.query;

    // Build where clauses
    const attendanceWhere = {};
    const scheduleWhere = {};

    if (student_id) attendanceWhere.student_id = student_id;
    if (schedule_id) attendanceWhere.schedule_id = schedule_id;
    
    if (date_from || date_to) {
      attendanceWhere.date = {};
      if (date_from) attendanceWhere.date[Op.gte] = date_from;
      if (date_to) attendanceWhere.date[Op.lte] = date_to;
    }

    if (course_id) scheduleWhere.course_id = course_id;
    if (semester) scheduleWhere.semester = semester;

    // Fetch all matching attendance records
    const attendance = await Attendance.findAll({
      where: attendanceWhere,
      include: [
        {
          model: Schedule,
          as: 'schedule',
          where: Object.keys(scheduleWhere).length > 0 ? scheduleWhere : undefined,
          attributes: ['id', 'course_id', 'semester'],
          include: [
            {
              model: Course,
              as: 'course',
              attributes: ['id', 'course_code', 'course_name']
            }
          ]
        },
        {
          model: Student,
          as: 'student',
          attributes: ['id', 'student_code'],
          include: [
            {
              model: User,
              as: 'user',
              attributes: ['id', 'full_name']
            }
          ]
        }
      ]
    });

    // Calculate overall statistics
    const total = attendance.length;
    const present = attendance.filter(a => a.status === 'present').length;
    const absent = attendance.filter(a => a.status === 'absent').length;
    const late = attendance.filter(a => a.status === 'late').length;
    const excused = attendance.filter(a => a.status === 'excused').length;
    const overall_attendance_rate = total > 0 ? ((present + late) / total * 100).toFixed(2) : 0;

    // Group by student for per-student statistics
    const studentStats = {};
    attendance.forEach(record => {
      const sid = record.student_id;
      if (!studentStats[sid]) {
        studentStats[sid] = {
          student_id: sid,
          student_code: record.student?.student_code,
          full_name: record.student?.user?.full_name,
          total: 0,
          present: 0,
          absent: 0,
          late: 0,
          excused: 0,
          attendance_rate: 0
        };
      }
      
      studentStats[sid].total++;
      studentStats[sid][record.status]++;
    });

    // Calculate attendance rates for each student
    Object.values(studentStats).forEach(stats => {
      stats.attendance_rate = stats.total > 0 
        ? parseFloat(((stats.present + stats.late) / stats.total * 100).toFixed(2))
        : 0;
    });

    // Group by course for per-course statistics
    const courseStats = {};
    attendance.forEach(record => {
      const cid = record.schedule?.course_id;
      if (!cid) return;
      
      if (!courseStats[cid]) {
        courseStats[cid] = {
          course_id: cid,
          course_code: record.schedule?.course?.course_code,
          course_name: record.schedule?.course?.course_name,
          total: 0,
          present: 0,
          absent: 0,
          late: 0,
          excused: 0,
          attendance_rate: 0
        };
      }
      
      courseStats[cid].total++;
      courseStats[cid][record.status]++;
    });

    // Calculate attendance rates for each course
    Object.values(courseStats).forEach(stats => {
      stats.attendance_rate = stats.total > 0 
        ? parseFloat(((stats.present + stats.late) / stats.total * 100).toFixed(2))
        : 0;
    });

    logger.info(`Generated attendance report: ${total} records`);

    return res.status(200).json({
      success: true,
      message: 'Attendance report generated successfully',
      data: {
        overall_statistics: {
          total,
          present,
          absent,
          late,
          excused,
          attendance_rate: parseFloat(overall_attendance_rate)
        },
        by_student: Object.values(studentStats),
        by_course: Object.values(courseStats),
        filters_applied: {
          schedule_id,
          course_id,
          student_id,
          date_from,
          date_to,
          semester
        }
      }
    });
  } catch (error) {
    logger.error('Generate attendance report error:', error);
    return res.status(500).json({
      success: false,
      error: {
        code: 'GENERATE_REPORT_ERROR',
        message: error.message || 'Failed to generate attendance report'
      }
    });
  }
};
