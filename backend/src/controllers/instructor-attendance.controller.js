/**
 * Instructor Attendance Controller
 * Handles attendance recording and export for instructors
 * 
 * ⚡ UPDATED: Now uses AttendanceService for unified logic
 */

const { Op } = require('sequelize');
const { sequelize } = require('../config/database');
const {
  Attendance,
  AttendanceRecord,
  Student,
  User,
  Course,
  Schedule,
  Instructor,
  Enrollment,
  CourseSchedule,
  Major,
  StudentGrade
} = require('../models');
const AttendanceService = require('../services/AttendanceService');
const logger = require('../config/logger');
const ExcelJS = require('exceljs');
const AttendanceQueryHelper = require('../helpers/AttendanceQueryHelper');

/**
 * Get attendance records for instructor's classes
 * GET /api/instructors/attendance
 */
exports.getAttendanceRecords = async (req, res) => {
  try {
    const userId = req.user.id;
    const { schedule_id, course_id, date_from, date_to, student_id, status } = req.query;

    logger.info(`[getAttendanceRecords] userId=${userId}, courseId=${course_id}, scheduleId=${schedule_id}`);

    const instructor = await Instructor.findOne({
      where: { user_id: userId },
      attributes: ['id']
    });

    if (!instructor) {
      logger.warn('[attendance] records | instructor not found for user', { userId });
      return res.status(403).json({
        success: false,
        error: {
          code: 'INSTRUCTOR_NOT_FOUND',
          message: 'Không tìm thấy thông tin giảng viên'
        }
      });
    }

    // Get courses taught by this instructor via schedules
    const scheduleFilter = { instructor_id: instructor.id };
    if (course_id) scheduleFilter.course_id = course_id;

    const instructorSchedules = await Schedule.findAll({
      where: scheduleFilter,
      attributes: ['id', 'course_id'],
      raw: true
    });

    if (!instructorSchedules.length) {
      return res.json({
        success: true,
        message: 'Attendance records retrieved successfully',
        data: { records: [], total: 0 }
      });
    }

    // Get unique course IDs that this instructor teaches
    const allowedCourseIds = [...new Set(instructorSchedules.map((item) => item.course_id))];
    
    // Query from AttendanceRecord table (NEW system) instead of Attendance (OLD system)
    const where = { course_id: { [Op.in]: allowedCourseIds } };

    if (course_id) {
      if (!allowedCourseIds.includes(Number(course_id))) {
        logger.warn(
          `[attendance] records | forbidden course | instructor=${instructor.id} requested=${course_id}`
        );
        return res.status(403).json({
          success: false,
          error: {
            code: 'FORBIDDEN',
            message: 'Bạn không có quyền xem khóa học này'
          }
        });
      }
      where.course_id = Number(course_id);
    }

    if (student_id) where.student_id = student_id;
    if (status) where.status = status;

    if (date_from || date_to) {
      where.attendance_date = {};
      if (date_from) where.attendance_date[Op.gte] = date_from;
      if (date_to) where.attendance_date[Op.lte] = date_to;
    }

    const records = await AttendanceRecord.findAll({
      where,
      include: [
        {
          model: Student,
          as: 'student',
          attributes: ['id', 'student_code'],
          include: [
            {
              model: User,
              as: 'user',
              attributes: ['full_name', 'email']
            }
          ]
        },
        {
          model: Course,
          as: 'course',
          attributes: ['id', 'code', 'name', 'credits']
        }
      ],
      order: [['attendance_date', 'DESC'], ['created_at', 'DESC']]
    });

    const normalized = records.map((record) => {
      const plain = record.get({ plain: true });
      return {
        id: plain.id,
        student_id: plain.student_id,
        course_id: plain.course_id,
        attendance_date: plain.attendance_date,
        date: plain.attendance_date, // Alias for compatibility
        status: plain.status,
        notes: plain.notes,
        note: plain.notes, // Alias for compatibility
        semester: plain.semester,
        year: plain.year,
        student: plain.student,
        course: plain.course,
        created_at: plain.created_at,
        updated_at: plain.updated_at
      };
    });

    logger.info(
      `[attendance] records | instructor=${instructor.id} course_filter=${
        course_id || 'all'
      } total=${normalized.length}`
    );

    res.json({
      success: true,
      message: 'Attendance records retrieved successfully',
      data: {
        records: normalized,
        total: normalized.length
      }
    });
  } catch (error) {
    logger.error('[getAttendanceRecords] Error:', {
      message: error.message,
      stack: error.stack,
      name: error.name,
      sql: error.sql
    });
    res.status(500).json({
      success: false,
      error: {
        code: 'GET_ATTENDANCE_ERROR',
        message: error.message,
        details: process.env.NODE_ENV === 'development' ? error.stack : undefined
      }
    });
  }
};

