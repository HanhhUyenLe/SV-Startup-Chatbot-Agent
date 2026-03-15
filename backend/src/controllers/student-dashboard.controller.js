/**
 * Student Dashboard Controller
 * Handles dashboard-specific endpoints using the new course_schedules, attendance_records, exams, tuition tables
 * Different from student-api.controller.js which uses the admin Schedule model
 */

const { CourseSchedule, Course, Attendance, AttendanceRecord, Exam, Tuition, Student, StudentGrade } = require('../models');
const { Op } = require('sequelize');
const logger = require('../config/logger');

/**
 * Get student's weekly schedule from course_schedules table
 * GET /api/student/dashboard/schedule
 */
const getWeeklySchedule = async (req, res) => {
  try {
    const userId = req.user.id;
    const { semester, year } = req.query;

    // Find student
    const student = await Student.findOne({ where: { user_id: userId } });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy thông tin sinh viên',
        data: null
      });
    }

    // Get current semester/year or use provided values
    const targetSemester = semester ? parseInt(semester) : 1;
    const targetYear = year ? parseInt(year) : 2024;

    // Fetch course schedules
    const schedules = await CourseSchedule.findAll({
      where: {
        student_id: student.id,
        semester: targetSemester,
        year: targetYear,
        status: 'active'
      },
      include: [
        {
          model: Course,
          as: 'course',
          attributes: ['id', 'code', 'name', 'credits']
        }
      ],
      order: [
        ['day_of_week', 'ASC'],
        ['start_time', 'ASC']
      ]
    });

    // Group by day
    const scheduleByDay = {
      monday: [],
      tuesday: [],
      wednesday: [],
      thursday: [],
      friday: [],
      saturday: [],
      sunday: []
    };

    schedules.forEach(schedule => {
      const daySchedule = {
        id: schedule.id,
        course_code: schedule.course.code,
        course_name: schedule.course.name,
        credits: schedule.course.credits,
        start_time: schedule.start_time,
        end_time: schedule.end_time,
        room: schedule.room,
        building: schedule.building
      };

      scheduleByDay[schedule.day_of_week].push(daySchedule);
    });

    res.json({
      success: true,
      message: 'Lấy lịch học thành công',
      data: {
        schedule_by_day: scheduleByDay,
        total_courses: schedules.length,
        semester: targetSemester,
        year: targetYear
      }
    });
  } catch (error) {
    logger.error('Get weekly schedule error:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi lấy lịch học',
      data: null,
      error: {
        code: 'SCHEDULE_FETCH_ERROR',
        details: [error.message]
      }
    });
  }
};

/**
 * Get student's attendance summary
 * GET /api/student/dashboard/attendance
 */
const getAttendanceSummary = async (req, res) => {
  try {
    const userId = req.user.id;
    const { semester, year } = req.query;

    const student = await Student.findOne({ where: { user_id: userId } });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy thông tin sinh viên',
        data: null
      });
    }

    const targetSemester = semester ? parseInt(semester) : 1;
    const targetYear = year ? parseInt(year) : 2025;

    // 🔍 DEBUG LOGGING
    console.log(`\n[Student Dashboard] getAttendanceSummary:`);
    console.log(`  student_id: ${student.id}, student_code: ${student.student_code}`);
    console.log(`  Query params: semester=${semester}, year=${year}`);
    console.log(`  Target: semester=${targetSemester}, year=${targetYear}`);

    // Get all attendance records from attendance_records table
    const attendanceRecords = await AttendanceRecord.findAll({
      where: {
        student_id: student.id,
        semester: targetSemester,
        year: targetYear
      },
      include: [
        {
          model: Course,
          as: 'course',
          attributes: ['id', 'code', 'name'],
          required: false
        }
      ],
      order: [['attendance_date', 'DESC']]
    });

    console.log(`  Found ${attendanceRecords.length} attendance records\n`);

    // Calculate overall statistics
    const total = attendanceRecords.length;
    const present = attendanceRecords.filter(a => a.status === 'present').length;
    const absent = attendanceRecords.filter(a => a.status === 'absent').length;
    const late = attendanceRecords.filter(a => a.status === 'late').length;

    const attendanceRate = total > 0 ? ((present / total) * 100).toFixed(2) : 0;

    // Group by course
    const byCourse = {};
    attendanceRecords.forEach(record => {
      if (record.course_id) {
        const courseId = record.course_id;
        const courseName = record.course ? record.course.name : `Course ${courseId}`;
        const courseCode = record.course ? record.course.code : '';

        if (!byCourse[courseId]) {
          byCourse[courseId] = {
            course_id: courseId,
            course_code: courseCode,
            course_name: courseName,
            total: 0,
            present: 0,
            absent: 0,
            late: 0
          };
        }

        byCourse[courseId].total++;
        if (record.status) {
          byCourse[courseId][record.status] = (byCourse[courseId][record.status] || 0) + 1;
        }
      }
    });

    // Calculate rate for each course
    Object.keys(byCourse).forEach(courseId => {
      const course = byCourse[courseId];
      course.attendance_rate = course.total > 0 
        ? parseFloat(((course.present / course.total) * 100).toFixed(2))
        : 0;
      
      // Add status based on rate
      if (course.attendance_rate >= 85) {
        course.status = 'good';
      } else if (course.attendance_rate >= 75) {
        course.status = 'warning';
      } else {
        course.status = 'critical';
      }
    });

    // Determine overall status
    let overallStatus = 'good';
    if (attendanceRate < 85) overallStatus = 'warning';
    if (attendanceRate < 75) overallStatus = 'critical';

    res.json({
      success: true,
      message: 'Lấy thống kê điểm danh thành công',
      data: {
        summary: {
          total_classes: total,
          present,
          absent,
          late,
          attendance_rate: parseFloat(attendanceRate),
          status: overallStatus
        },
        by_course: Object.values(byCourse),
        recent_records: attendanceRecords.slice(0, 10).map(r => ({
          date: r.attendance_date,
          course: r.course ? r.course.name : 'N/A',
          status: r.status,
          notes: r.notes
        }))
      }
    });
  } catch (error) {
    logger.error('Get attendance summary error:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi lấy thống kê điểm danh',
      data: null,
      error: {
        code: 'ATTENDANCE_FETCH_ERROR',
        details: [error.message]
      }
    });
  }
};

