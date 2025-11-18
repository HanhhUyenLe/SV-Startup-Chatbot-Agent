const { Op } = require('sequelize');
const { Schedule, Course, Instructor, User } = require('../../models');
const logger = require('../../config/logger');

/**
 * Controller: Schedules Management (Admin Only)
 * Handles class schedule operations for administrators
 */

/**
 * @desc    Get list of schedules with filters and pagination
 * @route   GET /api/admin/schedules
 * @access  Private/Admin
 */
exports.getSchedules = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      course_id = '',
      instructor_id = '',
      room = '',
      day_of_week = '',
      semester = '',
      status = '',
      sort_by = 'created_at',
      sort_order = 'DESC'
    } = req.query;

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
    
    if (semester) {
      where.semester = { [Op.like]: `%${semester}%` };
    }
    
    if (status) {
      where.status = status;
    }

    // Calculate pagination
    const offset = (page - 1) * limit;

    // Fetch schedules with course and instructor details
    const { count, rows: schedules } = await Schedule.findAndCountAll({
      where,
      include: [
        {
          model: Course,
          as: 'course',
          attributes: ['id', 'code', 'name', 'credits']
        },
        {
          model: Instructor,
          as: 'instructor',
          attributes: ['id', 'instructor_code', 'department'],
          include: [{
            model: User,
            as: 'user',
            attributes: ['id', 'full_name']
          }]
        }
      ],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [[sort_by, sort_order]],
      distinct: true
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
    logger.error('Get schedules error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'FETCH_ERROR',
        message: 'Failed to retrieve schedules'
      }
    });
  }
};

/**
 * @desc    Get single schedule by ID
 * @route   GET /api/admin/schedules/:id
 * @access  Private/Admin
 */
exports.getScheduleById = async (req, res) => {
  try {
    const { id } = req.params;

    const schedule = await Schedule.findByPk(id, {
      include: [
        {
          model: Course,
          as: 'course',
          attributes: ['id', 'code', 'name', 'credits', 'description']
        },
        {
          model: Instructor,
          as: 'instructor',
          attributes: ['id', 'instructor_code', 'department', 'degree'],
          include: [{
            model: User,
            as: 'user',
            attributes: ['id', 'full_name', 'email']
          }]
        }
      ]
    });

    if (!schedule) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: 'Schedule not found'
        }
      });
    }

    res.json({
      success: true,
      message: 'Schedule details retrieved successfully',
      data: { schedule }
    });
  } catch (error) {
    logger.error('Get schedule by ID error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'FETCH_ERROR',
        message: 'Failed to retrieve schedule details'
      }
    });
  }
};

