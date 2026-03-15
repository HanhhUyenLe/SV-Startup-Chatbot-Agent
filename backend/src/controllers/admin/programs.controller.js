const { Op } = require('sequelize');
const { Program, Faculty, Course } = require('../../models');
const logger = require('../../config/logger');

/**
 * Get all programs
 * GET /api/admin/programs
 */
const getAllPrograms = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 20,
      search,
      faculty_id,
      level,
      status,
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

    if (faculty_id) {
      where.faculty_id = faculty_id;
    }

    if (level) {
      where.level = level;
    }

    if (status) {
      where.status = status;
    }

    const offset = (page - 1) * limit;

    const { count, rows: programs } = await Program.findAndCountAll({
      where,
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [[sort_by, sort_order.toUpperCase()]],
      include: [
        {
          model: Faculty,
          as: 'faculty',
          attributes: ['id', 'name', 'code']
        }
      ]
    });

    res.json({
      success: true,
      data: {
        programs,
        pagination: {
          total: count,
          page: parseInt(page),
          limit: parseInt(limit),
          total_pages: Math.ceil(count / limit)
        }
      },
      message: 'Programs retrieved successfully'
    });
  } catch (error) {
    logger.error('Get all programs error:', error);
    next(error);
  }
};

/**
 * Get program by ID
 * GET /api/admin/programs/:id
 */
const getProgramById = async (req, res, next) => {
  try {
    const programId = req.params.id;

    const program = await Program.findByPk(programId, {
      include: [
        {
          model: Faculty,
          as: 'faculty'
        },
        {
          model: Course,
          as: 'courses',
          attributes: ['id', 'code', 'name', 'credits']
        }
      ]
    });

    if (!program) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'PROGRAM_NOT_FOUND',
          message: 'Program not found'
        }
      });
    }

    res.json({
      success: true,
      data: program,
      message: 'Program retrieved successfully'
    });
  } catch (error) {
    logger.error('Get program by ID error:', error);
    next(error);
  }
};

/**
 * Create new program
 * POST /api/admin/programs
 */
const createProgram = async (req, res, next) => {
  try {
    const {
      code,
      name,
      faculty_id,
      level,
      duration_years,
      description,
      requirements,
      status
    } = req.body;

    // Check if code exists
    const existingProgram = await Program.findOne({ where: { code } });
    if (existingProgram) {
      return res.status(409).json({
        success: false,
        error: {
          code: 'PROGRAM_EXISTS',
          message: `Program with code "${code}" already exists`
        }
      });
    }

    // Verify faculty exists
    const faculty = await Faculty.findByPk(faculty_id);
    if (!faculty) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'FACULTY_NOT_FOUND',
          message: 'Faculty not found'
        }
      });
    }

    // Create program
    const program = await Program.create({
      code,
      name,
      faculty_id,
      level: level || 'bachelor',
      duration_years: duration_years || 4,
      description,
      requirements,
      status: status || 'active'
    });

    logger.info(`Program created: ${code} by admin ${req.user.id}`);

    res.status(201).json({
      success: true,
      data: program,
      message: 'Program created successfully'
    });
  } catch (error) {
    logger.error('Create program error:', error);
    next(error);
  }
};

/**
 * Update program
 * PUT /api/admin/programs/:id
 */
const updateProgram = async (req, res, next) => {
  try {
    const programId = req.params.id;
    const {
      code,
      name,
      faculty_id,
      level,
      duration_years,
      description,
      requirements,
      status
    } = req.body;

    const program = await Program.findByPk(programId);
    if (!program) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'PROGRAM_NOT_FOUND',
          message: 'Program not found'
        }
      });
    }

    // Check code conflict
    if (code && code !== program.code) {
      const existingProgram = await Program.findOne({ where: { code } });
      if (existingProgram) {
        return res.status(409).json({
          success: false,
          error: {
            code: 'PROGRAM_CODE_EXISTS',
            message: `Program code "${code}" is already in use`
          }
        });
      }
    }

    // Verify faculty if changing
    if (faculty_id && faculty_id !== program.faculty_id) {
      const faculty = await Faculty.findByPk(faculty_id);
      if (!faculty) {
        return res.status(404).json({
          success: false,
          error: {
            code: 'FACULTY_NOT_FOUND',
            message: 'Faculty not found'
          }
        });
      }
    }

    // Update
    await program.update({
      code: code || program.code,
      name: name || program.name,
      faculty_id: faculty_id || program.faculty_id,
      level: level || program.level,
      duration_years: duration_years !== undefined ? duration_years : program.duration_years,
      description: description !== undefined ? description : program.description,
      requirements: requirements !== undefined ? requirements : program.requirements,
      status: status || program.status
    });

    logger.info(`Program updated: ${program.code} by admin ${req.user.id}`);

    res.json({
      success: true,
      data: program,
      message: 'Program updated successfully'
    });
  } catch (error) {
    logger.error('Update program error:', error);
    next(error);
  }
};

/**
 * Delete program
 * DELETE /api/admin/programs/:id
 */
const deleteProgram = async (req, res, next) => {
  try {
    const programId = req.params.id;

    const program = await Program.findByPk(programId);
    if (!program) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'PROGRAM_NOT_FOUND',
          message: 'Program not found'
        }
      });
    }

    // Check if program has courses
    const courseCount = await Course.count({ where: { program_id: programId } });
    if (courseCount > 0) {
      return res.status(409).json({
        success: false,
        error: {
          code: 'PROGRAM_HAS_COURSES',
          message: `Cannot delete program with ${courseCount} courses. Delete courses first.`
        }
      });
    }

    await program.destroy();

    logger.info(`Program deleted: ${program.code} by admin ${req.user.id}`);

    res.json({
      success: true,
      message: 'Program deleted successfully'
    });
  } catch (error) {
    logger.error('Delete program error:', error);
    next(error);
  }
};

/**
 * Batch delete programs
 * DELETE /api/admin/programs/batch
 */
const batchDeletePrograms = async (req, res, next) => {
  try {
    const { program_ids } = req.body;

    if (!Array.isArray(program_ids) || program_ids.length === 0) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_INPUT',
          message: 'program_ids must be a non-empty array'
        }
      });
    }

    // Check for courses in any program
    const courseCount = await Course.count({
      where: {
        program_id: {
          [Op.in]: program_ids
        }
      }
    });

    if (courseCount > 0) {
      return res.status(409).json({
        success: false,
        error: {
          code: 'PROGRAMS_HAVE_COURSES',
          message: `Cannot delete programs with ${courseCount} associated courses`
        }
      });
    }

    const deletedCount = await Program.destroy({
      where: {
        id: {
          [Op.in]: program_ids
        }
      }
    });

    logger.info(`Batch deleted ${deletedCount} programs by admin ${req.user.id}`);

    res.json({
      success: true,
      data: {
        deleted_count: deletedCount
      },
      message: `${deletedCount} programs deleted successfully`
    });
  } catch (error) {
    logger.error('Batch delete programs error:', error);
    next(error);
  }
};

module.exports = {
  getAllPrograms,
  getProgramById,
  createProgram,
  updateProgram,
  deleteProgram,
  batchDeletePrograms
};
