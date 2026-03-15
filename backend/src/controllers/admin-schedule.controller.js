// ========================================
// ADMIN SCHEDULE MANAGEMENT CONTROLLER
// Full CRUD operations for admin schedule management
// ========================================

const { CourseSchedule, Course, Student } = require('../models');
const { Op } = require('sequelize');
const scheduleUtils = require('../utils/scheduleUtils');
const logger = require('../config/logger');

/**
 * @route   GET /api/admin/schedules
 * @desc    Get all schedules with filters and pagination (Admin)
 * @query   page, limit, course_id, day, room, instructor, semester, year, student_code
 * @access  Private (Admin only)
 */
exports.getAllSchedules = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      course_id,
      day,
      room,
      instructor,
      semester,
      year,
      student_code,
      sort_by = 'created_at',
      sort_order = 'DESC'
    } = req.query;

    const offset = (page - 1) * limit;
    const where = {};

    // Filters
    if (course_id) where.course_id = course_id;
    if (day) where.day = day.toLowerCase();
    if (room) where.room = { [Op.like]: `%${room}%` };
    if (instructor) where.instructor = { [Op.like]: `%${instructor}%` };
    if (semester) where.semester = semester;
    if (year) where.year = year;

    // If student_code is provided, filter by student
    let studentId = null;
    if (student_code) {
      const student = await Student.findOne({
        where: { student_code }
      });
      if (student) {
        studentId = student.id;
        where.student_id = studentId;
      } else {
        return res.status(404).json({
          success: false,
          error: {
            code: 'STUDENT_NOT_FOUND',
            message: `Student with code ${student_code} not found`
          }
        });
      }
    }

    // Get schedules with course information
    const { count, rows: schedules } = await CourseSchedule.findAndCountAll({
      where,
      include: [
        {
          model: Course,
          as: 'course',
          attributes: ['id', 'code', 'name', 'credits']
        }
      ],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [[sort_by, sort_order.toUpperCase()]]
    });

    res.json({
      success: true,
      message: 'Schedules retrieved successfully',
      data: {
        schedules,
        pagination: {
          total: count,
          page: parseInt(page),
          limit: parseInt(limit),
          total_pages: Math.ceil(count / limit)
        }
      }
    });

  } catch (error) {
    logger.error('Get all schedules error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve schedules',
      error: {
        code: 'SCHEDULES_FETCH_ERROR',
        details: [error.message]
      }
    });
  }
};

/**
 * @route   GET /api/admin/schedules/:id
 * @desc    Get schedule by ID (Admin)
 * @param   id - Schedule ID
 * @access  Private (Admin only)
 */
exports.getScheduleById = async (req, res) => {
  try {
    const { id } = req.params;

    const schedule = await CourseSchedule.findOne({
      where: { id },
      include: [
        {
          model: Course,
          as: 'course',
          attributes: ['id', 'code', 'name', 'credits', 'description']
        }
      ]
    });

    if (!schedule) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'SCHEDULE_NOT_FOUND',
          message: `Schedule with ID ${id} not found`
        }
      });
    }

    res.json({
      success: true,
      message: 'Schedule retrieved successfully',
      data: schedule
    });

  } catch (error) {
    logger.error('Get schedule by ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve schedule',
      error: {
        code: 'SCHEDULE_FETCH_ERROR',
        details: [error.message]
      }
    });
  }
};

/**
 * @route   POST /api/admin/schedules
 * @desc    Create new schedule (Admin)
 * @body    student_id, course_id, day, start_time, end_time, room, instructor, semester, year
 * @access  Private (Admin only)
 */
