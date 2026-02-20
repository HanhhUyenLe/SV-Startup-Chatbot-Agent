// backend/src/controllers/instructor/schedule.controller.js
const { Op } = require('sequelize');
const Schedule = require('../../models/schedule.model');
const Course = require('../../models/course.model');
const Instructor = require('../../models/instructor.model');
const User = require('../../models/user.model');
const logger = require('../../config/logger');

/**
 * Get instructor's teaching schedule
 */
exports.getInstructorSchedule = async (req, res) => {
  try {
    console.log('=== GET INSTRUCTOR SCHEDULE ===');
    console.log('User:', req.user);
    console.log('Query:', req.query);
    
    const userId = req.user.id;
    const { semester, academic_year, week_offset } = req.query;
    
    // week_offset: 0 = tuần hiện tại, -1 = tuần trước, 1 = tuần sau
    const weekOffsetNum = parseInt(week_offset) || 0;

    // Get instructor ID from user ID
    const instructor = await Instructor.findOne({
      where: { user_id: userId }
    });

    if (!instructor) {
      return res.status(404).json({
        success: false,
        message: 'Instructor profile not found',
        data: null
      });
    }

    console.log('Instructor ID:', instructor.id);

    // Build where clause for schedules
    const whereClause = {
      instructor_id: instructor.id,
      status: {
        [Op.ne]: '' // Not empty string
      }
    };
    
    // Add semester filter if provided
    if (semester) {
      whereClause.semester = semester;
    }
    
    if (academic_year) {
      whereClause.academic_year = academic_year;
    }

    // Get schedules for this instructor
    const schedules = await Schedule.findAll({
      where: whereClause,
      include: [
        {
          model: Course,
          as: 'course',
          attributes: ['id', 'code', 'name', 'credits', 'description'],
          where: { status: 'active' }, // Only include active courses
          required: true // Inner join to exclude schedules with inactive courses
        }
      ],
      order: [
        ['day_of_week', 'ASC'],
        ['start_time', 'ASC']
      ]
    });

    console.log('Schedules found:', schedules.length);

    // Calculate total credits and courses
    const uniqueCourses = [...new Set(schedules.map(s => s.course_id))];
    const totalCredits = uniqueCourses.reduce((sum, courseId) => {
      const course = schedules.find(s => s.course_id === courseId)?.course;
      return sum + (course?.credits || 0);
    }, 0);

    // Organize schedule by day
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

    const schedule = daysOfWeek.map(day => {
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
          start_time: s.start_time ? s.start_time.substring(0, 5) : '',
          end_time: s.end_time ? s.end_time.substring(0, 5) : '',
          status: s.status || 'scheduled',
          capacity: `${s.enrolled_count || 0}/${s.max_students || 0}`,
          semester: s.semester || semester,
          enrolled_count: s.enrolled_count || 0,
          max_students: s.max_students || 0
        }))
      };
    });

    // Get today's classes
    const today = new Date();
    const targetDate = new Date(today);
    targetDate.setDate(today.getDate() + (weekOffsetNum * 7));
    
    const todayDayName = daysOfWeek[today.getDay() === 0 ? 6 : today.getDay() - 1];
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
        status: s.status || 'scheduled',
        enrolled_count: s.enrolled_count || 0,
        max_students: s.max_students || 0
      }));

    // Week info helpers
    const getWeekStartDate = (date) => {
      const d = new Date(date.getTime());
      const day = d.getDay();
      const diff = d.getDate() - day + (day === 0 ? -6 : 1);
      d.setDate(diff);
      return d.toISOString().split('T')[0];
    };
    
    const getWeekEndDate = (date) => {
      const d = new Date(date.getTime());
      const day = d.getDay();
      const diff = d.getDate() + (7 - day);
      d.setDate(diff);
      return d.toISOString().split('T')[0];
    };
    
    // Calculate week number
    const semesterStartDate = new Date(targetDate.getFullYear(), 8, 1);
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

    // Statistics
    const uniqueDays = [...new Set(schedules.map(s => s.day_of_week))].length;
    const totalStudents = schedules.reduce((sum, s) => sum + (s.enrolled_count || 0), 0);

    res.status(200).json({
      success: true,
      message: 'Teaching schedule retrieved successfully',
      data: {
        schedule: schedule,
        today_classes: todayClasses,
        week_info: weekInfo,
        statistics: {
          total_classes: schedules.length,
          total_courses: uniqueCourses.length,
          active_days: uniqueDays,
          total_credits: totalCredits,
          total_students: totalStudents
        }
      }
    });
    console.log('✅ Instructor schedule response sent successfully');

  } catch (error) {
    console.error('❌ ERROR in getInstructorSchedule:');
    console.error('Message:', error.message);
    console.error('Stack:', error.stack);
    logger.error('Get instructor schedule error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve teaching schedule',
      data: null,
      error: {
        message: error.message,
        ...(process.env.NODE_ENV === 'development' && { stack: error.stack })
      }
    });
  }
};
