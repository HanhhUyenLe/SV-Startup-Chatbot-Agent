const { Op } = require('sequelize');
const logger = require('../config/logger');
const { getPaginationParams, paginatedResponse } = require('../utils/pagination');
const { Instructor, User, Major } = require('../models');

/**
 * Get all instructors with pagination and filters
 * GET /api/admin/instructors
 */
const getAllInstructors = async (req, res, next) => {
  try {
    const pagination = getPaginationParams(req.query);
    const { search, status, degree, employment_type, major_id, department } = req.query;

    // Build where clause
    const where = {};
    
    if (status) {
      where.status = status;
    }
    
    if (degree) {
      where.degree = degree;
    }
    
    if (employment_type) {
      where.employment_type = employment_type;
    }

    if (department) {
      where.department = { [Op.like]: `%${department}%` };
    }

    // User search (name, email)
    const userWhere = {};
    if (search) {
      userWhere[Op.or] = [
        { full_name: { [Op.like]: `%${search}%` } },
        { email: { [Op.like]: `%${search}%` } }
      ];
    }

    // Build includes
    const include = [
      {
        model: User,
        as: 'user',
        attributes: ['id', 'email', 'full_name', 'status'],
        where: Object.keys(userWhere).length > 0 ? userWhere : undefined,
        required: Object.keys(userWhere).length > 0
      }
    ];

    const { count, rows } = await Instructor.findAndCountAll({
      where,
      include,
      limit: pagination.limit,
      offset: pagination.offset,
      order: [[pagination.sortBy, pagination.sortOrder]],
      distinct: true
    });

    logger.info(`Fetched ${rows.length} instructors`);

    res.json(paginatedResponse(rows, count, pagination, 'Instructors retrieved successfully'));
  } catch (error) {
    logger.error('Get all instructors error:', error);
    next(error);
  }
};

/**
 * Get instructor by ID
 * GET /api/admin/instructors/:id
 */
const getInstructorById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const instructor = await Instructor.findByPk(id, {
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'email', 'full_name', 'role', 'status']
        }
      ]
    });

    if (!instructor) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'INSTRUCTOR_NOT_FOUND',
          message: 'Instructor not found'
        }
      });
    }

    res.json({
      success: true,
      data: instructor
    });
  } catch (error) {
    logger.error('Get instructor by ID error:', error);
    next(error);
  }
};

/**
 * Create new instructor
 * POST /api/admin/instructors
 */
const createInstructor = async (req, res, next) => {
  try {
    const {
      email,
      password,
      full_name,
      instructor_code,
      department,
      specialization,
      degree,
      employment_type,
      status,
      office_location,
      office_hours,
      phone,
      bio,
      research_interests,
      teaching_experience_years
    } = req.body;

    // Check if instructor code already exists
    const existingInstructor = await Instructor.findOne({ where: { instructor_code } });
    if (existingInstructor) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'DUPLICATE_INSTRUCTOR_CODE',
          message: 'Instructor code already exists'
        }
      });
    }

    // Check if email already exists
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'EMAIL_EXISTS',
          message: 'Email already exists'
        }
      });
    }

    // Create user account
    const user = await User.create({
      email,
      password, // Will be hashed by User model
      full_name,
      role: 'instructor',
      status: 'active'
    });

    // Create instructor profile
    const instructor = await Instructor.create({
      user_id: user.id,
      instructor_code,
      department: department || null,
      specialization: specialization || [],
      degree: degree || 'bachelor',
      employment_type: employment_type || 'full-time',
      status: status || 'active',
      office_location: office_location || null,
      office_hours: office_hours || null,
      phone: phone || null,
      bio: bio || null,
      research_interests: research_interests || null,
      teaching_experience_years: teaching_experience_years || 0
    });

    // Fetch complete instructor data
    const createdInstructor = await Instructor.findByPk(instructor.id, {
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'email', 'full_name', 'role', 'status']
        }
      ]
    });

    logger.info(`Instructor created: ${instructor_code} - ${full_name}`);

    res.status(201).json({
      success: true,
      data: createdInstructor,
      message: 'Instructor created successfully'
    });
  } catch (error) {
    logger.error('Create instructor error:', error);
    next(error);
  }
};