exports.createSchedule = async (req, res) => {
  try {
    const {
      student_id,
      course_id,
      day,
      start_time,
      end_time,
      room,
      instructor,
      semester,
      year,
      notes
    } = req.body;

    // Validate required fields
    if (!student_id || !course_id || !day || !start_time || !end_time) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Missing required fields',
          details: ['student_id, course_id, day, start_time, end_time are required']
        }
      });
    }

    // Validate day format
    const validDays = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
    if (!validDays.includes(day.toLowerCase())) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_DAY',
          message: `Day must be one of: ${validDays.join(', ')}`
        }
      });
    }

    // Validate time format (HH:MM or HH:MM:SS)
    const timeRegex = /^([01]\d|2[0-3]):([0-5]\d)(:[0-5]\d)?$/;
    if (!timeRegex.test(start_time) || !timeRegex.test(end_time)) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_TIME_FORMAT',
          message: 'Time must be in format HH:MM or HH:MM:SS'
        }
      });
    }

    // Validate start_time < end_time
    const startMinutes = scheduleUtils.timeToMinutes(start_time);
    const endMinutes = scheduleUtils.timeToMinutes(end_time);
    if (startMinutes >= endMinutes) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_TIME_RANGE',
          message: 'Start time must be before end time'
        }
      });
    }

    // Check if student exists
    const student = await Student.findByPk(student_id);
    if (!student) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'STUDENT_NOT_FOUND',
          message: `Student with ID ${student_id} not found`
        }
      });
    }

    // Check if course exists
    const course = await Course.findByPk(course_id);
    if (!course) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'COURSE_NOT_FOUND',
          message: `Course with ID ${course_id} not found`
        }
      });
    }

    // Check for schedule conflicts (same student, same day, overlapping time)
    const existingSchedules = await CourseSchedule.findAll({
      where: {
        student_id,
        day: day.toLowerCase()
      }
    });

    const newSchedule = {
      day: day.toLowerCase(),
      start_time,
      end_time
    };

    const conflicts = scheduleUtils.detectScheduleConflicts([...existingSchedules, newSchedule]);
    if (conflicts.length > 0) {
      return res.status(409).json({
        success: false,
        error: {
          code: 'SCHEDULE_CONFLICT',
          message: 'Schedule conflicts with existing classes',
          details: conflicts
        }
      });
    }

    // Create schedule
    const schedule = await CourseSchedule.create({
      student_id,
      course_id,
      day: day.toLowerCase(),
      start_time,
      end_time,
      room: room || null,
      instructor: instructor || null,
      semester: semester || null,
      year: year || null,
      notes: notes || null
    });

    // Fetch created schedule with course details
    const createdSchedule = await CourseSchedule.findOne({
      where: { id: schedule.id },
      include: [
        {
          model: Course,
          as: 'course',
          attributes: ['id', 'code', 'name', 'credits']
        }
      ]
    });

    logger.info(`Schedule created successfully: ID ${schedule.id} for student ${student_id}`);

    res.status(201).json({
      success: true,
      message: 'Schedule created successfully',
      data: createdSchedule
    });

  } catch (error) {
    logger.error('Create schedule error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create schedule',
      error: {
        code: 'SCHEDULE_CREATE_ERROR',
        details: [error.message]
      }
    });
  }
};

/**
 * @route   PUT /api/admin/schedules/:id
 * @desc    Update schedule (Admin)
 * @param   id - Schedule ID
 * @body    course_id, day, start_time, end_time, room, instructor, semester, year
 * @access  Private (Admin only)
 */
exports.updateSchedule = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      course_id,
      day,
      start_time,
      end_time,
      room,
      instructor,
      semester,
      year,
      notes
    } = req.body;

    // Find schedule
    const schedule = await CourseSchedule.findByPk(id);
    if (!schedule) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'SCHEDULE_NOT_FOUND',
          message: `Schedule with ID ${id} not found`
        }
      });
    }

    // Validate day if provided
    if (day) {
      const validDays = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
      if (!validDays.includes(day.toLowerCase())) {
        return res.status(400).json({
          success: false,
          error: {
            code: 'INVALID_DAY',
            message: `Day must be one of: ${validDays.join(', ')}`
          }
        });
      }
    }

    // Validate time format if provided
    const timeRegex = /^([01]\d|2[0-3]):([0-5]\d)(:[0-5]\d)?$/;
    if (start_time && !timeRegex.test(start_time)) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_TIME_FORMAT',
          message: 'Start time must be in format HH:MM or HH:MM:SS'
        }
      });
    }
    if (end_time && !timeRegex.test(end_time)) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_TIME_FORMAT',
          message: 'End time must be in format HH:MM or HH:MM:SS'
        }
      });
    }

    // Validate time range
    const finalStartTime = start_time || schedule.start_time;
    const finalEndTime = end_time || schedule.end_time;
    const startMinutes = scheduleUtils.timeToMinutes(finalStartTime);
    const endMinutes = scheduleUtils.timeToMinutes(finalEndTime);
    if (startMinutes >= endMinutes) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_TIME_RANGE',
          message: 'Start time must be before end time'
        }
      });
    }

    // Check course exists if course_id is being updated
    if (course_id && course_id !== schedule.course_id) {
      const course = await Course.findByPk(course_id);
      if (!course) {
        return res.status(404).json({
          success: false,
          error: {
            code: 'COURSE_NOT_FOUND',
            message: `Course with ID ${course_id} not found`
          }
        });
      }
    }

    // Check for conflicts (exclude current schedule from conflict check)
    if (day || start_time || end_time) {
      const finalDay = day ? day.toLowerCase() : schedule.day;
      
      const existingSchedules = await CourseSchedule.findAll({
        where: {
          student_id: schedule.student_id,
          day: finalDay,
          id: { [Op.ne]: id } // Exclude current schedule
        }
      });

      const updatedSchedule = {
        day: finalDay,
        start_time: finalStartTime,
        end_time: finalEndTime
      };

      const conflicts = scheduleUtils.detectScheduleConflicts([...existingSchedules, updatedSchedule]);
      if (conflicts.length > 0) {
        return res.status(409).json({
          success: false,
          error: {
            code: 'SCHEDULE_CONFLICT',
            message: 'Updated schedule conflicts with existing classes',
            details: conflicts
          }
        });
      }
    }

    // Update schedule
    await schedule.update({
      course_id: course_id || schedule.course_id,
      day: day ? day.toLowerCase() : schedule.day,
      start_time: start_time || schedule.start_time,
      end_time: end_time || schedule.end_time,
      room: room !== undefined ? room : schedule.room,
      instructor: instructor !== undefined ? instructor : schedule.instructor,
      semester: semester !== undefined ? semester : schedule.semester,
      year: year !== undefined ? year : schedule.academic_year,
      notes: notes !== undefined ? notes : schedule.notes
    });

    // Fetch updated schedule with course details
    const updatedScheduleData = await CourseSchedule.findOne({
      where: { id: schedule.id },
      include: [
        {
          model: Course,
          as: 'course',
          attributes: ['id', 'code', 'name', 'credits']
        }
      ]
    });

    logger.info(`Schedule updated successfully: ID ${id}`);

    res.json({
      success: true,
      message: 'Schedule updated successfully',
      data: updatedScheduleData
    });

  } catch (error) {
    logger.error('Update schedule error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update schedule',
      error: {
        code: 'SCHEDULE_UPDATE_ERROR',
        details: [error.message]
      }
    });
  }
};

