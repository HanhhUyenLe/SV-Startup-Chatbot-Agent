/**
 * ============================================================
 * ATTENDANCE SERVICE - CENTRALIZED LOGIC
 * ============================================================
 * 
 * Mục đích:
 * - Đảm bảo logic điểm danh ĐỒNG NHẤT cho Instructor, Student, Admin
 * - Tự động tính điểm chuyên cần và cập nhật GPA
 * - Kích hoạt cảnh báo khi sinh viên vắng quá nhiều
 * 
 * Flow:
 * 1. Instructor điểm danh → recordAttendance()
 * 2. Tự động cập nhật: attendance_score trong student_grades
 * 3. Tự động tính lại GPA
 * 4. Kiểm tra ngưỡng cảnh báo (80%, 70%)
 * 5. Đồng bộ sang Student & Admin views
 */

const { Op } = require('sequelize');
const { sequelize } = require('../config/database');
const {
  Attendance,
  AttendanceRecord,
  Student,
  StudentGrade,
  Course,
  Schedule,
  CourseSchedule,
  Enrollment
} = require('../models');
const GradeService = require('./GradeService');
const logger = require('../config/logger');
const AttendanceQueryHelper = require('../helpers/AttendanceQueryHelper');

class AttendanceService {
  /**
   * ============================================
   * 1. RECORD ATTENDANCE (For Instructor)
   * ============================================
   * Input:
   * - scheduleId: ID của buổi học (schedule hoặc course_schedule)
   * - date: ngày điểm danh
   * - students: [{ student_id, status, note }]
   * - recordedBy: user_id của giảng viên
   * 
   * Logic:
   * 1. Validate schedule thuộc về instructor
   * 2. Upsert attendance records (update nếu đã tồn tại)
   * 3. Tính attendance_score cho từng sinh viên
   * 4. Cập nhật vào student_grades
   * 5. Recalculate GPA
   * 6. Check warning thresholds
   */
  static async recordAttendance(scheduleId, date, students, recordedBy, useNewTable = true) {
    // Increase transaction timeout for large bulk operations
    const transaction = await sequelize.transaction({
      timeout: 30000 // 30 seconds timeout
    });

    try {
      logger.info(`[AttendanceService] Recording attendance for schedule=${scheduleId}, date=${date}, students=${students.length}, useNewTable=${useNewTable}`);

      // Get schedule info (course_id, semester, year)
      let schedule;
      let courseId;
      let semester = 1;
      let year = new Date().getFullYear();
      let courseCode;

      if (useNewTable) {
        logger.info(`[AttendanceService] Querying course_schedules table with scheduleId=${scheduleId}`);
        // Use course_schedules table (NEW system)
        schedule = await CourseSchedule.findByPk(scheduleId, {
          include: [{ model: Course, as: 'course', attributes: ['id', 'code', 'name', 'credits'] }]
        });

        if (!schedule) {
          throw new Error('Schedule not found');
        }

        courseId = schedule.course_id;
        courseCode = schedule.course?.code;
        semester = schedule.semester || 1;
        year = schedule.academic_year || year;

      } else {
        // Use schedules table (OLD system)
        logger.info(`[AttendanceService] Querying schedules table with scheduleId=${scheduleId}`);
        
        schedule = await Schedule.findByPk(scheduleId, {
          include: [{ model: Course, as: 'course', attributes: ['id', 'code', 'name', 'credits'] }],
          attributes: ['id', 'course_id', 'semester'] // schedules table doesn't have 'year' column
        });

        logger.info(`[AttendanceService] Schedule found: ${!!schedule}, courseId=${schedule?.course_id}, semester=${schedule?.semester}`);

        if (!schedule) {
          logger.error(`[AttendanceService] Schedule ${scheduleId} not found in schedules table`);
          throw new Error('Schedule not found');
        }

        courseId = schedule.course_id;
        courseCode = schedule.course?.code;
        
        // attendance_records table expects INTEGER semester (1 or 2) and INTEGER year
        const dateObj = new Date(date);
        year = dateObj.getFullYear();
        
        // Try to extract semester number from schedule.semester string
        if (schedule.semester) {
          // Schedule.semester could be "1", "2", "HK1-2024-2025", "2024-1", etc.
          const semesterMatch = schedule.semester.toString().match(/(\d)/);
          if (semesterMatch) {
            semester = parseInt(semesterMatch[1]);
            logger.info(`[AttendanceService] Extracted semester number from schedule: ${semester}`);
          } else {
            // Fallback: calculate from date
            semester = dateObj.getMonth() >= 8 ? 1 : 2; // Sep-Jan = HK1, Feb-Aug = HK2
            logger.warn(`[AttendanceService] Could not parse semester from "${schedule.semester}", using date: ${semester}`);
          }
        } else {
          // Fallback: calculate semester from date
          semester = dateObj.getMonth() >= 8 ? 1 : 2;
          logger.info(`[AttendanceService] No semester in schedule, calculated from date: ${semester}`);
        }
        
        logger.info(`[AttendanceService] Using semester=${semester} (INTEGER), year=${year} (INTEGER)`);
      }

      // Validate critical data
      if (!courseId) {
        logger.error(`[AttendanceService] Missing course_id for schedule ${scheduleId}`);
        throw new Error('Schedule does not have a valid course_id');
      }

      if (!courseCode) {
        logger.warn(`[AttendanceService] Missing course code, fetching from database with courseId=${courseId}`);
        // Fetch course code directly
        const course = await Course.findByPk(courseId, { attributes: ['code'] });
        if (course) {
          courseCode = course.code;
          logger.info(`[AttendanceService] Course code retrieved: ${courseCode}`);
        } else {
          logger.error(`[AttendanceService] Course ${courseId} not found`);
          throw new Error(`Course with ID ${courseId} not found`);
        }
      }

      logger.info(`[AttendanceService] Course: ${courseCode}, Semester: ${semester}, Year: ${year}`);

      // Upsert attendance records with batch processing
      const attendanceResults = [];
      const errors = [];
      const BATCH_SIZE = 50; // Process 50 students at a time

      // Process in batches to avoid overwhelming the database
      for (let i = 0; i < students.length; i += BATCH_SIZE) {
        const batch = students.slice(i, i + BATCH_SIZE);
        logger.info(`[AttendanceService] Processing batch ${Math.floor(i / BATCH_SIZE) + 1}/${Math.ceil(students.length / BATCH_SIZE)} (${batch.length} students)`);

        for (const student of batch) {
          const { student_id, status, note } = student;

          try {
            if (useNewTable) {
              // Use attendance_records table
              // CRITICAL: Must include semester + year in conflictFields to match unique constraint
              await AttendanceRecord.upsert(
                {
                  student_id,
                  course_id: courseId,
                  schedule_id: scheduleId,
                  attendance_date: date,
                  status,
                  notes: note || null,
                  semester,
                  year,
                  created_at: new Date(),
                  updated_at: new Date()
                },
                {
                  conflictFields: ['student_id', 'course_id', 'attendance_date', 'semester', 'year'],
                  transaction
                }
              );

              attendanceResults.push({ student_id, status });

            } else {
              // Use attendance table
              await Attendance.upsert(
                {
                  schedule_id: scheduleId,
                  student_id,
                  date,
                  status,
                  notes: note || null,
                  recorded_by: recordedBy,
                  created_at: new Date(),
                  updated_at: new Date()
                },
                {
                  conflictFields: ['schedule_id', 'student_id', 'date'],
                  transaction
                }
              );

              // SYNC to attendance_records for student view
              // Use upsert to prevent duplicate key errors
              // FIX: Set schedule_id to NULL due to FK constraint mismatch
              // (attendance_records.schedule_id references course_schedules.id, not schedules.id)
              // CRITICAL: Must include semester + year in conflictFields to match unique constraint
              await AttendanceRecord.upsert(
                {
                  student_id,
                  course_id: courseId,
                  schedule_id: null, // Set NULL to avoid FK constraint error
                  attendance_date: date,
                  status,
                  notes: note || null,
                  semester,
                  year,
                  created_at: new Date(),
                  updated_at: new Date()
                },
                {
                  conflictFields: ['student_id', 'course_id', 'attendance_date', 'semester', 'year'],
                  transaction
                }
              );

              attendanceResults.push({ student_id, status });
            }

            logger.debug(`[AttendanceService] ✓ Student ${student_id}: status=${status}`);
          } catch (studentError) {
            logger.error(`[AttendanceService] ✗ Failed to record attendance for student ${student_id}:`, studentError.message);
            errors.push({ student_id, error: studentError.message });
            // Continue processing other students instead of failing entire batch
          }
        }
      }

      // Calculate attendance scores for all students in this schedule
      // NOTE: updateAttendanceScores WITH transaction parameter BUT GPA recalc happens AFTER commit
      logger.info(`[AttendanceService] Step 4: Updating attendance scores...`);
      const studentIdsForGPA = students.map(s => s.student_id);
      try {
        await this.updateAttendanceScores(scheduleId, courseCode, semester, year, studentIdsForGPA, useNewTable, transaction);
        logger.info(`[AttendanceService] Step 4: ✅ Attendance scores updated`);
      } catch (scoreError) {
        logger.error(`[AttendanceService] Step 4: ⚠️ Failed to update scores (non-fatal):`, scoreError.message);
        // Don't fail the entire transaction if score update fails
        // Attendance records are still saved
      }

      await transaction.commit();
      logger.info(`[AttendanceService] Transaction committed successfully`);

      // AFTER commit, recalculate GPA for all affected students (no transaction lock!)
      logger.info(`[AttendanceService] Step 5: Recalculating GPA for ${studentIdsForGPA.length} students (async)...`);
      const gpaErrors = [];
      for (const studentId of studentIdsForGPA) {
        try {
          await GradeService.updateStudentGPA(studentId);
          logger.info(`[AttendanceService] ✅ GPA recalculated for student=${studentId}`);
        } catch (gpaError) {
          logger.error(`[AttendanceService] ❌ Failed to recalculate GPA for student=${studentId}:`, gpaError.message);
          gpaErrors.push({ studentId, error: gpaError.message });
        }
      }

      logger.info(`[AttendanceService] ✅ Attendance recorded successfully for ${attendanceResults.length}/${students.length} students (${errors.length} errors, ${gpaErrors.length} GPA errors)`);

      return {
        success: true,
        recordsProcessed: attendanceResults.length,
        errors: errors.length > 0 ? errors : undefined,
        gpaErrors: gpaErrors.length > 0 ? gpaErrors : undefined,
        newRecords: attendanceResults.filter(r => r.created).length,
        updatedRecords: attendanceResults.filter(r => !r.created).length
      };

    } catch (error) {
      await transaction.rollback();
      logger.error('[AttendanceService] Error recording attendance:', error);
      throw error;
    }
  }