/**
 * @desc    Create new schedule
 * @route   POST /api/admin/schedules
 * @access  Private/Admin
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
      max_students,
      notes
    } = req.body;

    // Check if course exists
    const course = await Course.findByPk(course_id);
    if (!course) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'COURSE_NOT_FOUND',
          message: 'Course not found'
        }
      });
    }

    // Check if instructor exists (if provided)
    if (instructor_id) {
      const instructor = await Instructor.findByPk(instructor_id);
      if (!instructor) {
        return res.status(404).json({
          success: false,
          error: {
            code: 'INSTRUCTOR_NOT_FOUND',
            message: 'Instructor not found'
          }
        });
      }
    }

    // Check for time conflicts
    const conflictWhere = {
      room,
      day_of_week,
      status: { [Op.in]: ['scheduled', 'ongoing'] },
      [Op.or]: [
        {
          start_time: { [Op.between]: [start_time, end_time] }
        },
        {
          end_time: { [Op.between]: [start_time, end_time] }
        },
        {
          [Op.and]: [
            { start_time: { [Op.lte]: start_time } },
            { end_time: { [Op.gte]: end_time } }
          ]
        }
      ]
    };
    
    // Only add semester to conflict check if provided
    if (semester !== null && semester !== undefined) {
      conflictWhere.semester = semester;
    }
    
    const conflict = await Schedule.findOne({
      where: conflictWhere
    });

    if (conflict) {
      return res.status(409).json({
        success: false,
        error: {
          code: 'SCHEDULE_CONFLICT',
          message: `Room ${room} is already booked on ${day_of_week} during this time`,
          details: { conflicting_schedule_id: conflict.id }
        }
      });
    }

    // Create schedule
    const schedule = await Schedule.create({
      course_id,
      instructor_id,
      room,
      day_of_week,
      start_time,
      end_time,
      semester,
      max_students: max_students || 40,
      enrolled_count: 0,
      status: 'scheduled',
      notes
    });

    // Fetch with associations
    const scheduleWithDetails = await Schedule.findByPk(schedule.id, {
      include: [
        {
          model: Course,
          as: 'course',
          attributes: ['id', 'code', 'name']
        },
        {
          model: Instructor,
          as: 'instructor',
          attributes: ['id', 'instructor_code'],
          include: [{
            model: User,
            as: 'user',
            attributes: ['full_name']
          }]
        }
      ]
    });

    res.status(201).json({
      success: true,
      message: 'Schedule created successfully',
      data: { schedule: scheduleWithDetails }
    });
  } catch (error) {
    logger.error('Create schedule error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'CREATE_ERROR',
        message: 'Failed to create schedule',
        details: process.env.NODE_ENV === 'development' ? error.message : undefined
      }
    });
  }
};

/**
 * @desc    Update schedule
 * @route   PUT /api/admin/schedules/:id
 * @access  Private/Admin
 */
exports.updateSchedule = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const schedule = await Schedule.findByPk(id);
    if (!schedule) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: 'Schedule not found'
        }
      });
    }

    // Check for conflicts if time/room/day changed
    if (updates.room || updates.day_of_week || updates.start_time || updates.end_time) {
      const conflict = await Schedule.findOne({
        where: {
          id: { [Op.ne]: id },
          room: updates.room || schedule.room,
          day_of_week: updates.day_of_week || schedule.day_of_week,
          semester: updates.semester || schedule.semester,
          status: { [Op.in]: ['scheduled', 'ongoing'] },
          [Op.or]: [
            {
              start_time: {
                [Op.between]: [
                  updates.start_time || schedule.start_time,
                  updates.end_time || schedule.end_time
                ]
              }
            },
            {
              end_time: {
                [Op.between]: [
                  updates.start_time || schedule.start_time,
                  updates.end_time || schedule.end_time
                ]
              }
            }
          ]
        }
      });

      if (conflict) {
        return res.status(409).json({
          success: false,
          error: {
            code: 'SCHEDULE_CONFLICT',
            message: 'Schedule conflicts with existing booking'
          }
        });
      }
    }

    // Update schedule
    await schedule.update(updates);

    // Fetch updated schedule with associations
    const updatedSchedule = await Schedule.findByPk(id, {
      include: [
        {
          model: Course,
          as: 'course',
          attributes: ['id', 'code', 'name']
        },
        {
          model: Instructor,
          as: 'instructor',
          attributes: ['id', 'instructor_code'],
          include: [{
            model: User,
            as: 'user',
            attributes: ['full_name']
          }]
        }
      ]
    });

    res.json({
      success: true,
      message: 'Schedule updated successfully',
      data: { schedule: updatedSchedule }
    });
  } catch (error) {
    logger.error('Update schedule error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'UPDATE_ERROR',
        message: 'Failed to update schedule'
      }
    });
  }
};

/**
 * @desc    Delete schedule
 * @route   DELETE /api/admin/schedules/:id
 * @access  Private/Admin
 */
exports.deleteSchedule = async (req, res) => {
  try {
    const { id } = req.params;

    const schedule = await Schedule.findByPk(id);
    if (!schedule) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: 'Schedule not found'
        }
      });
    }

    // Check if schedule has enrolled students
    if (schedule.enrolled_count > 0) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'HAS_ENROLLMENTS',
          message: 'Cannot delete schedule with enrolled students. Cancel it instead.'
        }
      });
    }

    await schedule.destroy();

    res.json({
      success: true,
      message: 'Schedule deleted successfully'
    });
  } catch (error) {
    logger.error('Delete schedule error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'DELETE_ERROR',
        message: 'Failed to delete schedule'
      }
    });
  }
};