/**
 * @route   DELETE /api/admin/schedules/:id
 * @desc    Delete schedule (Admin)
 * @param   id - Schedule ID
 * @access  Private (Admin only)
 */
exports.deleteSchedule = async (req, res) => {
  try {
    const { id } = req.params;

    const schedule = await CourseSchedule.findByPk(id);
    if (!schedule) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'SCHEDULE_NOT_FOUND',
          message: `Schedule with ID ${id} not found`
        }
      });
    }

    await schedule.destroy();

    logger.info(`Schedule deleted successfully: ID ${id}`);

    res.json({
      success: true,
      message: 'Schedule deleted successfully',
      data: { deletedId: id }
    });

  } catch (error) {
    logger.error('Delete schedule error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete schedule',
      error: {
        code: 'SCHEDULE_DELETE_ERROR',
        details: [error.message]
      }
    });
  }
};

/**
 * @route   POST /api/admin/schedules/batch-delete
 * @desc    Batch delete schedules (Admin)
 * @body    schedule_ids (array of schedule IDs)
 * @access  Private (Admin only)
 */
exports.batchDeleteSchedules = async (req, res) => {
  try {
    const { schedule_ids } = req.body;

    if (!schedule_ids || !Array.isArray(schedule_ids) || schedule_ids.length === 0) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'schedule_ids must be a non-empty array'
        }
      });
    }

    // Check which schedules exist
    const existingSchedules = await CourseSchedule.findAll({
      where: {
        id: { [Op.in]: schedule_ids }
      },
      attributes: ['id']
    });

    const existingIds = existingSchedules.map(s => s.id);
    const notFoundIds = schedule_ids.filter(id => !existingIds.includes(id));

    // Delete existing schedules
    const deletedCount = await CourseSchedule.destroy({
      where: {
        id: { [Op.in]: existingIds }
      }
    });

    logger.info(`Batch deleted ${deletedCount} schedules`);

    res.json({
      success: true,
      message: `Successfully deleted ${deletedCount} schedule(s)`,
      data: {
        deletedCount,
        deletedIds: existingIds,
        notFoundIds,
        requestedCount: schedule_ids.length
      }
    });

  } catch (error) {
    logger.error('Batch delete schedules error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to batch delete schedules',
      error: {
        code: 'BATCH_DELETE_ERROR',
        details: [error.message]
      }
    });
  }
};

/**
 * @route   POST /api/admin/schedules/batch-update
 * @desc    Batch update schedules (Admin)
 * @body    schedule_ids (array), updates (object with fields to update)
 * @access  Private (Admin only)
 */
