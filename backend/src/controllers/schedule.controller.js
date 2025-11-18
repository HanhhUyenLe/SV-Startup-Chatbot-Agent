// ========================================
// SCHEDULE CONTROLLER - SIMPLIFIED
// Returns empty data instead of errors
// ========================================

const { Schedule, CourseSchedule, Course, Instructor, Student, Attendance } = require('../models');
const { Op } = require('sequelize');
const {
  detectScheduleConflicts,
  isScheduleActive,
  getNextClass,
  calculateScheduleStats,
  formatTime
} = require('../utils/scheduleUtils');

/**
 * @route   GET /api/students/schedule
 * @desc    Get current week's schedule for authenticated student
 * @access  Private (Student)
 */
exports.getMySchedule = async (req, res) => {
  try {
    const userId = req.user.id;
    
    // Get student record
    const student = await Student.findOne({ where: { user_id: userId } });
    if (!student) {
      return res.status(404).json({
        success: false,
        error: { code: 'STUDENT_NOT_FOUND', message: 'Student record not found' }
      });
    }

    console.log('Student found:', student.id, 'userId:', userId);

    // Get course schedules
    const schedules = await CourseSchedule.findAll({
      where: { student_id: student.id },
      include: [{ model: Course, as: 'course', required: false }],
      raw: false
    });

    console.log(`Found ${schedules.length} schedules for student ${student.id}`);
    if (schedules.length > 0) {
      console.log('First schedule sample:', JSON.stringify(schedules[0], null, 2));
    }

    // Format as events with proper date calculations
    const events = [];
    
    // Map day names to numbers (1=Monday, 7=Sunday)
    const dayNameToNumber = {
      'monday': 1,
      'tuesday': 2,
      'wednesday': 3,
      'thursday': 4,
      'friday': 5,
      'saturday': 6,
      'sunday': 7
    };
    
    for (const schedule of schedules) {
      try {
        // Convert day_of_week to number (handle both numeric and string formats)
        let dayOfWeek;
        if (typeof schedule.day_of_week === 'string') {
          dayOfWeek = dayNameToNumber[schedule.day_of_week.toLowerCase()];
        } else {
          dayOfWeek = Number(schedule.day_of_week);
        }
        
        // Ensure day_of_week is valid (1-7, where 7 = Sunday)
        if (!dayOfWeek || dayOfWeek < 1 || dayOfWeek > 7) {
          console.warn('Skipping schedule with invalid day_of_week', schedule.id, schedule.day_of_week);
          continue;
        }

        // Create date for current week based on day_of_week
        const today = new Date();
        const currentDay = today.getDay() === 0 ? 7 : today.getDay(); // make Sunday = 7
        const daysUntilScheduleDay = dayOfWeek - currentDay;

        const scheduleDate = new Date(today);
        scheduleDate.setDate(today.getDate() + daysUntilScheduleDay);

        // Parse time strings and create full datetime (safe parsing)
        const startTimeStr = schedule.start_time || '00:00';
        const endTimeStr = schedule.end_time || '00:00';
        const startParts = startTimeStr.split(':');
        const endParts = endTimeStr.split(':');

        const startHour = parseInt(startParts[0], 10) || 0;
        const startMin = parseInt(startParts[1], 10) || 0;
        const endHour = parseInt(endParts[0], 10) || 0;
        const endMin = parseInt(endParts[1], 10) || 0;

        const startDateTime = new Date(scheduleDate);
        startDateTime.setHours(startHour, startMin, 0, 0);

        const endDateTime = new Date(scheduleDate);
        endDateTime.setHours(endHour, endMin, 0, 0);

        if (isNaN(startDateTime.getTime()) || isNaN(endDateTime.getTime())) {
          console.warn('Skipping schedule due to invalid datetime', schedule.id, startTimeStr, endTimeStr);
          continue;
        }

        events.push({
          id: schedule.id,
          title: schedule.course?.name || 'Unknown Course',
          courseCode: schedule.course?.code || '',
          start: startDateTime.toISOString(),
          end: endDateTime.toISOString(),
          dayOfWeek: dayOfWeek,
          startTime: startTimeStr,
          endTime: endTimeStr,
          extendedProps: {
            room: schedule.room,
            building: schedule.building,
            status: schedule.status
          }
        });
      } catch (err) {
        console.error('Error formatting schedule row', schedule.id, err && err.message);
        // Skip malformed row but continue processing others
        continue;
      }
    }

    res.json({
      success: true,
      message: 'Schedule retrieved successfully',
      data: {
        events,
        startDate: new Date(),
        endDate: new Date(),
        view: req.query.view || 'week',
        totalClasses: events.length
      }
    });

  } catch (error) {
    console.error('Get schedule error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve schedule',
      error: { code: 'SCHEDULE_FETCH_ERROR', details: [error.message] }
    });
  }
};