/**
 * Update instructor
 * PUT /api/admin/instructors/:id
 */
const updateInstructor = async (req, res, next) => {
  try {
    const { id } = req.params;
    const {
      full_name,
      instructor_code,
      department,
      specialization,
      degree,
      employment_type,
      status,
      office_location,
      office_hours,
      phone,
      bio,
      research_interests,
      teaching_experience_years
    } = req.body;

    const instructor = await Instructor.findByPk(id, {
      include: [{ model: User, as: 'user' }]
    });

    if (!instructor) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'INSTRUCTOR_NOT_FOUND',
          message: 'Instructor not found'
        }
      });
    }

    // Check if instructor_code is being changed and if it conflicts
    if (instructor_code && instructor_code !== instructor.instructor_code) {
      const existingInstructor = await Instructor.findOne({ where: { instructor_code } });
      if (existingInstructor) {
        return res.status(400).json({
          success: false,
          error: {
            code: 'DUPLICATE_INSTRUCTOR_CODE',
            message: 'Instructor code already exists'
          }
        });
      }
    }

    // Update instructor fields
    if (instructor_code) instructor.instructor_code = instructor_code;
    if (department !== undefined) instructor.department = department;
    if (specialization !== undefined) instructor.specialization = specialization;
    if (degree) instructor.degree = degree;
    if (employment_type) instructor.employment_type = employment_type;
    if (status) instructor.status = status;
    if (office_location !== undefined) instructor.office_location = office_location;
    if (office_hours !== undefined) instructor.office_hours = office_hours;
    if (phone !== undefined) instructor.phone = phone;
    if (bio !== undefined) instructor.bio = bio;
    if (research_interests !== undefined) instructor.research_interests = research_interests;
    if (teaching_experience_years !== undefined) instructor.teaching_experience_years = teaching_experience_years;

    await instructor.save();

    // Update user full_name if provided
    if (full_name && instructor.user) {
      instructor.user.full_name = full_name;
      await instructor.user.save();
    }

    // Reload with associations
    await instructor.reload({
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'email', 'full_name', 'role', 'status']
        }
      ]
    });

    logger.info(`Instructor ${id} updated successfully`);

    res.json({
      success: true,
      data: instructor,
      message: 'Instructor updated successfully'
    });
  } catch (error) {
    logger.error('Update instructor error:', error);
    next(error);
  }
};

/**
 * Delete instructor
 * DELETE /api/admin/instructors/:id
 */
const deleteInstructor = async (req, res, next) => {
  try {
    const { id } = req.params;

    const instructor = await Instructor.findByPk(id, {
      include: [{ model: User, as: 'user' }]
    });

    if (!instructor) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'INSTRUCTOR_NOT_FOUND',
          message: 'Instructor not found'
        }
      });
    }

    // Check if instructor has any schedules (optional - prevent deletion if teaching)
    // const { Schedule } = require('../models');
    // const scheduleCount = await Schedule.count({ where: { instructor_id: id } });
    // if (scheduleCount > 0) {
    //   return res.status(400).json({
    //     success: false,
    //     error: {
    //       code: 'INSTRUCTOR_HAS_SCHEDULES',
    //       message: `Cannot delete instructor with ${scheduleCount} active schedules`
    //     }
    //   });
    // }

    // Delete instructor first
    await instructor.destroy();

    // Delete associated user account
    if (instructor.user) {
      await instructor.user.destroy();
    }

    logger.info(`Instructor ${id} deleted successfully`);

    res.json({
      success: true,
      message: 'Instructor deleted successfully'
    });
  } catch (error) {
    logger.error('Delete instructor error:', error);
    next(error);
  }
};

module.exports = {
  getAllInstructors,
  getInstructorById,
  createInstructor,
  updateInstructor,
  deleteInstructor
};