  /**
   * ============================================
   * 2. UPDATE ATTENDANCE SCORES
   * ============================================
   * Tính attendance_score = (present + late) / total * 10
   * Cập nhật vào student_grades
   * Tự động recalculate GPA
   */
  static async updateAttendanceScores(scheduleId, courseCode, semester, year, studentIds, useNewTable = true, transaction = null) {
    try {
      logger.info(`[AttendanceService] Updating attendance scores for schedule=${scheduleId}, course=${courseCode}`);

      const stats = [];

      if (useNewTable) {
        // Query from attendance_records
        const [results] = await sequelize.query(
          `SELECT 
             student_id,
             COUNT(*) as total,
             SUM(CASE WHEN status IN ('present','late') THEN 1 ELSE 0 END) as attended
           FROM attendance_records
           WHERE course_id = (SELECT id FROM courses WHERE code = :courseCode)
             AND semester = :semester
             AND year = :year
             ${studentIds && studentIds.length > 0 ? 'AND student_id IN (:studentIds)' : ''}
           GROUP BY student_id`,
          {
            replacements: { courseCode, semester, year, studentIds: studentIds || [] },
            transaction
          }
        );
        stats.push(...results);

      } else {
        // Query from attendance
        const [results] = await sequelize.query(
          `SELECT 
             student_id,
             COUNT(*) as total,
             SUM(CASE WHEN status IN ('present','late') THEN 1 ELSE 0 END) as attended
           FROM attendance
           WHERE schedule_id = :scheduleId
             ${studentIds && studentIds.length > 0 ? 'AND student_id IN (:studentIds)' : ''}
           GROUP BY student_id`,
          {
            replacements: { scheduleId, studentIds: studentIds || [] },
            transaction
          }
        );
        stats.push(...results);
      }

      const affectedStudentIds = new Set();

      // Update attendance_score in student_grades
      for (const stat of stats) {
        const attended = Number(stat.attended || 0);
        const total = Number(stat.total || 0);
        const attendanceScore = total > 0 ? parseFloat(((attended / total) * 10).toFixed(2)) : 0;

        try {
          // Try to update by exact semester match first
          let [updated] = await StudentGrade.update(
            { attendance_score: attendanceScore },
            {
              where: {
                student_id: stat.student_id,
                course_code: courseCode,
                semester: semester
              },
              transaction
            }
          );

          // If no match, try to find by course_code only (all semesters)
          if (updated === 0) {
            logger.info(`[AttendanceService] No exact semester match, trying course_code only for student=${stat.student_id}`);
            
            [updated] = await StudentGrade.update(
              { attendance_score: attendanceScore },
              {
                where: {
                  student_id: stat.student_id,
                  course_code: courseCode
                },
                transaction
              }
            );
          }

          if (updated > 0) {
            logger.info(`[AttendanceService] ✅ Updated attendance_score=${attendanceScore} for student=${stat.student_id}, course=${courseCode}`);
            affectedStudentIds.add(stat.student_id);
          } else {
            logger.warn(`[AttendanceService] ⚠️ No grade record found for student=${stat.student_id}, course=${courseCode}, semester=${semester}`);
          }
        } catch (updateError) {
          logger.error(`[AttendanceService] ❌ Failed to update attendance score for student=${stat.student_id}:`, updateError.message);
          // Continue with other students
        }
      }

      // NOTE: GPA recalculation moved OUT of this function to avoid deadlock
      // It's now called AFTER transaction commit in recordAttendance()
      logger.info(`[AttendanceService] Attendance scores updated for ${affectedStudentIds.size} students (GPA recalc will happen after commit)`);

      return { affectedStudents: affectedStudentIds.size };

    } catch (error) {
      logger.error('[AttendanceService] Error updating attendance scores:', error);
      throw error;
    }
  }