/**
 * Get upcoming exams for student
 * GET /api/student/dashboard/exams
 */
const getUpcomingExams = async (req, res) => {
  try {
    const userId = req.user.id;
    const { semester, year, limit } = req.query;

    const student = await Student.findOne({ where: { user_id: userId } });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy thông tin sinh viên',
        data: null
      });
    }

    const targetSemester = semester || '1';
    const targetYear = year ? parseInt(year) : 2025;
    const examLimit = limit ? parseInt(limit) : 10;

    // Get student's course IDs
    const studentCourses = await CourseSchedule.findAll({
      where: {
        student_id: student.id,
        semester: parseInt(targetSemester),
        year: targetYear,
        status: 'active'
      },
      attributes: ['course_id']
    });

    const courseIds = studentCourses.map(sc => sc.course_id);

    if (courseIds.length === 0) {
      return res.json({
        success: true,
        message: 'Sinh viên chưa đăng ký môn học nào',
        data: {
          exams: [],
          total: 0
        }
      });
    }

    // Get upcoming exams for these courses
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const exams = await Exam.findAll({
      where: {
        course_id: courseIds,
        semester: targetSemester,
        academic_year: targetYear,
        exam_date: {
          [Op.gte]: today
        },
        status: {
          [Op.in]: ['scheduled', 'ongoing']
        }
      },
      include: [
        {
          model: Course,
          as: 'course',
          attributes: ['id', 'code', 'name', 'credits']
        }
      ],
      order: [
        ['exam_date', 'ASC'],
        ['exam_time', 'ASC']
      ],
      limit: examLimit
    });

    // Format exams with countdown
    const formattedExams = exams.map(exam => {
      const examDate = new Date(exam.exam_date);
      const daysUntil = Math.ceil((examDate - today) / (1000 * 60 * 60 * 24));

      return {
        id: exam.id,
        course_code: exam.course.code,
        course_name: exam.course.name,
        exam_type: exam.exam_type,
        exam_date: exam.exam_date,
        exam_time: exam.exam_time,
        duration: exam.duration,
        room: exam.room,
        building: exam.building,
        status: exam.status,
        days_until: daysUntil,
        is_soon: daysUntil <= 7
      };
    });

    res.json({
      success: true,
      message: 'Lấy lịch thi thành công',
      data: {
        exams: formattedExams,
        total: formattedExams.length,
        upcoming_count: formattedExams.filter(e => e.days_until <= 7).length
      }
    });
  } catch (error) {
    logger.error('Get upcoming exams error:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi lấy lịch thi',
      data: null,
      error: {
        code: 'EXAM_FETCH_ERROR',
        details: [error.message]
      }
    });
  }
};

/**
 * Get tuition payment status
 * GET /api/student/dashboard/tuition
 */
