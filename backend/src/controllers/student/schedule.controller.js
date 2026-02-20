// backend/src/controllers/student/schedule.controller.js
const { Op } = require('sequelize');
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
    console.log('=== GET STUDENT SCHEDULE ===');
    console.log('User:', req.user);
    console.log('Query:', req.query);
    
    const studentId = req.user.student_id;
    const { semester, academic_year, week_offset } = req.query;
    
    // week_offset: 0 = tuần hiện tại, -1 = tuần trước, 1 = tuần sau
    const weekOffsetNum = parseInt(week_offset) || 0;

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
    console.log('Enrollments found:', enrollments.length);
    console.log('Course IDs:', enrollments.map(e => e.course_id));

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

    // Get schedules for those courses (filter by semester and status)
    const whereClause = {
      course_id: courseIds,
      status: {
        [Op.ne]: '' // Not empty string
      }
    };
    
    // Add semester filter if provided
    if (semester) {
      whereClause.semester = semester;
    }
    
    const schedules = await Schedule.findAll({
      where: whereClause,
      include: [
        {
          model: Course,
          as: 'course',
          attributes: ['id', 'code', 'name', 'credits']
        },
        {
          model: Instructor,
          as: 'instructor',
          attributes: ['id', 'user_id'],
          include: [
            {
              model: User,
              as: 'user',
              attributes: ['full_name', 'email']
            }
          ]
        }
      ],
      order: [
        ['day_of_week', 'ASC'],
        ['start_time', 'ASC']
      ]
    });
    console.log('Schedules found:', schedules.length);
    console.log('Schedule details:', JSON.stringify(schedules.map(s => ({
      id: s.id,
      course_id: s.course_id,
      course_code: s.course?.code,
      day: s.day_of_week,
      time: `${s.start_time}-${s.end_time}`,
      room: s.room,
      status: s.status
    })), null, 2));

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
      // Filter schedules for this day (day_of_week is already a string like 'monday')
      const daySchedules = schedules.filter(s => s.day_of_week === day);
      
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
          instructor: s.instructor?.user?.full_name || 'Chưa phân công',
          instructor_title: s.instructor?.user?.full_name ? 'GV.' : '',
          start_time: s.start_time ? s.start_time.substring(0, 5) : '',
          end_time: s.end_time ? s.end_time.substring(0, 5) : '',
          status: s.status || 'scheduled',
          capacity: `${s.enrolled_count || 0}/${s.max_students || 0}`,
          semester: s.semester || semester
        }))
      };
    });

    // Tính toán ngày dựa trên week_offset
    const today = new Date();
    const targetDate = new Date(today);
    targetDate.setDate(today.getDate() + (weekOffsetNum * 7));
    
    const todayDayName = daysOfWeek[today.getDay() === 0 ? 6 : today.getDay() - 1];
    const targetDayName = daysOfWeek[targetDate.getDay() === 0 ? 6 : targetDate.getDay() - 1];
    const todayClasses = schedules
      .filter(s => s.day_of_week === todayDayName)
      .map(s => ({
        id: s.id,
        courseCode: s.course?.code || 'N/A',
        courseName: s.course?.name || 'Chưa xác định',
        startTime: s.start_time ? s.start_time.substring(0, 5) : '',
        endTime: s.end_time ? s.end_time.substring(0, 5) : '',
        room: s.room || 'TBA',
        building: s.room ? (s.room.startsWith('Lab') ? 'Phòng Lab' : 'Tòa nhà ' + s.room.charAt(0)) : 'TBA',
        instructor: s.instructor?.user?.full_name || 'Chưa phân công',
        instructor_title: s.instructor?.user?.full_name ? 'GV.' : '',
        status: s.status || 'scheduled'
      }));

    // Thông tin tuần
    const getWeekStartDate = (date) => {
      const d = new Date(date.getTime()); // Clone date
      const day = d.getDay();
      const diff = d.getDate() - day + (day === 0 ? -6 : 1);
      d.setDate(diff);
      return d.toISOString().split('T')[0];
    };
    
    const getWeekEndDate = (date) => {
      const d = new Date(date.getTime()); // Clone date
      const day = d.getDay();
      const diff = d.getDate() + (7 - day);
      d.setDate(diff);
      return d.toISOString().split('T')[0];
    };
    
    // Tính tuần thứ mấy trong học kỳ (giả định học kỳ bắt đầu từ 01/09)
    const semesterStartDate = new Date(targetDate.getFullYear(), 8, 1); // Tháng 9
    const weeksSinceStart = Math.floor((targetDate - semesterStartDate) / (7 * 24 * 60 * 60 * 1000));
    const weekNumber = Math.max(1, weeksSinceStart + 1);

    const weekInfo = {
      week_number: weekNumber,
      week_offset: weekOffsetNum,
      start_date: getWeekStartDate(targetDate),
      end_date: getWeekEndDate(targetDate),
      current_day: todayDayName,
      is_current_week: weekOffsetNum === 0
    };

    // Thống kê
    const uniqueDays = [...new Set(schedules.map(s => s.day_of_week))].length;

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
    console.log('✅ Schedule response sent successfully');

  } catch (error) {
    console.error('❌ ERROR in getStudentSchedule:');
    console.error('Message:', error.message);
    console.error('Stack:', error.stack);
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