  /**
   * ============================================
   * 3. GET ATTENDANCE SUMMARY (For Student/Admin)
   * ============================================
   * Returns:
   * - Overall attendance rate
   * - Per-course attendance
   * - Warning status (< 80% = at risk, < 70% = critical)
   */
  static async getAttendanceSummary(studentId, useNewTable = true) {
    try {
      logger.info(`[AttendanceService] Getting attendance summary for student=${studentId}`);

      // Auto-fix những bản ghi attendance_records ghi nhầm course_id = schedule_id
      try {
        const [fixedRows] = await sequelize.query(
          `UPDATE attendance_records ar
             JOIN schedules s ON ar.course_id = s.id
            SET ar.course_id = s.course_id
          WHERE s.course_id <> s.id`
        );
        if (fixedRows) {
          logger.warn('[AttendanceService] Auto-fixed attendance_records course_id from schedules', { rows: fixedRows });
        }
      } catch (fixErr) {
        logger.error('[AttendanceService] Failed to auto-fix attendance_records course_id', { error: fixErr.message });
      }

      let courses = [];

      if (useNewTable) {
        // Use shared AttendanceQueryHelper to ensure data consistency with instructor view
        // Priority: present > late > excused > absent
        const results = await AttendanceQueryHelper.getStudentAttendanceSummary(studentId);
        courses = results;

      } else {
        // Query from attendance
        const results = await sequelize.query(
          `SELECT 
             c.id as course_id,
             c.code as course_code,
             c.name as course_name,
             YEAR(a.date) as year,
             CASE WHEN MONTH(a.date) >= 9 THEN 1 ELSE 2 END as semester,
             MAX(u.full_name) as instructor_name,
             COUNT(DISTINCT a.date) as total_sessions,
             SUM(CASE WHEN a.status = 'present' THEN 1 ELSE 0 END) as present,
             SUM(CASE WHEN a.status = 'late' THEN 1 ELSE 0 END) as late,
             SUM(CASE WHEN a.status = 'absent' THEN 1 ELSE 0 END) as absent,
             SUM(CASE WHEN a.status = 'excused' THEN 1 ELSE 0 END) as excused
           FROM attendance a
           JOIN schedules s ON a.schedule_id = s.id
           JOIN courses c ON s.course_id = c.id
           LEFT JOIN instructors i ON s.instructor_id = i.id
           LEFT JOIN users u ON i.user_id = u.id
           WHERE a.student_id = :studentId
           GROUP BY c.id, c.code, c.name, year, semester
           ORDER BY year DESC, semester DESC, c.code ASC
           LIMIT 16`,
          {
            replacements: { studentId },
            type: sequelize.QueryTypes.SELECT
          }
        );
        courses = results;
      }

      // Chỉ lấy học kỳ/năm mới nhất cho mỗi course_id để khớp view giảng viên
      if (courses && courses.length > 0) {
        const latestByCourse = {};
        courses.forEach(c => {
          const year = Number(c.year) || 0;
          const semester = Number(c.semester) || 0;
          const key = c.course_id;
          if (!latestByCourse[key]) {
            latestByCourse[key] = { year, semester };
          } else {
            const cur = latestByCourse[key];
            if (year > cur.year || (year === cur.year && semester > cur.semester)) {
              latestByCourse[key] = { year, semester };
            }
          }
        });

        courses = courses.filter(c => {
          const latest = latestByCourse[c.course_id];
          return Number(c.year) === latest.year && Number(c.semester) === latest.semester;
        });
      }

      // Calculate rates and status
      const coursesWithRates = courses.map(c => {
        const totalSessions = Number(c.total_sessions || 0);
        const attended = Number(c.attended || 0);
        const present = Number(c.present || 0);
        const late = Number(c.late || 0);
        const absent = Number(c.absent || 0);
        const excused = Number(c.excused || 0);

        // Debug log for first course
        if (c.course_code === 'CNTT101') {
          logger.info('[DEBUG] CNTT101 data:', {
            total_sessions: totalSessions,
            attended,
            present,
            late,
            absent,
            excused,
            sum: present + late + absent + excused
          });
        }

        const attendanceRate = totalSessions > 0 ? ((attended / totalSessions) * 100).toFixed(1) : '0.0';

        let status = 'good';
        if (parseFloat(attendanceRate) < 70) status = 'critical';
        else if (parseFloat(attendanceRate) < 80) status = 'warning';

        return {
          course_id: c.course_id,
          course_code: c.course_code,
          course_name: c.course_name,
          instructor_name: c.instructor_name || 'Chưa phân công',
          semester: c.semester,
          year: c.year,
          total_sessions: totalSessions,
          attended,
          present,
          late,
          absent,
          excused,
          attendance_rate: parseFloat(attendanceRate),
          status
        };
      });

      // Overall stats - use attended field instead of present + late
      const totalSessions = coursesWithRates.reduce((sum, c) => sum + c.total_sessions, 0);
      const totalAttended = coursesWithRates.reduce((sum, c) => sum + c.attended, 0);
      const overallRate = totalSessions > 0 ? ((totalAttended / totalSessions) * 100).toFixed(1) : '0.0';

      return {
        student_id: studentId,
        overall_attendance_rate: parseFloat(overallRate),
        total_sessions: totalSessions,
        courses: coursesWithRates,
        at_risk_courses: coursesWithRates.filter(c => c.status !== 'good')
      };

    } catch (error) {
      logger.error('[AttendanceService] Error getting attendance summary:', error);
      throw error;
    }
  }

