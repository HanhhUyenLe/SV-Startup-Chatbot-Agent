const Schedule = require('../../models/schedule.model');
const Course = require('../../models/course.model');
const Instructor = require('../../models/instructor.model');
const User = require('../../models/user.model');
const { Op } = require('sequelize');
const logger = require('../../config/logger');

/**
 * Schedule Management Controller (Admin)
 * 
 * CRUD operations for class schedules:
 * - GET /api/admin/schedules - List all schedules with filters
 * - GET /api/admin/schedules/:id - Get schedule by ID
 * - POST /api/admin/schedules - Create new schedule
 * - PUT /api/admin/schedules/:id - Update schedule
 * - DELETE /api/admin/schedules/:id - Delete schedule
 * - POST /api/admin/schedules/bulk - Create multiple schedules
 */

/**
 * Get all schedules with pagination and filters
 * GET /api/admin/schedules
 */
exports.getSchedules = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      course_id,
      instructor_id,
      room,
      day_of_week,
      search,
      sort_by = 'day_of_week',
      sort_order = 'ASC'
    } = req.query;

    const offset = (parseInt(page) - 1) * parseInt(limit);

    // Build where clause
    const where = {};
    
    if (course_id) {
      where.course_id = course_id;
    }
    
    if (instructor_id) {
      where.instructor_id = instructor_id;
    }
    
    if (room) {
      where.room = { [Op.like]: `%${room}%` };
    }
    
    if (day_of_week) {
      where.day_of_week = day_of_week;
    }

    // Count total records
    const total = await Schedule.count({ where });

    // Get schedules with associations
    const schedules = await Schedule.findAll({
      where,
      include: [
        {
          model: Course,
          as: 'course',
          attributes: ['id', 'course_code', 'course_name', 'credits']
        },
        {
          model: Instructor,
          as: 'instructor',
          include: [{
            model: User,
            as: 'user',
            attributes: ['id', 'full_name', 'email']
          }]
        }
      ],
      order: [[sort_by, sort_order.toUpperCase()]],
      limit: parseInt(limit),
      offset: offset
    });

    res.status(200).json({
      success: true,
      message: 'Schedules retrieved successfully',
      data: schedules,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        total_pages: Math.ceil(total / parseInt(limit))
      }
    });

  } catch (error) {
    logger.error('Get schedules error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve schedules',
      error: {
        code: 'GET_SCHEDULES_ERROR',
        details: [error.message]
      }
    });
  }
};

/**
 * Get schedule by ID
 * GET /api/admin/schedules/:id
 */
exports.getScheduleById = async (req, res) => {
  try {
    const { id } = req.params;

    const schedule = await Schedule.findByPk(id, {
      include: [
        {
          model: Course,
          as: 'course',
          attributes: ['id', 'course_code', 'course_name', 'credits', 'description']
        },
        {
          model: Instructor,
          as: 'instructor',
          include: [{
            model: User,
            as: 'user',
            attributes: ['id', 'full_name', 'email', 'phone']
          }]
        }
      ]
    });

    if (!schedule) {
      return res.status(404).json({
        success: false,
        message: 'Schedule not found',
        error: {
          code: 'SCHEDULE_NOT_FOUND'
        }
      });
    }

    res.status(200).json({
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
        code: 'GET_SCHEDULE_ERROR',
        details: [error.message]
      }
    });
  }
};

/**
 * Create new schedule with conflict detection
 * POST /api/admin/schedules
 */