/**
 * Get roster + existing attendance for a class session
 * GET /api/instructors/attendance/roster
 */
exports.getAttendanceRoster = async (req, res) => {
  try {
    const userId = req.user.id;
    const { schedule_id, date, search } = req.query;

    logger.info(`[getAttendanceRoster] userId=${userId}, scheduleId=${schedule_id}, date=${date}`);

    if (!schedule_id || !date) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_INPUT',
          message: 'schedule_id và date là bắt buộc'
        }
      });
    }

    const instructor = await Instructor.findOne({
      where: { user_id: userId },
      attributes: ['id']
    });

    if (!instructor) {
      return res.status(403).json({
        success: false,
        error: {
          code: 'INSTRUCTOR_NOT_FOUND',
          message: 'Không tìm thấy thông tin giảng viên'
        }
      });
    }

    const schedule = await Schedule.findOne({
      where: { id: schedule_id, instructor_id: instructor.id },
      include: [
        {
          model: Course,
          as: 'course',
          attributes: ['id', 'code', 'name', 'credits']
        }
      ]
    });

    if (!schedule) {
      logger.warn(
        `[attendance] roster | schedule not found or not owned | instructor=${instructor.id} schedule_id=${schedule_id}`
      );
      return res.status(404).json({
        success: false,
        error: {
          code: 'SCHEDULE_NOT_FOUND',
          message: 'Không tìm thấy lớp học hoặc bạn không có quyền truy cập'
        }
      });
    }

    // Dùng đúng course_id của schedule; không fallback theo schedule_id để tránh trùng/méo dữ liệu
    const courseIds = [schedule.course_id];

    // Auto-fix dữ liệu attendance_records nếu lỡ ghi course_id = schedule_id
    if (schedule.id && schedule.id !== schedule.course_id) {
      try {
        const [fixedRows] = await AttendanceRecord.update(
          { course_id: schedule.course_id },
          { where: { course_id: schedule.id } }
        );
        logger.warn('[getAttendanceRoster] Auto-fixed attendance_records course_id', {
          schedule_id: schedule.id,
          course_id: schedule.course_id,
          rows: fixedRows
        });
      } catch (err) {
        logger.error('[getAttendanceRoster] Failed to auto-fix attendance_records course_id', {
          schedule_id: schedule.id,
          course_id: schedule.course_id,
          error: err.message
        });
      }
    }

    const enrollmentWhere = {
      course_id: schedule.course_id
    };

    if (schedule.semester) enrollmentWhere.semester = schedule.semester;
    if (schedule.academic_year) enrollmentWhere.academic_year = schedule.academic_year;

    logger.info('[getAttendanceRoster] Querying enrollments', {
      course_id: schedule.course_id,
      semester: schedule.semester,
      academic_year: schedule.academic_year
    });

    const enrollmentQuery = {
      include: [
        {
          model: Student,
          as: 'student',
          attributes: ['id', 'student_code', 'major_id', 'phone'],
          include: [
            {
              model: User,
              as: 'user',
              attributes: ['full_name', 'email'] // Không query phone từ users vì column không tồn tại
            },
            {
              model: Major,
              as: 'major',
              attributes: ['name']
            }
          ]
        }
      ],
      order: [[{ model: Student, as: 'student' }, { model: User, as: 'user' }, 'full_name', 'ASC']]
    };

    let enrollments = await Enrollment.findAll({
      ...enrollmentQuery,
      where: enrollmentWhere
    });

    // Fallback nếu không có do mismatch semester/year
    if (!enrollments.length && (schedule.semester || schedule.academic_year)) {
      logger.warn('[getAttendanceRoster] No enrollments found with semester/year, retry course_id only', {
        course_id: schedule.course_id,
        semester: schedule.semester,
        academic_year: schedule.academic_year
      });

      enrollments = await Enrollment.findAll({
        ...enrollmentQuery,
        where: { course_id: { [Op.in]: courseIds } }
      });
    }

    // Fallback 2: thử course_schedules nếu enrollments vẫn rỗng
    if (!enrollments.length) {
      const csWhere = { course_id: { [Op.in]: courseIds } };
      if (schedule.semester) csWhere.semester = schedule.semester;
      if (schedule.academic_year && Number.isInteger(Number(schedule.academic_year))) {
        csWhere.year = Number(schedule.academic_year);
      }

      logger.warn('[getAttendanceRoster] No enrollments; try course_schedules', csWhere);

      const courseSchedules = await CourseSchedule.findAll({
        where: csWhere,
        attributes: ['student_id'],
        raw: true
      });

      const csStudentIds = [...new Set(courseSchedules.map((c) => c.student_id))];

      if (csStudentIds.length) {
        const students = await Student.findAll({
          where: { id: csStudentIds },
          attributes: ['id', 'student_code', 'major_id', 'phone'],
          include: [
            {
              model: User,
              as: 'user',
              attributes: ['full_name', 'email']
            },
            {
              model: Major,
              as: 'major',
              attributes: ['name']
            }
          ],
          order: [[{ model: User, as: 'user' }, 'full_name', 'ASC']]
        });

        enrollments = students.map((student) => ({
          student,
          // Placeholder to reuse mapping logic below
          Student: undefined
        }));

        logger.info('[getAttendanceRoster] Added students from course_schedules', {
          count: enrollments.length
        });
      }
    }

    logger.info('[getAttendanceRoster] Enrollment snapshot', {
      schedule_id: schedule_id,
      course_id: schedule.course_id,
      semester: schedule.semester,
      academic_year: schedule.academic_year,
      enrollments_count: enrollments.length,
      student_codes: enrollments.map((e) => (e.student || e.Student || {}).student_code),
      enrollment_courses: enrollments.map((e) => ({
        course_id: e.course_id,
        semester: e.semester,
        academic_year: e.academic_year
      }))
    });

    // Fallback 3: add students from attendance table (legacy) for this schedule
    const attendanceStudents = await Attendance.findAll({
      attributes: ['student_id'],
      where: { schedule_id },
      group: ['student_id'],
      raw: true
    });

    // Fallback 4: add students from attendance_records (new) for this course
    const attendanceRecordWhere = {
      course_id: schedule.course_id
    };
    if (schedule.semester) attendanceRecordWhere.semester = schedule.semester;
    if (schedule.academic_year && Number.isInteger(Number(schedule.academic_year))) {
      attendanceRecordWhere.year = Number(schedule.academic_year);
    }

    const attendanceRecordStudents = await AttendanceRecord.findAll({
      attributes: ['student_id'],
      where: attendanceRecordWhere,
      group: ['student_id'],
      raw: true
    });

    const existingIds = new Set(
      enrollments.map((e) => (e.student || e.Student || {}).id)
    );

    const extraIds = [
      ...new Set([
        ...attendanceStudents.map((r) => r.student_id),
        ...attendanceRecordStudents.map((r) => r.student_id)
      ])
    ].filter((id) => id && !existingIds.has(id));

    if (extraIds.length) {
      logger.warn('[getAttendanceRoster] Extra students from attendance sources before fetch', {
        extraIds,
        attendanceStudents: attendanceStudents.map((r) => r.student_id),
        attendanceRecordStudents: attendanceRecordStudents.map((r) => r.student_id)
      });

      const extraStudents = await Student.findAll({
        where: { id: extraIds },
        attributes: ['id', 'student_code', 'major_id', 'phone'],
        include: [
          {
            model: User,
            as: 'user',
            attributes: ['full_name', 'email']
          },
          {
            model: Major,
            as: 'major',
            attributes: ['name']
          }
        ],
        order: [[{ model: User, as: 'user' }, 'full_name', 'ASC']]
      });

      const added = extraStudents.map((student) => ({
        student,
        Student: undefined
      }));

      enrollments = enrollments.concat(added);

      logger.warn('[getAttendanceRoster] Added students from attendance/records fallback', {
        added_count: added.length,
        added_codes: added.map((a) => a.student.student_code)
      });
    }

    const existing = await Attendance.findAll({
      where: { schedule_id, date },
      attributes: ['student_id', 'status', 'notes']
    });

    const attendanceMap = new Map(existing.map((item) => [item.student_id, item]));

    logger.info(`[getAttendanceRoster] Found ${enrollments.length} enrollments`);

    const roster = enrollments.map((enrollment) => {
      const student = enrollment.student;
      const attendance = attendanceMap.get(student.id);
      const majorName = student.major?.name || 'Công nghệ thông tin';

      return {
        student_id: student.id,
        student_code: student.student_code,
        full_name: student.user?.full_name,
        email: student.user?.email,
        phone: student.phone, // phone từ students table
        major: majorName,
        status: attendance?.status || '',
        note: attendance?.notes || ''
      };
    });

    const filteredRoster = search
      ? roster.filter(
          (row) =>
            row.student_code.toLowerCase().includes(search.toLowerCase()) ||
            (row.full_name || '').toLowerCase().includes(search.toLowerCase())
        )
      : roster;

    logger.info(
      `[attendance] roster | instructor=${instructor.id} schedule=${schedule_id} date=${date} total=${roster.length} filtered=${filteredRoster.length} existing=${existing.length}`
    );

    res.json({
      success: true,
      message: 'Roster retrieved successfully',
      data: {
        roster: filteredRoster,
        schedule: {
          id: schedule.id,
          course: schedule.course,
          date
        }
      }
    });
  } catch (error) {
    logger.error('[getAttendanceRoster] Error:', {
      message: error.message,
      stack: error.stack,
      name: error.name,
      sql: error.sql,
      original: error.original
    });
    res.status(500).json({
      success: false,
      error: {
        code: 'ROSTER_ERROR',
        message: error.message,
        details: process.env.NODE_ENV === 'development' ? error.stack : undefined
      }
    });
  }
};