  /**
   * ============================================
   * 4. CHECK ATTENDANCE WARNINGS
   * ============================================
   * Returns courses where student is at risk of being banned from exam
   */
  static async checkAttendanceWarnings(studentId) {
    try {
      const summary = await this.getAttendanceSummary(studentId);

      const warnings = summary.at_risk_courses.map(course => {
        // Calculate absences allowed (20% of total for warning, 30% for critical)
        const criticalThreshold = 0.7; // 70%
        const warningThreshold = 0.8;  // 80%
        const absencesAllowed = course.status === 'critical' 
          ? Math.floor(course.total_sessions * 0.3)  // 30% for critical
          : Math.floor(course.total_sessions * 0.2); // 20% for warning

        return {
          course_id: course.course_id,
          course_code: course.course_code,
          course_name: course.course_name,
          attendance_rate: course.attendance_rate,
          absent_count: course.absent,
          absences_allowed: absencesAllowed,
          threshold: course.status === 'critical' ? criticalThreshold * 100 : warningThreshold * 100,
          warning_level: course.status === 'critical' ? 'danger' : 'warning',
          message: course.status === 'critical' 
            ? `Nguy cơ cấm thi! Chuyên cần dưới 70% (${course.attendance_rate}%)`
            : `Cảnh báo chuyên cần! Dưới 80% (${course.attendance_rate}%)`
        };
      });

      return {
        has_warnings: warnings.length > 0,
        warnings
      };

    } catch (error) {
      logger.error('[AttendanceService] Error checking attendance warnings:', error);
      throw error;
    }
  }