/**
 * @desc    Check for schedule conflicts
 * @route   GET /api/admin/schedules/conflicts
 * @access  Private/Admin
 */
exports.checkConflicts = async (req, res) => {
  try {
    const {
      room,
      day_of_week,
      start_time,
      end_time,
      semester,
      exclude_id
    } = req.query;

    if (!room || !day_of_week || !start_time || !end_time || !semester) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'MISSING_PARAMETERS',
          message: 'Required parameters: room, day_of_week, start_time, end_time, semester'
        }
      });
    }

    const where = {
      room,
      day_of_week,
      semester,
      status: { [Op.in]: ['scheduled', 'ongoing'] },
      [Op.or]: [
        {
          start_time: { [Op.between]: [start_time, end_time] }
        },
        {
          end_time: { [Op.between]: [start_time, end_time] }
        },
        {
          [Op.and]: [
            { start_time: { [Op.lte]: start_time } },
            { end_time: { [Op.gte]: end_time } }
          ]
        }
      ]
    };

    if (exclude_id) {
      where.id = { [Op.ne]: exclude_id };
    }

    const conflicts = await Schedule.findAll({
      where,
      include: [
        {
          model: Course,
          as: 'course',
          attributes: ['id', 'code', 'name']
        },
        {
          model: Instructor,
          as: 'instructor',
          attributes: ['id', 'instructor_code'],
          include: [{
            model: User,
            as: 'user',
            attributes: ['full_name']
          }]
        }
      ]
    });

    res.json({
      success: true,
      message: conflicts.length > 0 ? 'Conflicts found' : 'No conflicts found',
      data: {
        has_conflicts: conflicts.length > 0,
        count: conflicts.length,
        conflicts
      }
    });
  } catch (error) {
    logger.error('Check conflicts error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'CHECK_ERROR',
        message: 'Failed to check conflicts'
      }
    });
  }
};

/**
 * @desc    Bulk create schedules
 * @route   POST /api/admin/schedules/bulk
 * @access  Private/Admin
 */
exports.bulkCreate = async (req, res) => {
  try {
    const { schedules } = req.body;

    if (!Array.isArray(schedules) || schedules.length === 0) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_INPUT',
          message: 'schedules must be a non-empty array'
        }
      });
    }

    const results = {
      created: [],
      failed: []
    };

    // Process each schedule
    for (const scheduleData of schedules) {
      try {
        // Check for conflicts
        const conflict = await Schedule.findOne({
          where: {
            room: scheduleData.room,
            day_of_week: scheduleData.day_of_week,
            semester: scheduleData.semester,
            status: { [Op.in]: ['scheduled', 'ongoing'] },
            [Op.or]: [
              {
                start_time: {
                  [Op.between]: [scheduleData.start_time, scheduleData.end_time]
                }
              },
              {
                end_time: {
                  [Op.between]: [scheduleData.start_time, scheduleData.end_time]
                }
              }
            ]
          }
        });

        if (conflict) {
          results.failed.push({
            data: scheduleData,
            reason: 'Schedule conflict'
          });
          continue;
        }

        // Create schedule
        const schedule = await Schedule.create({
          ...scheduleData,
          enrolled_count: 0,
          status: 'scheduled'
        });

        results.created.push(schedule.id);
      } catch (error) {
        results.failed.push({
          data: scheduleData,
          reason: error.message
        });
      }
    }

    res.status(results.created.length > 0 ? 201 : 400).json({
      success: results.created.length > 0,
      message: `Created ${results.created.length} schedules, ${results.failed.length} failed`,
      data: {
        created_count: results.created.length,
        failed_count: results.failed.length,
        created_ids: results.created,
        failures: results.failed
      }
    });
  } catch (error) {
    logger.error('Bulk create schedules error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'BULK_CREATE_ERROR',
        message: 'Failed to bulk create schedules'
      }
    });
  }
};