const getTuitionStatus = async (req, res) => {
  try {
    const userId = req.user.id;
    const { semester, year } = req.query;

    const student = await Student.findOne({ where: { user_id: userId } });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy thông tin sinh viên',
        data: null
      });
    }

    const targetSemester = semester || '1';
    const targetYear = year ? parseInt(year) : 2025;

    // Get tuition records
    const tuitionRecords = await Tuition.findAll({
      where: {
        student_id: student.id,
        semester: targetSemester,
        academic_year: targetYear
      },
      order: [['due_date', 'DESC']]
    });

    if (tuitionRecords.length === 0) {
      return res.json({
        success: true,
        message: 'Chưa có thông tin học phí',
        data: {
          records: [],
          summary: {
            total_fee: 0,
            total_paid: 0,
            total_debt: 0,
            status: 'unknown'
          }
        }
      });
    }

    // Calculate totals
    let totalFee = 0;
    let totalPaid = 0;

    tuitionRecords.forEach(record => {
      totalFee += parseFloat(record.total_amount || 0);
      totalPaid += parseFloat(record.paid_amount || 0);
    });

    const totalDebt = totalFee - totalPaid;

    // Determine overall status
    let overallStatus = 'paid';
    if (totalDebt > 0) {
      // Check if any tuition is overdue
      const today = new Date();
      const hasOverdue = tuitionRecords.some(r => {
        return r.status === 'overdue' || (new Date(r.due_date) < today && r.status !== 'paid');
      });

      overallStatus = hasOverdue ? 'overdue' : 'partial';
    }

    // Format records
    const formattedRecords = tuitionRecords.map(record => ({
      id: record.id,
      semester: record.semester,
      academic_year: record.academic_year,
      total_amount: parseFloat(record.total_amount),
      paid_amount: parseFloat(record.paid_amount),
      debt_amount: parseFloat(record.total_amount) - parseFloat(record.paid_amount),
      due_date: record.due_date,
      status: record.status,
      notes: record.notes,
      is_overdue: record.status === 'overdue' || (new Date(record.due_date) < new Date() && record.status !== 'paid')
    }));

    res.json({
      success: true,
      message: 'Lấy thông tin học phí thành công',
      data: {
        records: formattedRecords,
        summary: {
          total_fee: totalFee,
          total_paid: totalPaid,
          total_debt: totalDebt,
          status: overallStatus,
          payment_rate: totalFee > 0 ? parseFloat(((totalPaid / totalFee) * 100).toFixed(2)) : 0
        }
      }
    });
  } catch (error) {
    logger.error('Get tuition status error:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi lấy thông tin học phí',
      data: null,
      error: {
        code: 'TUITION_FETCH_ERROR',
        details: [error.message]
      }
    });
  }
};

/**
 * Get student's grades and GPA
 * GET /api/student/dashboard/grades
 */
const getStudentGrades = async (req, res) => {
  try {
    const userId = req.user.id;
    const { semester, year } = req.query;

    const student = await Student.findOne({ where: { user_id: userId } });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy thông tin sinh viên',
        data: null
      });
    }

    const targetSemester = semester || null;

    // Build where clause
    const where = { student_id: student.id };
    if (targetSemester) where.semester = targetSemester;

    // Get all grades
    const grades = await StudentGrade.findAll({
      where,
      include: [
        {
          model: Course,
          as: 'course',
          attributes: ['id', 'code', 'name', 'credits']
        }
      ],
      order: [
        ['semester', 'DESC'],
        ['created_at', 'DESC']
      ]
    });

    // Calculate GPA
    let totalCredits = 0;
    let totalPoints = 0;
    const gradeData = grades.map(grade => {
      const credits = grade.course?.credits || grade.credits || 0;
      const gpaScore = grade.gpa_score || 0;
      totalCredits += credits;
      totalPoints += gpaScore * credits;

      return {
        id: grade.id,
        course_code: grade.course?.code || grade.course_code,
        course_name: grade.course?.name || grade.course_name,
        credits: credits,
        attendance_score: grade.attendance_score,
        midterm_score: grade.midterm_score,
        final_score: grade.final_score,
        total_score: grade.total_score,
        grade: grade.grade,
        gpa_score: gpaScore,
        semester: grade.semester,
        status: grade.status
      };
    });

    let gpa = totalCredits > 0 ? parseFloat((totalPoints / totalCredits).toFixed(2)) : 0;

    // Đồng bộ GPA vào bảng students để frontend (profile/home) nhất quán với trang admin/grades
    await Student.update({ gpa }, { where: { id: student.id } });

    // Get recent grades (last 5)
    const recentGrades = gradeData.slice(0, 5);

    res.json({
      success: true,
      message: 'Lấy thông tin điểm thành công',
      data: {
        gpa: gpa,
        total_credits: totalCredits,
        total_courses: grades.length,
        recent_grades: recentGrades,
        all_grades: gradeData,
        semester: targetSemester
      }
    });
  } catch (error) {
    logger.error('Get student grades error:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi lấy thông tin điểm',
      data: null,
      error: {
        code: 'GRADES_FETCH_ERROR',
        details: [error.message]
      }
    });
  }
};

module.exports = {
  getWeeklySchedule,
  getAttendanceSummary,
  getUpcomingExams,
  getTuitionStatus,
  getStudentGrades
};