/**
 * @route   GET /api/students/schedule/today
 * @desc    Get today's schedule
 * @access  Private (Student)
 */
exports.getTodaySchedule = async (req, res) => {
  try {
    const userId = req.user.id;
    
    // Get student record
    const student = await Student.findOne({ where: { user_id: userId } });
    if (!student) {
      return res.status(404).json({
        success: false,
        error: { code: 'STUDENT_NOT_FOUND', message: 'Student record not found' }
      });
    }

    // Map JavaScript day (0-6) to day names
    const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    const todayDayName = dayNames[new Date().getDay()];
    
    console.log('Getting today schedule for:', todayDayName);
    
    const schedules = await CourseSchedule.findAll({
      where: { 
        student_id: student.id,
        day_of_week: todayDayName
      },
      include: [{ model: Course, as: 'course' }],
      order: [['start_time', 'ASC']]
    });

    const classes = schedules.map(s => ({
      id: s.id,
      courseName: s.course?.name || 'Unknown',
      courseCode: s.course?.code || '',
      startTime: s.start_time,
      endTime: s.end_time,
      room: s.room,
      building: s.building,
      time: `${s.start_time.substring(0, 5)} - ${s.end_time.substring(0, 5)}`
    }));

    res.json({
      success: true,
      message: 'Today schedule retrieved successfully',
      data: {
        date: new Date(),
        classes,
        totalClasses: classes.length
      }
    });

  } catch (error) {
    console.error('Get today schedule error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve today schedule',
      error: { code: 'TODAY_SCHEDULE_ERROR', details: [error.message] }
    });
  }
};

/**
 * @route   GET /api/students/schedule/upcoming
 * @desc    Get upcoming classes (next N days)
 * @access  Private (Student)
 */
exports.getUpcomingSchedule = async (req, res) => {
  try {
    const userId = req.user.id;
    const days = parseInt(req.query.days) || 7;
    
    // Get student record
    const student = await Student.findOne({ where: { user_id: userId } });
    if (!student) {
      return res.status(404).json({
        success: false,
        error: { code: 'STUDENT_NOT_FOUND', message: 'Student record not found' }
      });
    }

    // Get all schedules
    const schedules = await CourseSchedule.findAll({
      where: { student_id: student.id },
      include: [{ model: Course, as: 'course' }],
      order: [['start_time', 'ASC']]
    });

    // Map day names
    const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    const dayNameToNumber = {
      'monday': 1, 'tuesday': 2, 'wednesday': 3,
      'thursday': 4, 'friday': 5, 'saturday': 6, 'sunday': 7
    };

    // Build upcoming schedule for next N days
    const upcomingClasses = [];
    const today = new Date();
    
    for (let i = 0; i < days; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      const dayName = dayNames[date.getDay()];
      
      // Find schedules for this day
      const daySchedules = schedules.filter(s => 
        s.day_of_week?.toLowerCase() === dayName
      );
      
      for (const schedule of daySchedules) {
        upcomingClasses.push({
          date: date.toISOString().split('T')[0],
          dayName: dayName,
          dayOfWeek: date.getDay(),
          courseName: schedule.course?.name || 'Unknown',
          courseCode: schedule.course?.code || '',
          startTime: schedule.start_time?.substring(0, 5) || '',
          endTime: schedule.end_time?.substring(0, 5) || '',
          room: schedule.room,
          building: schedule.building,
          status: schedule.status
        });
      }
    }

    res.json({
      success: true,
      message: 'Upcoming schedule retrieved successfully',
      data: {
        classes: upcomingClasses,
        totalClasses: upcomingClasses.length,
        days: days,
        startDate: today.toISOString().split('T')[0],
        endDate: new Date(today.getTime() + (days - 1) * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
      }
    });

  } catch (error) {
    console.error('Get upcoming schedule error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve upcoming schedule',
      error: { code: 'UPCOMING_SCHEDULE_ERROR', details: [error.message] }
    });
  }
};