exports.batchUpdateSchedules = async (req, res) => {
  try {
    const { schedule_ids, updates } = req.body;

    if (!schedule_ids || !Array.isArray(schedule_ids) || schedule_ids.length === 0) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'schedule_ids must be a non-empty array'
        }
      });
    }

    if (!updates || typeof updates !== 'object' || Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'updates must be a non-empty object'
        }
      });
    }

    // Validate allowed fields
    const allowedFields = ['room', 'instructor', 'semester', 'year', 'notes'];
    const updateFields = Object.keys(updates);
    const invalidFields = updateFields.filter(f => !allowedFields.includes(f));
    
    if (invalidFields.length > 0) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_FIELDS',
          message: `Cannot batch update these fields: ${invalidFields.join(', ')}`,
          details: [`Allowed fields: ${allowedFields.join(', ')}`]
        }
      });
    }

    // Update schedules
    const [updatedCount] = await CourseSchedule.update(updates, {
      where: {
        id: { [Op.in]: schedule_ids }
      }
    });

    logger.info(`Batch updated ${updatedCount} schedules`);

    res.json({
      success: true,
      message: `Successfully updated ${updatedCount} schedule(s)`,
      data: {
        updatedCount,
        updatedFields: updateFields,
        affectedIds: schedule_ids
      }
    });

  } catch (error) {
    logger.error('Batch update schedules error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to batch update schedules',
      error: {
        code: 'BATCH_UPDATE_ERROR',
        details: [error.message]
      }
    });
  }
};

/**
 * @route   POST /api/admin/schedules/detect-conflicts
 * @desc    Detect schedule conflicts for specific student or all students (Admin)
 * @body    student_id (optional), day (optional), semester (optional), year (optional)
 * @access  Private (Admin only)
 */
exports.detectConflicts = async (req, res) => {
  try {
    const { student_id, day, semester, year } = req.body;

    const where = {};
    if (student_id) where.student_id = student_id;
    if (day) where.day = day.toLowerCase();
    if (semester) where.semester = semester;
    if (year) where.year = year;

    const schedules = await CourseSchedule.findAll({
      where,
      include: [
        {
          model: Course,
          as: 'course',
          attributes: ['code', 'name']
        }
      ],
      order: [['student_id', 'ASC'], ['day', 'ASC'], ['start_time', 'ASC']]
    });

    // Group by student and day
    const studentDayGroups = {};
    schedules.forEach(s => {
      const key = `${s.student_id}-${s.day}`;
      if (!studentDayGroups[key]) {
        studentDayGroups[key] = [];
      }
      studentDayGroups[key].push(s);
    });

    // Detect conflicts in each group
    const allConflicts = [];
    for (const [key, groupSchedules] of Object.entries(studentDayGroups)) {
      const conflicts = scheduleUtils.detectScheduleConflicts(groupSchedules);
      if (conflicts.length > 0) {
        allConflicts.push(...conflicts);
      }
    }

    res.json({
      success: true,
      message: allConflicts.length > 0 
        ? `Found ${allConflicts.length} schedule conflict(s)` 
        : 'No schedule conflicts detected',
      data: {
        totalSchedulesChecked: schedules.length,
        conflictsFound: allConflicts.length,
        conflicts: allConflicts
      }
    });

  } catch (error) {
    logger.error('Detect conflicts error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to detect conflicts',
      error: {
        code: 'CONFLICT_DETECTION_ERROR',
        details: [error.message]
      }
    });
  }
};

/**
 * @route   GET /api/admin/schedules/statistics
 * @desc    Get schedule statistics (Admin)
 * @query   semester, year
 * @access  Private (Admin only)
 */
exports.getStatistics = async (req, res) => {
  try {
    const { semester, year } = req.query;

    const where = {};
    if (semester) where.semester = semester;
    if (year) where.year = year;

    // Get all schedules
    const schedules = await CourseSchedule.findAll({ where });

    // Calculate statistics
    const stats = scheduleUtils.calculateScheduleStats(schedules);

    // Get unique students count
    const uniqueStudents = [...new Set(schedules.map(s => s.student_id))];
    
    // Get unique courses count
    const uniqueCourses = [...new Set(schedules.map(s => s.course_id))];

    // Get room usage
    const roomUsage = {};
    schedules.forEach(s => {
      if (s.room) {
        roomUsage[s.room] = (roomUsage[s.room] || 0) + 1;
      }
    });

    // Get instructor workload
    const instructorWorkload = {};
    schedules.forEach(s => {
      if (s.instructor) {
        instructorWorkload[s.instructor] = (instructorWorkload[s.instructor] || 0) + 1;
      }
    });

    res.json({
      success: true,
      message: 'Schedule statistics retrieved successfully',
      data: {
        totalSchedules: schedules.length,
        uniqueStudents: uniqueStudents.length,
        uniqueCourses: uniqueCourses.length,
        totalMinutesScheduled: stats.totalMinutes,
        classesByDay: stats.classesByDay,
        busiestDay: stats.busiestDay,
        roomUsage,
        instructorWorkload,
        topRooms: Object.entries(roomUsage)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 5)
          .map(([room, count]) => ({ room, classCount: count })),
        topInstructors: Object.entries(instructorWorkload)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 5)
          .map(([instructor, count]) => ({ instructor, classCount: count }))
      }
    });

  } catch (error) {
    logger.error('Get statistics error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve statistics',
      error: {
        code: 'STATISTICS_ERROR',
        details: [error.message]
      }
    });
  }
};

module.exports = exports;
