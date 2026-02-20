const { Op } = require('sequelize');
const { Course, Program, Faculty, User } = require('../../models');
const logger = require('../../config/logger');

/**
 * Get all courses (with pagination, search, filter)
 * GET /api/admin/courses
 */
const getAllCourses = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 20,
      search,
      program_id,
      semester,
      year,
      sort_by = 'created_at',
      sort_order = 'DESC'
    } = req.query;

    // Build where clause
    const where = {};

    if (search) {
      where[Op.or] = [
        { code: { [Op.like]: `%${search}%` } },
        { name: { [Op.like]: `%${search}%` } }
      ];
    }

    if (program_id) {
      where.program_id = program_id;
    }

    if (semester) {
      where.semester = semester;
    }

    if (year) {
      where.year = year;
    }

    // Calculate offset
    const offset = (page - 1) * limit;

    // Query with pagination
    const { count, rows: courses } = await Course.findAndCountAll({
      where,
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [[sort_by, sort_order.toUpperCase()]],
      include: [
        {
          model: Program,
          as: 'program',
          attributes: ['id', 'name', 'code'],
          include: [
            {
              model: Faculty,
              as: 'faculty',
              attributes: ['id', 'name']
            }
          ]
        }
      ]
    });

    res.json({
      success: true,
      data: {
        courses,
        pagination: {
          total: count,
          page: parseInt(page),
          limit: parseInt(limit),
          total_pages: Math.ceil(count / limit)
        }
      },
      message: 'Courses retrieved successfully'
    });
  } catch (error) {
    logger.error('Get all courses error:', error);
    next(error);
  }
};

/**
 * Get single course by ID
 * GET /api/admin/courses/:id
 */
const getCourseById = async (req, res, next) => {
  try {
    const courseId = req.params.id;

    const course = await Course.findByPk(courseId, {
      include: [
        {
          model: Program,
          as: 'program',
          include: [
            {
              model: Faculty,
              as: 'faculty'
            }
          ]
        }
      ]
    });

    if (!course) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'COURSE_NOT_FOUND',
          message: 'Course not found'
        }
      });
    }

    res.json({
      success: true,
      data: course,
      message: 'Course retrieved successfully'
    });
  } catch (error) {
    logger.error('Get course by ID error:', error);
    next(error);
  }
};

/**
 * Create new course
 * POST /api/admin/courses
 */
const createCourse = async (req, res, next) => {
  try {
    const {
      code,
      name,
      credits,
      description,
      program_id,
      semester,
      year,
      instructor_id,
      max_students,
      prerequisites
    } = req.body;

    // Check if course code already exists
    const existingCourse = await Course.findOne({ where: { code } });
    if (existingCourse) {
      return res.status(409).json({
        success: false,
        error: {
          code: 'COURSE_EXISTS',
          message: `Course with code "${code}" already exists`
        }
      });
    }

    // Verify program exists
    if (program_id) {
      const program = await Program.findByPk(program_id);
      if (!program) {
        return res.status(404).json({
          success: false,
          error: {
            code: 'PROGRAM_NOT_FOUND',
            message: 'Program not found'
          }
        });
      }
    }

    // Create course
    const course = await Course.create({
      code,
      name,
      credits,
      description,
      program_id,
      semester,
      year,
      instructor_id,
      max_students,
      prerequisites
    });

    logger.info(`Course created: ${code} by admin ${req.user.id}`);

    res.status(201).json({
      success: true,
      data: course,
      message: 'Course created successfully'
    });
  } catch (error) {
    logger.error('Create course error:', error);
    next(error);
  }
};

/**
 * Update course
 * PUT /api/admin/courses/:id
 */
const updateCourse = async (req, res, next) => {
  try {
    const courseId = req.params.id;
    const {
      code,
      name,
      credits,
      description,
      program_id,
      semester,
      year,
      instructor_id,
      max_students,
      prerequisites
    } = req.body;

    // Find course
    const course = await Course.findByPk(courseId);
    if (!course) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'COURSE_NOT_FOUND',
          message: 'Course not found'
        }
      });
    }

    // Check if new code conflicts with existing course
    if (code && code !== course.code) {
      const existingCourse = await Course.findOne({ where: { code } });
      if (existingCourse) {
        return res.status(409).json({
          success: false,
          error: {
            code: 'COURSE_CODE_EXISTS',
            message: `Course code "${code}" is already in use`
          }
        });
      }
    }

    // Verify program exists if changing
    if (program_id && program_id !== course.program_id) {
      const program = await Program.findByPk(program_id);
      if (!program) {
        return res.status(404).json({
          success: false,
          error: {
            code: 'PROGRAM_NOT_FOUND',
            message: 'Program not found'
          }
        });
      }
    }

    // Update course
    await course.update({
      code: code || course.code,
      name: name || course.name,
      credits: credits !== undefined ? credits : course.credits,
      description: description !== undefined ? description : course.description,
      program_id: program_id || course.program_id,
      semester: semester !== undefined ? semester : course.semester,
      year: year || course.year,
      instructor_id: instructor_id || course.instructor_id,
      max_students: max_students !== undefined ? max_students : course.max_students,
      prerequisites: prerequisites || course.prerequisites
    });

    logger.info(`Course updated: ${course.code} by admin ${req.user.id}`);

    res.json({
      success: true,
      data: course,
      message: 'Course updated successfully'
    });
  } catch (error) {
    logger.error('Update course error:', error);
    next(error);
  }
};