  /**
   * ============================================
   * 5. GET ATTENDANCE ROSTER (For Instructor)
   * ============================================
   * Returns list of students with their current attendance status for a specific date
   */
  static async getAttendanceRoster(scheduleId, date, useNewTable = true) {
    try {
      logger.info(`[AttendanceService] Getting attendance roster for schedule=${scheduleId}, date=${date}`);

      let schedule;
      let courseId;

      if (useNewTable) {
        schedule = await CourseSchedule.findByPk(scheduleId, {
          include: [{ model: Course, as: 'course' }]
        });
      } else {
        schedule = await Schedule.findByPk(scheduleId, {
          include: [{ model: Course, as: 'course' }]
        });
      }

      if (!schedule) {
        throw new Error('Schedule not found');
      }

      courseId = schedule.course_id;

      // Get enrolled students
      const enrollments = await Enrollment.findAll({
        where: { course_id: courseId },
        include: [
          {
            model: Student,
            as: 'student',
            include: [
              { model: User, as: 'user', attributes: ['full_name', 'email'] },
              { model: Major, as: 'major', attributes: ['name', 'code'] }
            ]
          }
        ]
      });

      // Get existing attendance records for this date
      let attendanceRecords = [];

      if (useNewTable) {
        attendanceRecords = await AttendanceRecord.findAll({
          where: {
            course_id: courseId,
            attendance_date: date
          }
        });
      } else {
        attendanceRecords = await Attendance.findAll({
          where: {
            schedule_id: scheduleId,
            date
          }
        });
      }

      const attendanceMap = new Map();
      attendanceRecords.forEach(record => {
        attendanceMap.set(record.student_id, {
          status: record.status,
          notes: record.notes
        });
      });

      // Build roster
      const roster = enrollments.map(enrollment => {
        const student = enrollment.student;
        const attendance = attendanceMap.get(student.id);

        return {
          student_id: student.id,
          student_code: student.student_code,
          full_name: student.user?.full_name,
          email: student.user?.email,
          major: student.major?.name,
          major_code: student.major?.code,
          status: attendance?.status || null,
          notes: attendance?.notes || null,
          is_recorded: !!attendance
        };
      });

      return {
        schedule_id: scheduleId,
        course_code: schedule.course?.code,
        course_name: schedule.course?.name,
        date,
        total_students: roster.length,
        recorded: roster.filter(r => r.is_recorded).length,
        roster: roster.sort((a, b) => a.student_code.localeCompare(b.student_code))
      };

    } catch (error) {
      logger.error('[AttendanceService] Error getting attendance roster:', error);
      throw error;
    }
  }
}

module.exports = AttendanceService;