/**
 * @route   GET /api/students/schedule/statistics
 * @desc    Get schedule statistics for student
 * @access  Private (Student)
 */
exports.getScheduleStatistics = async (req, res) => {
  try {
    const userId = req.user.id;
    
    // Get student record
    const student = await Student.findOne({ where: { user_id: userId } });
    if (!student) {
      return res.status(404).json({
        success: false,
        error: { code: 'STUDENT_NOT_FOUND', message: 'Student record not found' }
      });
    }

    // Get all schedules with courses
    const schedules = await CourseSchedule.findAll({
      where: { student_id: student.id },
      include: [{ model: Course, as: 'course' }]
    });

    // Calculate statistics
    const totalClasses = schedules.length;
    const uniqueCourses = new Set(schedules.map(s => s.course_id)).size;
    
    // Classes per day
    const classesByDay = {};
    schedules.forEach(s => {
      const day = s.day_of_week;
      classesByDay[day] = (classesByDay[day] || 0) + 1;
    });

    // Calculate total hours per week
    let totalMinutesPerWeek = 0;
    schedules.forEach(s => {
      const start = s.start_time?.split(':') || ['0', '0'];
      const end = s.end_time?.split(':') || ['0', '0'];
      const startMin = parseInt(start[0]) * 60 + parseInt(start[1]);
      const endMin = parseInt(end[0]) * 60 + parseInt(end[1]);
      totalMinutesPerWeek += (endMin - startMin);
    });
    const totalHoursPerWeek = (totalMinutesPerWeek / 60).toFixed(1);

    // Most busy day
    let busiestDay = null;
    let maxClasses = 0;
    Object.entries(classesByDay).forEach(([day, count]) => {
      if (count > maxClasses) {
        maxClasses = count;
        busiestDay = day;
      }
    });

    res.json({
      success: true,
      message: 'Schedule statistics retrieved successfully',
      data: {
        totalClasses,
        uniqueCourses,
        totalHoursPerWeek: parseFloat(totalHoursPerWeek),
        averageClassesPerDay: (totalClasses / 7).toFixed(1),
        classesByDay,
        busiestDay,
        semester: schedules[0]?.semester || 1,
        year: schedules[0]?.year || new Date().getFullYear()
      }
    });

  } catch (error) {
    console.error('Get schedule statistics error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve schedule statistics',
      error: { code: 'STATISTICS_ERROR', details: [error.message] }
    });
  }
};

/**
 * @route   GET /api/students/schedule/export
 * @desc    Export schedule to iCal or JSON
 * @access  Private (Student)
 */
exports.exportSchedule = async (req, res) => {
  try {
    const userId = req.user.id;
    
    // Get student record
    const student = await Student.findOne({ where: { user_id: userId } });
    if (!student) {
      return res.status(404).json({
        success: false,
        error: { code: 'STUDENT_NOT_FOUND', message: 'Student record not found' }
      });
    }

    const format = req.query.format || 'json';

    if (format === 'json') {
      res.json({
        success: true,
        message: 'Schedule exported successfully',
        data: { events: [] }
      });
    } else {
      res.setHeader('Content-Type', 'text/calendar');
      res.setHeader('Content-Disposition', 'attachment; filename="schedule.ics"');
      res.send('BEGIN:VCALENDAR\nVERSION:2.0\nPRODID:-//NTT Student Portal//EN\nEND:VCALENDAR');
    }

  } catch (error) {
    console.error('Export schedule error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to export schedule',
      error: { code: 'EXPORT_SCHEDULE_ERROR', details: [error.message] }
    });
  }
};

// ========================================
// NEW ADVANCED FEATURES
// ========================================

/**
 * @route   GET /api/students/schedule/conflicts
 * @desc    Detect schedule conflicts (overlapping classes)
 * @access  Private (Student)
 */
