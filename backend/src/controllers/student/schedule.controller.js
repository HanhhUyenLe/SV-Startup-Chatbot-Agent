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

    // Group schedules by day of week
    const schedulesByDay = {
      monday: [],
      tuesday: [],
      wednesday: [],
      thursday: [],
      friday: [],
      saturday: [],
      sunday: []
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

    schedules.forEach(schedule => {
      const dayName = dayMap[schedule.day_of_week];
      if (dayName && schedulesByDay[dayName]) {
        schedulesByDay[dayName].push({
          id: schedule.id,
          course_code: schedule.course?.code,
          course_name: schedule.course?.name,
          credits: schedule.course?.credits,
          room: schedule.room,
          start_time: schedule.start_time,
          end_time: schedule.end_time,
          instructor_name: schedule.instructor?.user?.full_name || 'TBA',
          day_of_week: schedule.day_of_week
        });
      }
    });

    res.status(200).json({
      success: true,
      message: 'Schedule retrieved successfully',
      data: {
        schedules: schedulesByDay,
        raw_schedules: schedules,
        total_courses: enrollments.length,
        total_credits: totalCredits,
        semester: semester || 'Current',
        academic_year: academic_year || 'Current'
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
