// backend/src/controllers/student/schedule.controller.js
const Enrollment = require('../../models/enrollment.model');
const Course = require('../../models/course.model');
const Schedule = require('../../models/schedule.model');
const Instructor = require('../../models/instructor.model');
const User = require('../../models/user.model');
const logger = require('../../config/logger');

/**
 * Get student's weekly class schedule
 * GET /api/student/schedule
 */
exports.getStudentSchedule = async (req, res) => {
  try {
    const studentId = req.user.student_id;
    const { semester, academic_year } = req.query;

    if (!studentId) {
      return res.status(400).json({
        success: false,
        message: 'Student ID not found in session',
        data: null
      });
    }

    // Build query filter
    const enrollmentFilter = {
      student_id: studentId,
      status: 'enrolled' // Only current enrollments
    };

    // Add optional filters
    if (semester) {
      enrollmentFilter.semester = semester;
    }
    if (academic_year) {
      enrollmentFilter.academic_year = academic_year;
    }

    // Get student's enrolled courses
    const enrollments = await Enrollment.findAll({
      where: enrollmentFilter,
      include: [
        {
          model: Course,
          as: 'course',
          attributes: ['id', 'code', 'name', 'credits']
        }
      ]
    });

    if (enrollments.length === 0) {
      return res.status(200).json({
        success: true,
        message: 'No enrolled courses found',
        data: {
          schedules: [],
          total_courses: 0,
          total_credits: 0
        }
      });
    }

    // Extract course IDs
    const courseIds = enrollments.map(e => e.course_id);

    // Get schedules for those courses
    const schedules = await Schedule.findAll({
      where: {
        course_id: courseIds
      },
      include: [
        {
          model: Course,
          as: 'course',
          attributes: ['id', 'code', 'name', 'credits']
        },
        {
          model: Instructor,
          as: 'instructor',
          attributes: ['id', 'name', 'email', 'phone'],
          include: [
            {
              model: User,
              as: 'user',
              attributes: ['full_name']
            }
          ]
        }
      ],
      order: [
        ['day_of_week', 'ASC'],
        ['start_time', 'ASC']
      ]
    });

    // Calculate total credits
    const totalCredits = enrollments.reduce((sum, e) => {
      return sum + (e.course?.credits || 0);
    }, 0);

    // Tổ chức lịch theo ngày trong tuần (format mà frontend expect)
    const daysOfWeek = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
    const dayVietnamese = {
      'monday': 'Thứ 2',
      'tuesday': 'Thứ 3',
      'wednesday': 'Thứ 4',
      'thursday': 'Thứ 5',
      'friday': 'Thứ 6',
      'saturday': 'Thứ 7',
      'sunday': 'Chủ nhật'
    };

    const dayMap = {
      1: 'monday',
      2: 'tuesday',
      3: 'wednesday',
      4: 'thursday',
      5: 'friday',
      6: 'saturday',
      7: 'sunday'
    };

    // Tạo schedule array theo format DaySchedule[]
    const schedule = daysOfWeek.map(day => {
      const daySchedules = schedules.filter(s => dayMap[s.day_of_week] === day);
      
      return {
        day: day,
        day_vi: dayVietnamese[day],
        classes: daySchedules.map(s => ({
          id: s.id,
          course_code: s.course?.code || 'N/A',
          course_name: s.course?.name || 'Chưa xác định',
          credits: s.course?.credits || 0,
          room: s.room || 'TBA',
          building: s.room ? (s.room.startsWith('Lab') ? 'Phòng Lab' : 'Tòa nhà ' + s.room.charAt(0)) : 'TBA',
          instructor: s.instructor?.user?.full_name || s.instructor?.name || 'Chưa phân công',
          instructor_title: s.instructor?.title || '',
          start_time: s.start_time ? s.start_time.substring(0, 5) : '',
          end_time: s.end_time ? s.end_time.substring(0, 5) : '',
          status: s.status || 'scheduled',
          capacity: `${s.enrolled_count || 0}/${s.max_students || 0}`,
          semester: s.semester || semester
        }))
      };
    });

    // Lấy lịch học hôm nay
    const today = new Date();
    const todayDayName = daysOfWeek[today.getDay() === 0 ? 6 : today.getDay() - 1];
    const todayClasses = schedules
      .filter(s => dayMap[s.day_of_week] === todayDayName)
      .map(s => ({
        id: s.id,
        courseCode: s.course?.code || 'N/A',
        courseName: s.course?.name || 'Chưa xác định',
        startTime: s.start_time ? s.start_time.substring(0, 5) : '',
        endTime: s.end_time ? s.end_time.substring(0, 5) : '',
        room: s.room || 'TBA',
        building: s.room ? (s.room.startsWith('Lab') ? 'Phòng Lab' : 'Tòa nhà ' + s.room.charAt(0)) : 'TBA',
        instructor: s.instructor?.user?.full_name || s.instructor?.name || 'Chưa phân công',
        status: s.status || 'scheduled'
      }));

    // Thông tin tuần
    const getWeekStartDate = (date) => {
      const d = new Date(date);
      const day = d.getDay();
      const diff = d.getDate() - day + (day === 0 ? -6 : 1);
      return new Date(d.setDate(diff)).toISOString().split('T')[0];
    };
    
    const getWeekEndDate = (date) => {
      const d = new Date(date);
      const day = d.getDay();
      const diff = d.getDate() + (7 - day);
      return new Date(d.setDate(diff)).toISOString().split('T')[0];
    };

    const weekInfo = {
      week_number: 1,
      start_date: getWeekStartDate(today),
      end_date: getWeekEndDate(today),
      current_day: todayDayName
    };

    // Thống kê
    const uniqueDays = [...new Set(schedules.map(s => dayMap[s.day_of_week]))].length;

    res.status(200).json({
      success: true,
      message: 'Schedule retrieved successfully',
      data: {
        schedule: schedule,
        today_classes: todayClasses,
        week_info: weekInfo,
        statistics: {
          total_classes: schedules.length,
          active_days: uniqueDays,
          total_credits: totalCredits
        }
      }
    });

  } catch (error) {
    logger.error('Get student schedule error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve schedule',
      data: null,
      error: {
        code: 'SCHEDULE_ERROR',
        details: [error.message]
      }
    });
  }
};
