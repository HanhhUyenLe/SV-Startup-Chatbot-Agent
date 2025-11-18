const { Op } = require('sequelize');
const { Major, Faculty, Student } = require('../../models');
const logger = require('../../config/logger');

/**
 * Admin Majors Controller
 * Manages academic majors/programs
 */

const getMajors = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, search = '', faculty_id, status } = req.query;

    logger.info(`Admin ${req.user.id} fetching majors list`);

    const mockMajors = [
      {
        id: 1,
        name: 'Công nghệ thông tin',
        code: 'CNTT',
        description: 'Chuyên ngành đào tạo về phát triển phần mềm, hệ thống thông tin',
        faculty: { id: 1, name: 'Khoa Công nghệ thông tin', code: 'CNTT' },
        total_credits: 120,
        duration_years: 4,
        tuition_per_credit: 500000,
        status: 'active',
        total_students: 500,
        created_at: '2020-01-15T10:00:00Z'
      },
      {
        id: 2,
        name: 'Khoa học máy tính',
        code: 'KHMT',
        description: 'Chuyên ngành về thuật toán, trí tuệ nhân tạo, máy học',
        faculty: { id: 1, name: 'Khoa Công nghệ thông tin', code: 'CNTT' },
        total_credits: 120,
        duration_years: 4,
        tuition_per_credit: 550000,
        status: 'active',
        total_students: 250,
        created_at: '2020-01-20T10:00:00Z'
      },
      {
        id: 3,
        name: 'Quản trị kinh doanh',
        code: 'QTKD',
        description: 'Chuyên ngành về quản lý, điều hành doanh nghiệp',
        faculty: { id: 2, name: 'Khoa Kinh tế', code: 'KTE' },
        total_credits: 120,
        duration_years: 4,
        tuition_per_credit: 450000,
        status: 'active',
        total_students: 600,
        created_at: '2020-02-01T10:00:00Z'
      }
    ];

    let filtered = mockMajors;
    if (search) {
      filtered = filtered.filter(m =>
        m.name.toLowerCase().includes(search.toLowerCase()) ||
        m.code.toLowerCase().includes(search.toLowerCase())
      );
    }
    if (faculty_id) filtered = filtered.filter(m => m.faculty.id === parseInt(faculty_id));
    if (status) filtered = filtered.filter(m => m.status === status);

    const total = filtered.length;
    const offset = (parseInt(page) - 1) * parseInt(limit);
    const paginated = filtered.slice(offset, offset + parseInt(limit));

    return res.status(200).json({
      success: true,
      message: 'Majors retrieved successfully',
      data: {
        majors: paginated,
        pagination: {
          total,
          page: parseInt(page),
          limit: parseInt(limit),
          total_pages: Math.ceil(total / parseInt(limit))
        }
      }
    });
  } catch (error) {
    logger.error('Get majors error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve majors',
      error: { code: 'FETCH_ERROR', details: error.message }
    });
  }
};

const getMajorById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const mockMajor = {
      id: parseInt(id),
      name: 'Công nghệ thông tin',
      code: 'CNTT',
      description: 'Chuyên ngành đào tạo về phát triển phần mềm, hệ thống thông tin, mạng máy tính',
      faculty: {
        id: 1,
        name: 'Khoa Công nghệ thông tin',
        code: 'CNTT',
        dean_name: 'PGS.TS Nguyễn Văn A'
      },
      total_credits: 120,
      duration_years: 4,
      tuition_per_credit: 500000,
      status: 'active',
      curriculum: {
        general_education: 30,
        foundation: 40,
        major_courses: 40,
        electives: 10
      },
      career_opportunities: [
        'Lập trình viên phần mềm',
        'Kỹ sư hệ thống',
        'Chuyên gia an ninh mạng',
        'Quản lý dự án CNTT'
      ],
      statistics: {
        total_students: 500,
        average_gpa: 3.25,
        graduation_rate: 93.5,
        employment_rate: 89.0
      },
      created_at: '2020-01-15T10:00:00Z',
      updated_at: '2025-10-20T15:30:00Z'
    };

    return res.status(200).json({
      success: true,
      message: 'Major details retrieved successfully',
      data: mockMajor
    });
  } catch (error) {
    logger.error('Get major by ID error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve major details',
      error: { code: 'FETCH_ERROR', details: error.message }
    });
  }
};

const createMajor = async (req, res, next) => {
  try {
    const { name, code, description, faculty_id, total_credits, duration_years, tuition_per_credit, status = 'active' } = req.body;

    logger.info(`Admin ${req.user.id} creating new major`, { code, name });

    const mockNewMajor = {
      id: 999,
      name,
      code,
      description,
      faculty_id,
      total_credits,
      duration_years,
      tuition_per_credit,
      status,
      total_students: 0,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    return res.status(201).json({
      success: true,
      message: 'Major created successfully',
      data: mockNewMajor
    });
  } catch (error) {
    logger.error('Create major error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to create major',
      error: { code: 'CREATE_ERROR', details: error.message }
    });
  }
};

const updateMajor = async (req, res, next) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    logger.info(`Admin ${req.user.id} updating major ${id}`, { updates });

    const mockUpdatedMajor = {
      id: parseInt(id),
      ...updates,
      updated_at: new Date().toISOString()
    };

    return res.status(200).json({
      success: true,
      message: 'Major updated successfully',
      data: mockUpdatedMajor
    });
  } catch (error) {
    logger.error('Update major error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to update major',
      error: { code: 'UPDATE_ERROR', details: error.message }
    });
  }
};

const deleteMajor = async (req, res, next) => {
  try {
    const { id } = req.params;

    logger.info(`Admin ${req.user.id} deleting major ${id}`);

    const hasStudents = false;

    if (hasStudents) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete major with enrolled students',
        error: { code: 'HAS_STUDENTS' }
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Major deleted successfully',
      data: { deleted_id: parseInt(id) }
    });
  } catch (error) {
    logger.error('Delete major error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to delete major',
      error: { code: 'DELETE_ERROR', details: error.message }
    });
  }
};

const getMajorStatistics = async (req, res, next) => {
  try {
    const { id } = req.params;

    const mockStats = {
      major_id: parseInt(id),
      major_name: 'Công nghệ thông tin',
      overview: {
        total_students: 500,
        active_students: 450,
        graduated_students: 40,
        average_gpa: 3.25
      },
      students_by_year: [
        { year: 2021, count: 80 },
        { year: 2022, count: 100 },
        { year: 2023, count: 120 },
        { year: 2024, count: 110 },
        { year: 2025, count: 90 }
      ],
      gpa_distribution: {
        excellent: 45,
        good: 180,
        average: 200,
        weak: 75
      },
      employment: {
        employed: 89.0,
        continuing_education: 8.0,
        seeking: 3.0
      }
    };

    return res.status(200).json({
      success: true,
      message: 'Major statistics retrieved successfully',
      data: mockStats
    });
  } catch (error) {
    logger.error('Get major statistics error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve statistics',
      error: { code: 'FETCH_ERROR', details: error.message }
    });
  }
};

module.exports = {
  getMajors,
  getMajorById,
  createMajor,
  updateMajor,
  deleteMajor,
  getMajorStatistics
};