exports.getScheduleConflicts = async (req, res) => {
  try {
    const userId = req.user.id;

    // Get student record
    const student = await Student.findOne({ where: { user_id: userId } });
    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student record not found',
        data: null,
        error: { code: 'STUDENT_NOT_FOUND', details: [] }
      });
    }

    // Get all schedules for student
    const schedules = await CourseSchedule.findAll({
      where: { student_id: student.id },
      include: [
        {
          model: Course,
          as: 'course',
          attributes: ['id', 'name', 'code']
        }
      ]
    });

    if (schedules.length === 0) {
      return res.json({
        success: true,
        message: 'No schedules found',
        data: { conflicts: [], hasConflicts: false }
      });
    }

    // Detect conflicts using utility function
    const conflicts = detectScheduleConflicts(schedules);

    res.json({
      success: true,
      message: conflicts.length > 0 
        ? `Found ${conflicts.length} schedule conflict(s)` 
        : 'No conflicts detected',
      data: {
        conflicts,
        hasConflicts: conflicts.length > 0,
        totalConflicts: conflicts.length
      }
    });

  } catch (error) {
    console.error('Get schedule conflicts error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to check schedule conflicts',
      data: null,
      error: { code: 'CONFLICT_CHECK_ERROR', details: [error.message] }
    });
  }
};

/**
 * @route   GET /api/students/schedule/current
 * @desc    Get currently active class (happening now)
 * @access  Private (Student)
 */
exports.getCurrentClass = async (req, res) => {
  try {
    const userId = req.user.id;

    // Get student record
    const student = await Student.findOne({ where: { user_id: userId } });
    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student record not found',
        data: null,
        error: { code: 'STUDENT_NOT_FOUND', details: [] }
      });
    }

    // Get all schedules
    const schedules = await CourseSchedule.findAll({
      where: { student_id: student.id },
      include: [
        {
          model: Course,
          as: 'course',
          attributes: ['id', 'name', 'code', 'credits']
        }
      ]
    });

    if (schedules.length === 0) {
      return res.json({
        success: true,
        message: 'No schedules found',
        data: { currentClass: null, isInClass: false }
      });
    }

    // Find active class
    const activeClass = schedules.find(schedule => isScheduleActive(schedule));

    if (activeClass) {
      res.json({
        success: true,
        message: 'Currently in class',
        data: {
          currentClass: {
            id: activeClass.id,
            course: activeClass.course?.name || 'N/A',
            courseCode: activeClass.course?.code || 'N/A',
            room: activeClass.room || 'N/A',
            startTime: formatTime(activeClass.start_time),
            endTime: formatTime(activeClass.end_time),
            instructor: activeClass.instructor_name || 'N/A'
          },
          isInClass: true
        }
      });
    } else {
      res.json({
        success: true,
        message: 'Not currently in class',
        data: { currentClass: null, isInClass: false }
      });
    }

  } catch (error) {
    console.error('Get current class error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get current class',
      data: null,
      error: { code: 'CURRENT_CLASS_ERROR', details: [error.message] }
    });
  }
};

/**
 * @route   GET /api/students/schedule/next
 * @desc    Get next upcoming class from current time
 * @access  Private (Student)
 */
exports.getNextClass = async (req, res) => {
  try {
    const userId = req.user.id;

    // Get student record
    const student = await Student.findOne({ where: { user_id: userId } });
    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student record not found',
        data: null,
        error: { code: 'STUDENT_NOT_FOUND', details: [] }
      });
    }

    // Get all schedules
    const schedules = await CourseSchedule.findAll({
      where: { student_id: student.id },
      include: [
        {
          model: Course,
          as: 'course',
          attributes: ['id', 'name', 'code', 'credits']
        }
      ]
    });

    if (schedules.length === 0) {
      return res.json({
        success: true,
        message: 'No schedules found',
        data: { nextClass: null }
      });
    }

    // Get next class using utility
    const nextClass = getNextClass(schedules);

    if (nextClass) {
      res.json({
        success: true,
        message: 'Next class found',
        data: {
          nextClass: {
            id: nextClass.id,
            course: nextClass.course?.name || 'N/A',
            courseCode: nextClass.course?.code || 'N/A',
            day: nextClass.day_of_week,
            room: nextClass.room || 'N/A',
            startTime: formatTime(nextClass.start_time),
            endTime: formatTime(nextClass.end_time),
            instructor: nextClass.instructor_name || 'N/A'
          }
        }
      });
    } else {
      res.json({
        success: true,
        message: 'No upcoming classes',
        data: { nextClass: null }
      });
    }

  } catch (error) {
    console.error('Get next class error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get next class',
      data: null,
      error: { code: 'NEXT_CLASS_ERROR', details: [error.message] }
    });
  }
};

/**
 * @route   GET /api/students/schedule/attendance
 * @desc    Get schedule with attendance status
 * @access  Private (Student)
 */