exports.createSchedule = async (req, res) => {
  try {
    const {
      course_id,
      instructor_id,
      room,
      day_of_week,
      start_time,
      end_time,
      semester,
      academic_year,
      status = 'active'
    } = req.body;

    // Validate required fields
    if (!course_id || !room || !day_of_week || !start_time || !end_time) {
      return res.status(400).json({
        success: false,
        message: 'Required fields: course_id, room, day_of_week, start_time, end_time',
        error: {
          code: 'VALIDATION_ERROR'
        }
      });
    }

    // Check course exists
    const course = await Course.findByPk(course_id);
    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found',
        error: {
          code: 'COURSE_NOT_FOUND'
        }
      });
    }

    // Check instructor exists (if provided)
    if (instructor_id) {
      const instructor = await Instructor.findByPk(instructor_id);
      if (!instructor) {
        return res.status(404).json({
          success: false,
          message: 'Instructor not found',
          error: {
            code: 'INSTRUCTOR_NOT_FOUND'
          }
        });
      }
    }

    // **CONFLICT DETECTION**
    const conflicts = await checkScheduleConflicts({
      room,
      day_of_week,
      start_time,
      end_time,
      instructor_id,
      course_id,
      exclude_id: null
    });

    if (conflicts.length > 0) {
      return res.status(409).json({
        success: false,
        message: 'Schedule conflict detected',
        error: {
          code: 'SCHEDULE_CONFLICT',
          conflicts: conflicts
        }
      });
    }

    // Create schedule
    const newSchedule = await Schedule.create({
      course_id,
      instructor_id: instructor_id || null,
      room,
      day_of_week,
      start_time,
      end_time,
      semester: semester || null,
      academic_year: academic_year || null,
      status
    });

    // Fetch with associations
    const scheduleWithDetails = await Schedule.findByPk(newSchedule.id, {
      include: [
        {
          model: Course,
          as: 'course',
          attributes: ['id', 'course_code', 'course_name', 'credits']
        },
        {
          model: Instructor,
          as: 'instructor',
          include: [{
            model: User,
            as: 'user',
            attributes: ['id', 'full_name', 'email']
          }]
        }
      ]
    });

    logger.info(`Schedule created: ${newSchedule.id} - ${course.course_code} on ${day_of_week}`);

    res.status(201).json({
      success: true,
      message: 'Schedule created successfully',
      data: scheduleWithDetails
    });

  } catch (error) {
    logger.error('Create schedule error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create schedule',
      error: {
        code: 'CREATE_SCHEDULE_ERROR',
        details: [error.message]
      }
    });
  }
};

/**
 * Update schedule with conflict detection
 * PUT /api/admin/schedules/:id
 */
exports.updateSchedule = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      course_id,
      instructor_id,
      room,
      day_of_week,
      start_time,
      end_time,
      semester,
      academic_year,
      status
    } = req.body;

    // Find schedule
    const schedule = await Schedule.findByPk(id);
    if (!schedule) {
      return res.status(404).json({
        success: false,
        message: 'Schedule not found',
        error: {
          code: 'SCHEDULE_NOT_FOUND'
        }
      });
    }

    // Check course exists (if updating)
    if (course_id && course_id !== schedule.course_id) {
      const course = await Course.findByPk(course_id);
      if (!course) {
        return res.status(404).json({
          success: false,
          message: 'Course not found',
          error: {
            code: 'COURSE_NOT_FOUND'
          }
        });
      }
    }

    // Check instructor exists (if updating)
    if (instructor_id && instructor_id !== schedule.instructor_id) {
      const instructor = await Instructor.findByPk(instructor_id);
      if (!instructor) {
        return res.status(404).json({
          success: false,
          message: 'Instructor not found',
          error: {
            code: 'INSTRUCTOR_NOT_FOUND'
          }
        });
      }
    }

    // **CONFLICT DETECTION** (only if time/room/day changed)
    const timeChanged = (room && room !== schedule.room) ||
                       (day_of_week && day_of_week !== schedule.day_of_week) ||
                       (start_time && start_time !== schedule.start_time) ||
                       (end_time && end_time !== schedule.end_time);

    if (timeChanged) {
      const conflicts = await checkScheduleConflicts({
        room: room || schedule.room,
        day_of_week: day_of_week || schedule.day_of_week,
        start_time: start_time || schedule.start_time,
        end_time: end_time || schedule.end_time,
        instructor_id: instructor_id || schedule.instructor_id,
        course_id: course_id || schedule.course_id,
        exclude_id: id
      });

      if (conflicts.length > 0) {
        return res.status(409).json({
          success: false,
          message: 'Schedule conflict detected',
          error: {
            code: 'SCHEDULE_CONFLICT',
            conflicts: conflicts
          }
        });
      }
    }

    // Update schedule
    await schedule.update({
      course_id: course_id || schedule.course_id,
      instructor_id: instructor_id !== undefined ? instructor_id : schedule.instructor_id,
      room: room || schedule.room,
      day_of_week: day_of_week || schedule.day_of_week,
      start_time: start_time || schedule.start_time,
      end_time: end_time || schedule.end_time,
      semester: semester !== undefined ? semester : schedule.semester,
      academic_year: academic_year !== undefined ? academic_year : schedule.academic_year,
      status: status || schedule.status
    });

    // Fetch updated schedule with associations
    const updatedSchedule = await Schedule.findByPk(id, {
      include: [
        {
          model: Course,
          as: 'course',
          attributes: ['id', 'course_code', 'course_name', 'credits']
        },
        {
          model: Instructor,
          as: 'instructor',
          include: [{
            model: User,
            as: 'user',
            attributes: ['id', 'full_name', 'email']
          }]
        }
      ]
    });

    logger.info(`Schedule updated: ${id}`);

    res.status(200).json({
      success: true,
      message: 'Schedule updated successfully',
      data: updatedSchedule
    });

  } catch (error) {
    logger.error('Update schedule error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update schedule',
      error: {
        code: 'UPDATE_SCHEDULE_ERROR',
        details: [error.message]
      }
    });
  }
};

