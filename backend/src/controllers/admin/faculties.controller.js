const { Op } = require('sequelize');
const { Faculty, Major, Program } = require('../../models');
const logger = require('../../config/logger');

/**
 * Admin Faculties Controller
 * Manages university faculties (khoa)
 */

/**
 * Get list of faculties
 * GET /api/admin/faculties
 */
const getFaculties = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 20,
      search = '',
      status,
      sort_by = 'created_at',
      sort_order = 'DESC'
    } = req.query;

    logger.info(`Admin ${req.user.id} fetching faculties list`);

    // ✅ Build query conditions
    const where = {};
    
    if (status) {
      where.status = status;
    }
    
    if (search) {
      where[Op.or] = [
        { name: { [Op.like]: `%${search}%` } },
        { code: { [Op.like]: `%${search}%` } },
        { dean_name: { [Op.like]: `%${search}%` } },
        { email: { [Op.like]: `%${search}%` } }
      ];
    }

    // ✅ Query database with pagination
    const { count, rows } = await Faculty.findAndCountAll({
      where,
      limit: parseInt(limit),
      offset: (parseInt(page) - 1) * parseInt(limit),
      order: [[sort_by, sort_order]],
      include: [{
        model: Program,
        as: 'programs', // ✅ CRITICAL: Must match alias in models/index.js
        attributes: ['id', 'name'],
        required: false
      }]
    });

    // ✅ Calculate statistics for each faculty
    const faculties = rows.map(faculty => {
      const facultyData = faculty.toJSON();
      return {
        ...facultyData,
        total_programs: facultyData.programs?.length || 0, // ✅ lowercase 'p' to match alias
        total_students: 0 // TODO: Calculate from students table if needed
      };
    });

    logger.info(`Admin ${req.user.id} fetched ${faculties.length} faculties`);

    return res.status(200).json({
      success: true,
      message: 'Faculties retrieved successfully',
      data: {
        faculties,
        pagination: {
          total: count,
          page: parseInt(page),
          limit: parseInt(limit),
          total_pages: Math.ceil(count / parseInt(limit))
        }
      }
    });
  } catch (error) {
    logger.error('Get faculties error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve faculties',
      error: { code: 'FETCH_ERROR', details: error.message }
    });
  }
};

/**
 * Get faculty by ID
 * GET /api/admin/faculties/:id
 */
const getFacultyById = async (req, res, next) => {
  try {
    const { id } = req.params;

    logger.info(`Admin ${req.user.id} fetching faculty ${id}`);

    // TODO: Replace with database query
    const mockFaculty = {
      id: parseInt(id),
      name: 'Khoa Công nghệ thông tin',
      code: 'CNTT',
      description: 'Khoa đào tạo chuyên ngành Công nghệ thông tin với các chương trình đào tạo chất lượng cao',
      dean_name: 'PGS.TS Nguyễn Văn A',
      email: 'cntt@ntt.edu.vn',
      phone: '0281234567',
      office_location: 'Tầng 3, Nhà A',
      website: 'https://cntt.ntt.edu.vn',
      status: 'active',
      programs: [
        { id: 1, name: 'Công nghệ thông tin', code: 'CNTT', level: 'bachelor', total_students: 500 },
        { id: 2, name: 'Khoa học máy tính', code: 'KHMT', level: 'bachelor', total_students: 250 },
        { id: 3, name: 'An toàn thông tin', code: 'ATTT', level: 'bachelor', total_students: 100 }
      ],
      statistics: {
        total_programs: 3,
        total_students: 850,
        total_instructors: 45,
        graduation_rate: 92.5
      },
      created_at: '2020-01-15T10:00:00Z',
      updated_at: '2025-10-20T15:30:00Z'
    };

    logger.info(`Admin ${req.user.id} fetched faculty ${id} details`);

    return res.status(200).json({
      success: true,
      message: 'Faculty details retrieved successfully',
      data: mockFaculty
    });
  } catch (error) {
    logger.error('Get faculty by ID error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve faculty details',
      error: { code: 'FETCH_ERROR', details: error.message }
    });
  }
};

/**
 * Create new faculty
 * POST /api/admin/faculties
 */
const createFaculty = async (req, res, next) => {
  try {
    const {
      name,
      code,
      description,
      dean_name,
      email,
      phone,
      office_location,
      website,
      status = 'active'
    } = req.body;

    logger.info(`Admin ${req.user.id} creating new faculty`, { code, name });

    // ✅ Check if code already exists
    const existingFaculty = await Faculty.findOne({ where: { code } });
    if (existingFaculty) {
      return res.status(409).json({
        success: false,
        message: 'Faculty code already exists',
        error: { code: 'DUPLICATE_CODE', details: `Code '${code}' is already in use` }
      });
    }

    // ✅ Create faculty in database
    const newFaculty = await Faculty.create({
      name,
      code,
      description,
      dean_name,
      email,
      phone,
      office_location,
      website,
      status
    });

    logger.info(`Admin ${req.user.id} created faculty ${code} successfully`);

    return res.status(201).json({
      success: true,
      message: 'Faculty created successfully',
      data: {
        ...newFaculty.toJSON(),
        total_programs: 0,
        total_students: 0
      }
    });
  } catch (error) {
    logger.error('Create faculty error:', error);
    
    if (error.name === 'SequelizeUniqueConstraintError') {
      return res.status(409).json({
        success: false,
        message: 'Faculty code already exists',
        error: { code: 'DUPLICATE_CODE', details: error.message }
      });
    }

    return res.status(500).json({
      success: false,
      message: 'Failed to create faculty',
      error: { code: 'CREATE_ERROR', details: error.message }
    });
  }
};