/**
 * Record attendance for students in a schedule
 * POST /api/instructors/attendance
 */
exports.recordAttendance = async (req, res) => {
  try {
    const userId = req.user.id;
    const { schedule_id, date, students } = req.body;

    logger.info(`[recordAttendance] ========== START ==========`);
    logger.info(`[recordAttendance] userId=${userId}, scheduleId=${schedule_id}, date=${date}, studentsCount=${students?.length || 0}`);
    logger.info(`[recordAttendance] Request body:`, JSON.stringify(req.body).substring(0, 500));

    if (!schedule_id || !date || !students || !Array.isArray(students) || students.length === 0) {
      logger.error(`[recordAttendance] ❌ Invalid input: schedule_id=${schedule_id}, date=${date}, students=${students?.length}`);
      return res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_INPUT',
          message: 'schedule_id, date và danh sách sinh viên là bắt buộc'
        }
      });
    }

    logger.info(`[recordAttendance] Step 1: Finding instructor with user_id=${userId}`);
    const instructor = await Instructor.findOne({
      where: { user_id: userId },
      attributes: ['id']
    });
    logger.info(`[recordAttendance] Step 1 result: instructor found=${!!instructor}, id=${instructor?.id}`);

    if (!instructor) {
      logger.error(`[recordAttendance] ❌ Instructor not found for user_id=${userId}`);
      return res.status(403).json({
        success: false,
        error: {
          code: 'INSTRUCTOR_NOT_FOUND',
          message: 'Không tìm thấy thông tin giảng viên'
        }
      });
    }

    logger.info(`[recordAttendance] Step 2: Querying Schedule where id=${schedule_id} AND instructor_id=${instructor.id}`);

    const schedule = await Schedule.findOne({
      where: { id: schedule_id, instructor_id: instructor.id },
      attributes: ['id', 'course_id', 'semester'],
      include: [
        {
          model: Course,
          as: 'course',
          attributes: ['code', 'name']
        }
      ]
    });

    logger.info(`[recordAttendance] Step 2 result: schedule found=${!!schedule}, course=${schedule?.course?.code}, course_id=${schedule?.course_id}`);

    if (!schedule) {
      logger.error(`[recordAttendance] ❌ Schedule not found: id=${schedule_id}, instructor_id=${instructor.id}`);
      return res.status(404).json({
        success: false,
        error: {
          code: 'SCHEDULE_NOT_FOUND',
          message: 'Không tìm thấy lớp học hoặc bạn không có quyền truy cập'
        }
      });
    }

    const attendanceDate = new Date(date).toISOString().split('T')[0];
    logger.info(`[recordAttendance] Formatted date: ${attendanceDate}`);

    // ⚡ USE AttendanceService for unified logic
    const recordedStudents = students.map((s) => ({
      student_id: s.student_id,
      status: s.status,
      notes: s.note || s.notes || null
    }));

    logger.info(`[recordAttendance] Step 3: Calling AttendanceService with scheduleId=${schedule.id}, date=${attendanceDate}, students=${recordedStudents.length}, useNewTable=false`);
    logger.info(`[recordAttendance] First 3 students:`, JSON.stringify(recordedStudents.slice(0, 3)));

    let result;
    try {
      result = await AttendanceService.recordAttendance(
        schedule.id,
        attendanceDate,
        recordedStudents,
        userId,
        false // Use OLD schedules table, not course_schedules
      );
      logger.info(`[recordAttendance] ✅ Step 3 SUCCESS: AttendanceService completed`);
      logger.info(`[recordAttendance] Result:`, JSON.stringify(result));
    } catch (serviceError) {
      logger.error(`[recordAttendance] ❌ Step 3 FAILED: AttendanceService error`);
      logger.error(`[recordAttendance] Error details:`, {
        message: serviceError.message,
        stack: serviceError.stack,
        name: serviceError.name,
        code: serviceError.code,
        scheduleId: schedule.id,
        date: attendanceDate,
        studentCount: recordedStudents.length
      });
      throw serviceError;
    }

    const stats = students.reduce(
      (acc, curr) => {
        acc[curr.status] = (acc[curr.status] || 0) + 1;
        return acc;
      },
      { present: 0, absent: 0, excused: 0, late: 0 }
    );

    const totalSessions = students.length;
    const attended = (stats.present || 0) + (stats.late || 0);
    const attendanceRate = totalSessions > 0 ? ((attended / totalSessions) * 100).toFixed(1) : 0;

    logger.info(`[recordAttendance] ✅ SUCCESS: Instructor ${userId} recorded attendance for ${students.length} students`);
    logger.info(`[recordAttendance] Stats:`, stats);
    logger.info(`[recordAttendance] ========== END ==========`);

    res.status(201).json({
      success: true,
      message: 'Attendance recorded successfully',
      data: {
        total_recorded: students.length,
        statistics: {
          ...stats,
          attendance_rate: parseFloat(attendanceRate)
        }
      }
    });
  } catch (error) {
    logger.error('[recordAttendance] ❌❌❌ CATCH ERROR ❌❌❌');
    logger.error('[recordAttendance] Error type:', error.constructor.name);
    logger.error('[recordAttendance] Error message:', error.message);
    logger.error('[recordAttendance] Error stack:', error.stack);
    logger.error('[recordAttendance] Error details:', {
      message: error.message,
      stack: error.stack,
      name: error.name,
      sql: error.sql,
      original: error.original?.message
    });
    logger.error('[recordAttendance] ========== END WITH ERROR ==========');
    
    res.status(500).json({
      success: false,
      error: {
        code: 'RECORD_ATTENDANCE_ERROR',
        message: error.message,
        details: process.env.NODE_ENV === 'development' ? error.stack : undefined
      }
    });
  }
};

