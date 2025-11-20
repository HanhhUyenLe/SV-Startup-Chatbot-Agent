const { Op } = require('sequelize');
const logger = require('../config/logger');
const { getPaginationParams, paginatedResponse } = require('../utils/pagination');

// ✅ Import Major model từ models/index.js
const { Major } = require('../models');

/**
 * Get all majors
 * GET /api/majors
 */
const getAllMajors = async (req, res, next) => {
  try {
    const pagination = getPaginationParams(req.query);
    const { search, status, degree_type } = req.query;
    const { Student } = require('../models');

    // Build where clause
    const where = {};
    
    if (status) {
      where.status = status;
    }
    
    if (degree_type) {
      where.degree_type = degree_type;
    }

    if (search) {
      // DB column is 'name', not 'major_name'
      where[Op.or] = [
        { name: { [Op.like]: `%${search}%` } },
        { code: { [Op.like]: `%${search}%` } }
      ];
    }

    const { count, rows } = await Major.findAndCountAll({
      where,
      limit: pagination.limit,
      offset: pagination.offset,
      order: [[pagination.sortBy, pagination.sortOrder]]
    });

    // Add student count to each major
    const majorsWithCount = await Promise.all(
      rows.map(async (major) => {
        const studentCount = await Student.count({ where: { major_id: major.id } });
        return {
          ...major.toJSON(),
          student_count: studentCount
        };
      })
    );

    logger.info(`Fetched ${majorsWithCount.length} majors`);

    res.json(paginatedResponse(majorsWithCount, count, pagination, 'Majors retrieved successfully'));
  } catch (error) {
    logger.error('Get all majors error:', error);
    next(error);
  }
};

/**
 * Get major by ID
 * GET /api/majors/:id
 */
const getMajorById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const major = await Major.findByPk(id);

    if (!major) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'MAJOR_NOT_FOUND',
          message: 'Major not found'
        }
      });
    }

    res.json({
      success: true,
      data: major
    });
  } catch (error) {
    logger.error('Get major by ID error:', error);
    next(error);
  }
};

/**
 * Get students by major
 * GET /api/majors/:id/students
 */
const getStudentsByMajor = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { Student, User } = require('../models');

    const major = await Major.findByPk(id);

    if (!major) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'MAJOR_NOT_FOUND',
          message: 'Major not found'
        }
      });
    }

    const students = await Student.findAll({
      where: { major_id: id },
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'email', 'full_name', 'status']
        }
      ]
    });

    res.json({
      success: true,
      data: {
        major,
        students,
        count: students.length
      }
    });
  } catch (error) {
    logger.error('Get students by major error:', error);
    next(error);
  }
};

/**
 * Create new major
 * POST /api/majors
 */
const createMajor = async (req, res, next) => {
  try {
    const { major_name, code, description, duration, degree_type, status, faculty_id } = req.body;

    // Validation
    if (!major_name || !code) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Major name and code are required'
        }
      });
    }

    // Check if code already exists
    const existingMajor = await Major.findOne({ where: { code } });
    if (existingMajor) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'DUPLICATE_CODE',
          message: 'Major code already exists'
        }
      });
    }

    // Create new major
    const major = await Major.create({
      name: major_name, // DB column is 'name'
      code,
      description: description || null,
      duration: duration || 4,
      degree_type: degree_type || 'bachelor',
      status: status || 'active',
      faculty_id: faculty_id || null
    });

    logger.info(`Major created: ${major.code} - ${major.name}`);

    res.status(201).json({
      success: true,
      data: major,
      message: 'Major created successfully'
    });
  } catch (error) {
    logger.error('Create major error:', error);
    next(error);
  }
};

/**
 * Update major
 * PUT /api/majors/:id
 */
const updateMajor = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { major_name, code, description, duration, degree_type, status } = req.body;

    const major = await Major.findByPk(id);

    if (!major) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'MAJOR_NOT_FOUND',
          message: 'Major not found'
        }
      });
    }

    // Check if code is being changed and if it conflicts
    if (code && code !== major.code) {
      const existingMajor = await Major.findOne({ where: { code } });
      if (existingMajor) {
        return res.status(400).json({
          success: false,
          error: {
            code: 'DUPLICATE_CODE',
            message: 'Major code already exists'
          }
        });
      }
    }

    // Update fields
    if (major_name) major.name = major_name; // DB column is 'name'
    if (code) major.code = code;
    if (description !== undefined) major.description = description;
    if (duration) major.duration = duration;
    if (degree_type) major.degree_type = degree_type;
    if (status) major.status = status;

    await major.save();

    logger.info(`Major ${id} updated successfully`);

    res.json({
      success: true,
      data: major,
      message: 'Major updated successfully'
    });
  } catch (error) {
    logger.error('Update major error:', error);
    next(error);
  }
};

/**
 * Delete major
 * DELETE /api/majors/:id
 */
const deleteMajor = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { Student } = require('../models');

    const major = await Major.findByPk(id);

    if (!major) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'MAJOR_NOT_FOUND',
          message: 'Major not found'
        }
      });
    }

    // Check if major has students
    const studentCount = await Student.count({ where: { major_id: id } });

    if (studentCount > 0) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'MAJOR_HAS_STUDENTS',
          message: `Cannot delete major. ${studentCount} student(s) are assigned to this major.`,
          details: { student_count: studentCount }
        }
      });
    }

    await major.destroy();

    logger.info(`Major ${id} deleted successfully`);

    res.json({
      success: true,
      message: 'Major deleted successfully'
    });
  } catch (error) {
    logger.error('Delete major error:', error);
    next(error);
  }
};

module.exports = {
  getAllMajors,
  getMajorById,
  getStudentsByMajor,
  createMajor,
  updateMajor,
  deleteMajor,
  Major
};