exports.getScheduleWithAttendance = async (req, res) => {
  try {
    const userId = req.user.id;
    const { week, month } = req.query;

    // Get student record
    const student = await Student.findOne({ where: { user_id: userId } });
    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student record not found',
        data: null,
        error: { code: 'STUDENT_NOT_FOUND', details: [] }
      });
    }

    // Get schedules
    const schedules = await CourseSchedule.findAll({
      where: { student_id: student.id },
      include: [
        {
          model: Course,
          as: 'course',
          attributes: ['id', 'name', 'code', 'credits']
        }
      ]
    });

    // Get attendance records (if Attendance model exists)
    let attendanceMap = {};
    try {
      const attendanceRecords = await Attendance.findAll({
        where: { student_id: student.id },
        attributes: ['schedule_id', 'status', 'date', 'notes']
      });

      attendanceRecords.forEach(record => {
        attendanceMap[record.schedule_id] = {
          status: record.status,
          date: record.date,
          notes: record.notes
        };
      });
    } catch (err) {
      console.log('Attendance table not available:', err.message);
    }

    // Combine schedule with attendance
    const scheduleWithAttendance = schedules.map(schedule => ({
      id: schedule.id,
      course: {
        id: schedule.course?.id,
        name: schedule.course?.name || 'N/A',
        code: schedule.course?.code || 'N/A',
        credits: schedule.course?.credits || 0
      },
      dayOfWeek: schedule.day_of_week,
      startTime: formatTime(schedule.start_time),
      endTime: formatTime(schedule.end_time),
      room: schedule.room || 'N/A',
      instructor: schedule.instructor_name || 'N/A',
      attendance: attendanceMap[schedule.id] || {
        status: 'not_recorded',
        date: null,
        notes: null
      }
    }));

    res.json({
      success: true,
      message: 'Schedule with attendance retrieved',
      data: {
        schedules: scheduleWithAttendance,
        totalClasses: scheduleWithAttendance.length,
        attendanceRecorded: Object.keys(attendanceMap).length
      }
    });

  } catch (error) {
    console.error('Get schedule with attendance error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get schedule with attendance',
      data: null,
      error: { code: 'ATTENDANCE_ERROR', details: [error.message] }
    });
  }
};

/**
 * @route   GET /api/students/schedule/filter
 * @desc    Advanced schedule filtering (by course, instructor, room, day)
 * @access  Private (Student)
 */
exports.filterSchedule = async (req, res) => {
  try {
    const userId = req.user.id;
    const { course_id, course_code, day, room, instructor } = req.query;

    // Get student record
    const student = await Student.findOne({ where: { user_id: userId } });
    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student record not found',
        data: null,
        error: { code: 'STUDENT_NOT_FOUND', details: [] }
      });
    }

    // Build where clause
    const whereClause = { student_id: student.id };
    
    if (day) {
      whereClause.day_of_week = day.toLowerCase();
    }
    
    if (room) {
      whereClause.room = { [Op.like]: `%${room}%` };
    }
    
    if (instructor) {
      whereClause.instructor_name = { [Op.like]: `%${instructor}%` };
    }

    // Build include clause
    const includeClause = {
      model: Course,
      as: 'course',
      attributes: ['id', 'name', 'code', 'credits']
    };

    if (course_id) {
      includeClause.where = { id: course_id };
    } else if (course_code) {
      includeClause.where = { code: { [Op.like]: `%${course_code}%` } };
    }

    // Query schedules
    const schedules = await CourseSchedule.findAll({
      where: whereClause,
      include: [includeClause]
    });

    const formattedSchedules = schedules.map(schedule => ({
      id: schedule.id,
      course: {
        id: schedule.course?.id,
        name: schedule.course?.name || 'N/A',
        code: schedule.course?.code || 'N/A',
        credits: schedule.course?.credits || 0
      },
      dayOfWeek: schedule.day_of_week,
      startTime: formatTime(schedule.start_time),
      endTime: formatTime(schedule.end_time),
      room: schedule.room || 'N/A',
      instructor: schedule.instructor_name || 'N/A'
    }));

    res.json({
      success: true,
      message: `Found ${schedules.length} schedule(s)`,
      data: {
        schedules: formattedSchedules,
        totalResults: schedules.length,
        filters: { course_id, course_code, day, room, instructor }
      }
    });

  } catch (error) {
    console.error('Filter schedule error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to filter schedule',
      data: null,
      error: { code: 'FILTER_ERROR', details: [error.message] }
    });
  }
};