/**
 * Delete schedule
 * DELETE /api/admin/schedules/:id
 */
exports.deleteSchedule = async (req, res) => {
  try {
    const { id } = req.params;

    const schedule = await Schedule.findByPk(id);
    if (!schedule) {
      return res.status(404).json({
        success: false,
        message: 'Schedule not found',
        error: {
          code: 'SCHEDULE_NOT_FOUND'
        }
      });
    }

    await schedule.destroy();

    logger.info(`Schedule deleted: ${id}`);

    res.status(200).json({
      success: true,
      message: 'Schedule deleted successfully',
      data: null
    });

  } catch (error) {
    logger.error('Delete schedule error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete schedule',
      error: {
        code: 'DELETE_SCHEDULE_ERROR',
        details: [error.message]
      }
    });
  }
};

/**
 * Bulk create schedules (e.g., weekly recurring)
 * POST /api/admin/schedules/bulk
 */
exports.bulkCreateSchedules = async (req, res) => {
  try {
    const { schedules } = req.body;

    if (!Array.isArray(schedules) || schedules.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'schedules must be a non-empty array',
        error: {
          code: 'VALIDATION_ERROR'
        }
      });
    }

    const created = [];
    const errors = [];

    for (let i = 0; i < schedules.length; i++) {
      const scheduleData = schedules[i];
      
      try {
        // Validate required fields
        if (!scheduleData.course_id || !scheduleData.room || 
            !scheduleData.day_of_week || !scheduleData.start_time || !scheduleData.end_time) {
          errors.push({
            index: i,
            data: scheduleData,
            error: 'Missing required fields'
          });
          continue;
        }

        // Check conflicts
        const conflicts = await checkScheduleConflicts({
          room: scheduleData.room,
          day_of_week: scheduleData.day_of_week,
          start_time: scheduleData.start_time,
          end_time: scheduleData.end_time,
          instructor_id: scheduleData.instructor_id,
          course_id: scheduleData.course_id,
          exclude_id: null
        });

        if (conflicts.length > 0) {
          errors.push({
            index: i,
            data: scheduleData,
            error: 'Schedule conflict',
            conflicts: conflicts
          });
          continue;
        }

        // Create schedule
        const newSchedule = await Schedule.create({
          course_id: scheduleData.course_id,
          instructor_id: scheduleData.instructor_id || null,
          room: scheduleData.room,
          day_of_week: scheduleData.day_of_week,
          start_time: scheduleData.start_time,
          end_time: scheduleData.end_time,
          semester: scheduleData.semester || null,
          academic_year: scheduleData.academic_year || null,
          status: scheduleData.status || 'active'
        });

        created.push(newSchedule);

      } catch (error) {
        errors.push({
          index: i,
          data: scheduleData,
          error: error.message
        });
      }
    }

    logger.info(`Bulk create schedules: ${created.length} created, ${errors.length} errors`);

    res.status(errors.length === 0 ? 201 : 207).json({
      success: errors.length === 0,
      message: `Created ${created.length} schedules, ${errors.length} errors`,
      data: {
        created_count: created.length,
        error_count: errors.length,
        created: created,
        errors: errors
      }
    });

  } catch (error) {
    logger.error('Bulk create schedules error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to bulk create schedules',
      error: {
        code: 'BULK_CREATE_ERROR',
        details: [error.message]
      }
    });
  }
};