/**
 * Get attendance summary for a class
 * GET /api/instructors/attendance/summary/:scheduleId
 */
exports.getAttendanceSummary = async (req, res) => {
  try {
    const { scheduleId } = req.params;

    const schedule = await Schedule.findByPk(scheduleId, {
      attributes: ['id', 'course_id', 'semester', 'academic_year'],
      include: [
        {
          model: Course,
          as: 'course',
          attributes: ['id', 'code', 'name', 'credits']
        }
      ]
    });

    if (!schedule) {
      logger.warn(`[attendance] summary | schedule not found | schedule_id=${scheduleId}`);
      return res.status(404).json({
        success: false,
        error: {
          code: 'SCHEDULE_NOT_FOUND',
          message: 'Không tìm thấy lớp học'
        }
      });
    }

    // 🔍 DEBUG LOGGING
    logger.info(`[attendance] summary | schedule_id=${scheduleId} | course_id=${schedule.course_id} | semester="${schedule.semester}" (type: ${typeof schedule.semester}) | academic_year=${schedule.academic_year} (type: ${typeof schedule.academic_year})`);

    // Use ONLY attendance_records (new table) - consistent with student view
    // Use DISTINCT date to avoid counting duplicates
    let summary = [];

    try {
      // Use shared AttendanceQueryHelper to ensure data consistency with student view
      // Priority: present > late > excused > absent
      // Pass semester and year from schedule to get correct term data
      // Note: attendance_records.year maps to schedules.academic_year
      // Convert semester to integer for matching with attendance_records.semester (int type)
      const semesterInt = parseInt(schedule.semester, 10);
      const yearInt = schedule.academic_year;
      
      logger.info(`[attendance] summary | Calling AttendanceQueryHelper with: courseId=${schedule.course_id}, semester=${semesterInt}, year=${yearInt}`);
      
      const results = await AttendanceQueryHelper.getInstructorAttendanceSummary(
        schedule.course_id, 
        semesterInt, 
        yearInt  // This will be used as 'year' in attendance_records
      );

      summary = results.map(row => ({
        student_id: row.student_id,
        total_sessions: Number(row.total_sessions) || 0,
        present_count: Number(row.present_count) || 0,
        absent_count: Number(row.absent_count) || 0,
        late_count: Number(row.late_count) || 0,
        excused_count: Number(row.excused_count) || 0,
        student: {
          id: row.student_id,
          student_code: row.student_code,
          user: {
            full_name: row.user_full_name,
            email: row.user_email
          }
        }
      }));

      logger.info(`[attendance] summary | loaded ${summary.length} students from attendance_records (course_id=${schedule.course_id})`);
    } catch (err) {
      logger.error('[attendance] summary | attendance_records query failed', {
        message: err.message,
        stack: err.stack,
        courseId: schedule.course_id
      });
    }

    if (!summary.length) {
      logger.warn('[attendance] summary | no rows from attendance_records', {
        scheduleId,
        courseId: schedule.course_id
      });
    }

    // Nếu vẫn chưa có dữ liệu, trả về danh sách SV đăng ký với số liệu 0
    if (!summary.length) {
      const enrollmentWhere = { course_id: schedule.course_id };
      if (schedule.semester) enrollmentWhere.semester = schedule.semester;
      if (schedule.academic_year) enrollmentWhere.academic_year = schedule.academic_year;

      const enrollmentQuery = {
        include: [
          {
            model: Student,
            as: 'student',
            include: [
              {
                model: User,
                as: 'user',
                attributes: ['full_name', 'email']
              }
            ],
            attributes: ['id', 'student_code']
          }
        ],
        order: [[{ model: Student, as: 'student' }, { model: User, as: 'user' }, 'full_name', 'ASC']]
      };

      let enrollments = await Enrollment.findAll({
        ...enrollmentQuery,
        where: enrollmentWhere
      });

      if (!enrollments.length && (schedule.semester || schedule.academic_year)) {
        enrollments = await Enrollment.findAll({
          ...enrollmentQuery,
          where: { course_id: schedule.course_id }
        });
      }

      // Fallback cuối: lấy từ course_schedules
      if (!enrollments.length) {
        const csWhere = { course_id: schedule.course_id };
        if (schedule.semester) csWhere.semester = schedule.semester;
        if (schedule.academic_year && Number.isInteger(Number(schedule.academic_year))) {
          csWhere.year = Number(schedule.academic_year);
        }

        const courseSchedules = await CourseSchedule.findAll({
          where: csWhere,
          attributes: ['student_id'],
          raw: true
        });

        const csStudentIds = [...new Set(courseSchedules.map((c) => c.student_id))];

        if (csStudentIds.length) {
          const students = await Student.findAll({
            where: { id: csStudentIds },
            attributes: ['id', 'student_code'],
            include: [
              {
                model: User,
                as: 'user',
                attributes: ['full_name', 'email']
              }
            ],
            order: [[{ model: User, as: 'user' }, 'full_name', 'ASC']]
          });

          enrollments = students.map((student) => ({
            student
          }));
        }
      }

      summary = enrollments.map((enrollment) => {
        const student = enrollment.student || enrollment.Student || enrollment;
        return {
          student_id: student.id,
          student: {
            id: student.id,
            student_code: student.student_code,
            user: student.user
          },
          total_sessions: 0,
          present_count: 0,
          absent_count: 0,
          late_count: 0,
          excused_count: 0
        };
      });

      logger.info('[attendance] summary | synthesized zero-stats from enrollments', {
        schedule: scheduleId,
        course: schedule.course_id,
        students: summary.length
      });
    }

    const totalSessionsAll = summary.reduce((acc, s) => acc + (Number(s.total_sessions) || 0), 0);
    const totalPresentAll = summary.reduce((acc, s) => acc + (Number(s.present_count) || 0), 0);
    const totalLateAll = summary.reduce((acc, s) => acc + (Number(s.late_count) || 0), 0);
    const totalAbsentAll = summary.reduce((acc, s) => acc + (Number(s.absent_count) || 0), 0);

    logger.info('[attendance] summary | final', {
      schedule: scheduleId,
      course: schedule.course_id,
      records: summary.length,
      totalSessionsAll,
      totalPresentAll,
      totalLateAll,
      totalAbsentAll
    });

    res.json({
      success: true,
      message: 'Attendance summary retrieved successfully',
      data: {
        schedule: {
          id: schedule.id,
          course: schedule.course
        },
        summary
      }
    });
  } catch (error) {
    logger.error('Get attendance summary error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'GET_SUMMARY_ERROR',
        message: error.message
      }
    });
  }
};