/**
 * Update faculty
 * PUT /api/admin/faculties/:id
 */
const updateFaculty = async (req, res, next) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    logger.info(`Admin ${req.user.id} updating faculty ${id}`, { updates });

    // ✅ Find faculty by ID
    const faculty = await Faculty.findByPk(id);
    
    if (!faculty) {
      return res.status(404).json({
        success: false,
        message: 'Faculty not found',
        error: { code: 'NOT_FOUND', details: `Faculty with ID ${id} does not exist` }
      });
    }

    // ✅ Check if code is being changed and if new code exists
    if (updates.code && updates.code !== faculty.code) {
      const existingFaculty = await Faculty.findOne({ where: { code: updates.code } });
      if (existingFaculty) {
        return res.status(409).json({
          success: false,
          message: 'Faculty code already exists',
          error: { code: 'DUPLICATE_CODE', details: `Code '${updates.code}' is already in use` }
        });
      }
    }

    // ✅ Update faculty in database
    await faculty.update(updates);

    logger.info(`Admin ${req.user.id} updated faculty ${id} successfully`);

    return res.status(200).json({
      success: true,
      message: 'Faculty updated successfully',
      data: faculty.toJSON()
    });
  } catch (error) {
    logger.error('Update faculty error:', error);
    
    if (error.name === 'SequelizeUniqueConstraintError') {
      return res.status(409).json({
        success: false,
        message: 'Faculty code already exists',
        error: { code: 'DUPLICATE_CODE', details: error.message }
      });
    }

    return res.status(500).json({
      success: false,
      message: 'Failed to update faculty',
      error: { code: 'UPDATE_ERROR', details: error.message }
    });
  }
};

/**
 * Delete faculty
 * DELETE /api/admin/faculties/:id
 */
const deleteFaculty = async (req, res, next) => {
  try {
    const { id } = req.params;

    logger.info(`Admin ${req.user.id} deleting faculty ${id}`);

    // ✅ Find faculty by ID
    const faculty = await Faculty.findByPk(id, {
      include: [{
        model: Program,
        attributes: ['id']
      }]
    });

    if (!faculty) {
      return res.status(404).json({
        success: false,
        message: 'Faculty not found',
        error: { code: 'NOT_FOUND', details: `Faculty with ID ${id} does not exist` }
      });
    }

    // ✅ Check if faculty has programs
    const hasPrograms = faculty.Programs && faculty.Programs.length > 0;

    if (hasPrograms) {
      logger.warn(`Cannot delete faculty ${id}: has ${faculty.Programs.length} associated programs`);
      return res.status(400).json({
        success: false,
        message: `Cannot delete faculty with ${faculty.Programs.length} existing program(s)`,
        error: { 
          code: 'HAS_PROGRAMS',
          details: 'Please reassign or delete associated programs first'
        }
      });
    }

    // ✅ Delete faculty from database
    await faculty.destroy();

    logger.info(`Admin ${req.user.id} deleted faculty ${id} successfully`);

    return res.status(200).json({
      success: true,
      message: 'Faculty deleted successfully',
      data: { deleted_id: parseInt(id) }
    });
  } catch (error) {
    logger.error('Delete faculty error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to delete faculty',
      error: { code: 'DELETE_ERROR', details: error.message }
    });
  }
};

/**
 * Get faculty statistics
 * GET /api/admin/faculties/:id/statistics
 */
const getFacultyStatistics = async (req, res, next) => {
  try {
    const { id } = req.params;

    logger.info(`Admin ${req.user.id} fetching statistics for faculty ${id}`);

    // TODO: Replace with database queries
    const mockStatistics = {
      faculty_id: parseInt(id),
      faculty_name: 'Khoa Công nghệ thông tin',
      overview: {
        total_programs: 3,
        total_students: 850,
        total_instructors: 45,
        total_courses: 120
      },
      students_by_year: [
        { year: 2021, count: 150 },
        { year: 2022, count: 200 },
        { year: 2023, count: 220 },
        { year: 2024, count: 150 },
        { year: 2025, count: 130 }
      ],
      students_by_status: {
        active: 750,
        graduated: 80,
        inactive: 20
      },
      programs_performance: [
        {
          program_id: 1,
          program_name: 'Công nghệ thông tin',
          total_students: 500,
          average_gpa: 3.25,
          graduation_rate: 93.5
        },
        {
          program_id: 2,
          program_name: 'Khoa học máy tính',
          total_students: 250,
          average_gpa: 3.45,
          graduation_rate: 95.2
        },
        {
          program_id: 3,
          program_name: 'An toàn thông tin',
          total_students: 100,
          average_gpa: 3.38,
          graduation_rate: 90.0
        }
      ],
      recent_achievements: [
        {
          title: 'Giải nhất Olympic Tin học sinh viên toàn quốc',
          date: '2025-10-15',
          description: '3 sinh viên đạt giải nhất'
        },
        {
          title: 'Công bố nghiên cứu trên tạp chí quốc tế',
          date: '2025-09-20',
          description: '5 bài báo được xuất bản'
        }
      ]
    };

    logger.info(`Admin ${req.user.id} fetched statistics for faculty ${id}`);

    return res.status(200).json({
      success: true,
      message: 'Faculty statistics retrieved successfully',
      data: mockStatistics
    });
  } catch (error) {
    logger.error('Get faculty statistics error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve faculty statistics',
      error: { code: 'FETCH_ERROR', details: error.message }
    });
  }
};

module.exports = {
  getFaculties,
  getFacultyById,
  createFaculty,
  updateFaculty,
  deleteFaculty,
  getFacultyStatistics
};