/**
 * Helper: Check schedule conflicts
 * Returns array of conflicting schedules
 */
async function checkScheduleConflicts({
  room,
  day_of_week,
  start_time,
  end_time,
  instructor_id,
  course_id,
  exclude_id
}) {
  const conflicts = [];

  // Convert times to comparable format (HH:MM:SS)
  const startTime = start_time.length === 5 ? `${start_time}:00` : start_time;
  const endTime = end_time.length === 5 ? `${end_time}:00` : end_time;

  // Check room conflict (same room, same day, overlapping time)
  const roomConflicts = await Schedule.findAll({
    where: {
      room: room,
      day_of_week: day_of_week,
      id: exclude_id ? { [Op.ne]: exclude_id } : { [Op.ne]: -1 },
      [Op.or]: [
        // New schedule starts during existing schedule
        {
          start_time: { [Op.lte]: startTime },
          end_time: { [Op.gt]: startTime }
        },
        // New schedule ends during existing schedule
        {
          start_time: { [Op.lt]: endTime },
          end_time: { [Op.gte]: endTime }
        },
        // Existing schedule is completely within new schedule
        {
          start_time: { [Op.gte]: startTime },
          end_time: { [Op.lte]: endTime }
        }
      ]
    },
    include: [
      {
        model: Course,
        as: 'course',
        attributes: ['course_code', 'course_name']
      }
    ]
  });

  if (roomConflicts.length > 0) {
    conflicts.push({
      type: 'ROOM_CONFLICT',
      message: `Room ${room} is already booked on ${day_of_week}`,
      conflicting_schedules: roomConflicts
    });
  }

  // Check instructor conflict (if instructor assigned)
  if (instructor_id) {
    const instructorConflicts = await Schedule.findAll({
      where: {
        instructor_id: instructor_id,
        day_of_week: day_of_week,
        id: exclude_id ? { [Op.ne]: exclude_id } : { [Op.ne]: -1 },
        [Op.or]: [
          {
            start_time: { [Op.lte]: startTime },
            end_time: { [Op.gt]: startTime }
          },
          {
            start_time: { [Op.lt]: endTime },
            end_time: { [Op.gte]: endTime }
          },
          {
            start_time: { [Op.gte]: startTime },
            end_time: { [Op.lte]: endTime }
          }
        ]
      },
      include: [
        {
          model: Course,
          as: 'course',
          attributes: ['course_code', 'course_name']
        },
        {
          model: Instructor,
          as: 'instructor',
          include: [{
            model: User,
            as: 'user',
            attributes: ['full_name']
          }]
        }
      ]
    });

    if (instructorConflicts.length > 0) {
      conflicts.push({
        type: 'INSTRUCTOR_CONFLICT',
        message: `Instructor has another class on ${day_of_week}`,
        conflicting_schedules: instructorConflicts
      });
    }
  }

  return conflicts;
}