/**
 * Export attendance to Excel
 * GET /api/instructors/attendance/export/:scheduleId
 */
exports.exportAttendance = async (req, res) => {
  try {
    const { scheduleId } = req.params;
    const { date_from, date_to } = req.query;

    const schedule = await Schedule.findByPk(scheduleId, {
      include: [
        {
          model: Course,
          as: 'course',
          attributes: ['id', 'code', 'name', 'credits']
        }
      ]
    });

    if (!schedule) {
      logger.warn(`[attendance] export | schedule not found | schedule_id=${scheduleId}`);
      return res.status(404).json({
        success: false,
        error: {
          code: 'SCHEDULE_NOT_FOUND',
          message: 'Không tìm thấy lớp học'
        }
      });
    }

    const where = { schedule_id: scheduleId };
    if (date_from || date_to) {
      where.date = {};
      if (date_from) where.date[Op.gte] = date_from;
      if (date_to) where.date[Op.lte] = date_to;
    }

    const records = await Attendance.findAll({
      where,
      include: [
        {
          model: Student,
          as: 'student',
          include: [
            {
              model: User,
              as: 'user',
              attributes: ['full_name', 'email']
            }
          ],
          attributes: ['id', 'student_code', 'user_id']
        }
      ],
      order: [['date', 'ASC'], ['student_id', 'ASC']]
    });

    logger.info(
      `[attendance] export | schedule=${scheduleId} date_from=${date_from || ''} date_to=${date_to || ''} rows=${records.length}`
    );

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Điểm danh');

    worksheet.mergeCells('A1:F1');
    worksheet.getCell('A1').value = `BẢNG ĐIỂM DANH - ${schedule.course?.name || ''} (${schedule.course?.code || ''})`;
    worksheet.getCell('A1').font = { size: 16, bold: true };
    worksheet.getCell('A1').alignment = { horizontal: 'center', vertical: 'middle' };

    if (date_from || date_to) {
      worksheet.mergeCells('A2:F2');
      const dateRange = `Từ ${date_from || 'đầu'} đến ${date_to || 'nay'}`;
      worksheet.getCell('A2').value = dateRange;
      worksheet.getCell('A2').alignment = { horizontal: 'center' };
    }

    const headerRow = worksheet.addRow(['STT', 'Mã sinh viên', 'Họ tên', 'Ngày', 'Trạng thái', 'Ghi chú']);
    headerRow.font = { bold: true };
    headerRow.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFE0E0E0' }
    };

    records.forEach((record, index) => {
      const statusMap = {
        present: 'Có mặt',
        absent: 'Vắng (không phép)',
        late: 'Đi trễ',
        excused: 'Có phép'
      };

      worksheet.addRow([
        index + 1,
        record.student.student_code,
        record.student.user.full_name,
        new Date(record.date).toLocaleDateString('vi-VN'),
        statusMap[record.status] || record.status,
        record.notes || ''
      ]);
    });

    worksheet.columns.forEach((column) => {
      let maxLength = 0;
      column.eachCell({ includeEmpty: true }, (cell) => {
        const columnLength = cell.value ? cell.value.toString().length : 10;
        if (columnLength > maxLength) {
          maxLength = columnLength;
        }
      });
      column.width = maxLength < 10 ? 10 : maxLength + 2;
    });

    // Generate buffer and send
    const buffer = await workbook.xlsx.writeBuffer();
    
    res.writeHead(200, {
      'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': `attachment; filename=diem-danh-${schedule.course?.code || 'lop'}-${Date.now()}.xlsx`,
      'Content-Length': buffer.length
    });
    res.end(buffer);

    logger.info(`Exported attendance for schedule ${scheduleId} - ${buffer.length} bytes`);
  } catch (error) {
    logger.error('Export attendance error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'EXPORT_ERROR',
        message: error.message
      }
    });
  }
};

module.exports = exports;