/**
 * Delete course
 * DELETE /api/admin/courses/:id
 */
const deleteCourse = async (req, res, next) => {
  try {
    const courseId = req.params.id;

    const course = await Course.findByPk(courseId);
    if (!course) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'COURSE_NOT_FOUND',
          message: 'Course not found'
        }
      });
    }

    // Check if course has enrolled students (optional - implement if you have enrollments table)
    // const enrollmentCount = await Enrollment.count({ where: { course_id: courseId } });
    // if (enrollmentCount > 0) {
    //   return res.status(409).json({
    //     success: false,
    //     error: {
    //       code: 'COURSE_HAS_ENROLLMENTS',
    //       message: `Cannot delete course with ${enrollmentCount} enrolled students`
    //     }
    //   });
    // }

    await course.destroy();

    logger.info(`Course deleted: ${course.code} by admin ${req.user.id}`);

    res.json({
      success: true,
      message: 'Course deleted successfully'
    });
  } catch (error) {
    logger.error('Delete course error:', error);
    next(error);
  }
};

/**
 * Batch delete courses
 * DELETE /api/admin/courses/batch
 */
const batchDeleteCourses = async (req, res, next) => {
  try {
    const { course_ids } = req.body;

    if (!Array.isArray(course_ids) || course_ids.length === 0) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_INPUT',
          message: 'course_ids must be a non-empty array'
        }
      });
    }

    const deletedCount = await Course.destroy({
      where: {
        id: {
          [Op.in]: course_ids
        }
      }
    });

    logger.info(`Batch deleted ${deletedCount} courses by admin ${req.user.id}`);

    res.json({
      success: true,
      data: {
        deleted_count: deletedCount
      },
      message: `${deletedCount} courses deleted successfully`
    });
  } catch (error) {
    logger.error('Batch delete courses error:', error);
    next(error);
  }
};

/**
 * Toggle course status (active/inactive)
 * PATCH /api/admin/courses/:id/toggle-status
 */
const toggleCourseStatus = async (req, res, next) => {
  try {
    const courseId = req.params.id;

    const course = await Course.findByPk(courseId);
    if (!course) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'COURSE_NOT_FOUND',
          message: 'Course not found'
        }
      });
    }

    // Toggle status
    const newStatus = course.status === 'active' ? 'inactive' : 'active';
    await course.update({ status: newStatus });

    logger.info(`Course ${course.code} status changed to ${newStatus} by admin ${req.user.id}`);

    res.json({
      success: true,
      data: {
        id: course.id,
        code: course.code,
        name: course.name,
        status: course.status
      },
      message: `Course ${newStatus === 'active' ? 'activated' : 'deactivated'} successfully`
    });
  } catch (error) {
    logger.error('Toggle course status error:', error);
    next(error);
  }
};

/**
 * Update course status (set specific status)
 * PATCH /api/admin/courses/:id/status
 */
const updateCourseStatus = async (req, res, next) => {
  try {
    const courseId = req.params.id;
    const { status } = req.body;

    // Validate status
    if (!status || !['active', 'inactive'].includes(status)) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_STATUS',
          message: 'Status must be either "active" or "inactive"'
        }
      });
    }

    const course = await Course.findByPk(courseId);
    if (!course) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'COURSE_NOT_FOUND',
          message: 'Course not found'
        }
      });
    }

    await course.update({ status });

    logger.info(`Course ${course.code} status set to ${status} by admin ${req.user.id}`);

    res.json({
      success: true,
      data: {
        id: course.id,
        code: course.code,
        name: course.name,
        status: course.status
      },
      message: `Course status updated to ${status} successfully`
    });
  } catch (error) {
    logger.error('Update course status error:', error);
    next(error);
  }
};

module.exports = {
  getAllCourses,
  getCourseById,
  createCourse,
  updateCourse,
  deleteCourse,
  batchDeleteCourses,
  toggleCourseStatus,
  updateCourseStatus
};
