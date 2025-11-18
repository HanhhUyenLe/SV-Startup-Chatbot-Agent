const { Op } = require('sequelize');
const logger = require('../config/logger');
const { ProgramDetail, Major, Faculty } = require('../models');

// =============== EXISTING FUNCTIONS (stub implementations) ===============

/**
 * @route GET /api/public/programs
 * @desc Get list of all majors
 * @access Public
 */
exports.getPrograms = async (req, res) => {
  try {
    const { faculty_id, search, page = 1, limit = 20 } = req.query;

    const whereClause = { status: 'active' };
    
    if (search) {
      whereClause[Op.or] = [
        { name: { [Op.like]: `%${search}%` } },
        { code: { [Op.like]: `%${search}%` } }
      ];
    }

    if (faculty_id) {
      whereClause.faculty_id = faculty_id;
    }

    const offset = (page - 1) * limit;

    const { count, rows } = await Major.findAndCountAll({
      where: whereClause,
      include: [
        {
          model: Faculty,
          as: 'faculty',
          attributes: ['id', 'name', 'code']
        }
      ],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['name', 'ASC']]
    });

    return res.status(200).json({
      success: true,
      message: 'Lấy danh sách ngành học thành công',
      data: {
        programs: rows,
        pagination: {
          total: count,
          page: parseInt(page),
          limit: parseInt(limit),
          total_pages: Math.ceil(count / limit)
        }
      }
    });

  } catch (error) {
    logger.error('Get programs error:', error);
    return res.status(500).json({
      success: false,
      message: 'Lỗi khi lấy danh sách ngành học',
      data: null
    });
  }
};

/**
 * @route GET /api/public/programs/:id
 * @desc Get major by ID (basic info from majors table)
 * @access Public
 */
exports.getProgramById = async (req, res) => {
  try {
    const { id } = req.params;

    const program = await Major.findOne({
      where: { id, status: 'active' },
      include: [
        {
          model: Faculty,
          as: 'faculty',
          attributes: ['id', 'name', 'code', 'description']
        }
      ]
    });

    if (!program) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy ngành học',
        data: null
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Lấy thông tin ngành học thành công',
      data: program
    });

  } catch (error) {
    logger.error('Get program by ID error:', error);
    return res.status(500).json({
      success: false,
      message: 'Lỗi khi lấy thông tin ngành học',
      data: null
    });
  }
};

/**
 * @route GET /api/public/news
 * @desc Get list of news
 * @access Public
 */
exports.getNews = async (req, res) => {
  try {
    // Stub: Return empty array for now
    return res.status(200).json({
      success: true,
      message: 'Lấy danh sách tin tức thành công',
      data: {
        news: [],
        pagination: {
          total: 0,
          page: 1,
          limit: 20,
          total_pages: 0
        }
      }
    });
  } catch (error) {
    logger.error('Get news error:', error);
    return res.status(500).json({
      success: false,
      message: 'Lỗi khi lấy danh sách tin tức',
      data: null
    });
  }
};

/**
 * @route GET /api/public/news/:slug
 * @desc Get news by slug
 * @access Public
 */
exports.getNewsBySlug = async (req, res) => {
  try {
    // Stub: Return 404 for now
    return res.status(404).json({
      success: false,
      message: 'Không tìm thấy tin tức',
      data: null
    });
  } catch (error) {
    logger.error('Get news by slug error:', error);
    return res.status(500).json({
      success: false,
      message: 'Lỗi khi lấy thông tin tin tức',
      data: null
    });
  }
};

/**
 * @route GET /api/public/faculties
 * @desc Get list of faculties
 * @access Public
 */
exports.getFaculties = async (req, res) => {
  try {
    const faculties = await Faculty.findAll({
      where: { status: 'active' },
      order: [['name', 'ASC']]
    });

    return res.status(200).json({
      success: true,
      message: 'Lấy danh sách khoa thành công',
      data: faculties
    });

  } catch (error) {
    logger.error('Get faculties error:', error);
    return res.status(500).json({
      success: false,
      message: 'Lỗi khi lấy danh sách khoa',
      data: null
    });
  }
};

/**
 * @route GET /api/public/contact-info
 * @desc Get contact information
 * @access Public
 */
exports.getContactInfo = async (req, res) => {
  try {
    // Stub: Return hardcoded contact info
    return res.status(200).json({
      success: true,
      message: 'Lấy thông tin liên hệ thành công',
      data: {
        address: '300A Nguyễn Tất Thành, Phường 13, Quận 4, TP.HCM',
        phone: '028 3940 0469',
        email: 'info@ntt.edu.vn',
        working_hours: 'Thứ 2 - Thứ 6: 7:30 - 17:00'
      }
    });
  } catch (error) {
    logger.error('Get contact info error:', error);
    return res.status(500).json({
      success: false,
      message: 'Lỗi khi lấy thông tin liên hệ',
      data: null
    });
  }
};

/**
 * @route POST /api/public/contact
 * @desc Submit contact form
 * @access Public
 */
exports.submitContact = async (req, res) => {
  try {
    const { name, email, phone, subject, message } = req.body;

    // Stub: Just return success for now
    logger.info('Contact form submitted:', { name, email, subject });

    return res.status(200).json({
      success: true,
      message: 'Gửi liên hệ thành công. Chúng tôi sẽ phản hồi sớm nhất có thể.'
    });

  } catch (error) {
    logger.error('Submit contact error:', error);
    return res.status(500).json({
      success: false,
      message: 'Lỗi khi gửi liên hệ',
      data: null
    });
  }
};

/**
 * @route GET /api/public/faqs
 * @desc Get list of FAQs
 * @access Public
 */
exports.getFAQs = async (req, res) => {
  try {
    // Stub: Return empty array for now
    return res.status(200).json({
      success: true,
      message: 'Lấy danh sách câu hỏi thường gặp thành công',
      data: []
    });
  } catch (error) {
    logger.error('Get FAQs error:', error);
    return res.status(500).json({
      success: false,
      message: 'Lỗi khi lấy danh sách câu hỏi thường gặp',
      data: null
    });
  }
};

/**
 * @route GET /api/public/admission-info
 * @desc Get admission information
 * @access Public
 */
exports.getAdmissionInfo = async (req, res) => {
  try {
    // Stub: Return hardcoded admission info
    return res.status(200).json({
      success: true,
      message: 'Lấy thông tin tuyển sinh thành công',
      data: {
        year: 2025,
        start_date: '2025-06-01',
        end_date: '2025-08-31',
        methods: [
          { name: 'Xét tuyển học bạ', quota: 60 },
          { name: 'Xét tuyển thi THPT', quota: 30 },
          { name: 'Xét tuyển tài năng', quota: 10 }
        ]
      }
    });
  } catch (error) {
    logger.error('Get admission info error:', error);
    return res.status(500).json({
      success: false,
      message: 'Lỗi khi lấy thông tin tuyển sinh',
      data: null
    });
  }
};

// =============== NEW PROGRAM DETAIL FUNCTIONS ===============

/**
 * @route GET /api/public/program-detail/:id
 * @desc Lấy thông tin chi tiết ngành học theo ID (từ bảng program_details)
 * @access Public
 */
exports.getProgramDetail = async (req, res) => {
  try {
    const { id } = req.params;

    // Tìm program detail
    const programDetail = await ProgramDetail.findOne({
      where: { major_id: id, status: 'active' },
      include: [
        {
          model: Major,
          as: 'major',
          attributes: ['id', 'code', 'name', 'duration', 'degree_type', 'status'],
          include: [
            {
              model: Faculty,
              as: 'faculty',
              attributes: ['id', 'name', 'code', 'description']
            }
          ]
        }
      ]
    });

    if (!programDetail) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy thông tin chi tiết ngành học',
        data: null
      });
    }

    // Tăng views_count
    await programDetail.increment('views_count');

    // Parse JSON fields
    const data = {
      id: programDetail.id,
      major_id: programDetail.major_id,
      major_code: programDetail.major_code,
      major_name: programDetail.major_name,
      
      // Thông tin cơ bản
      faculty_name: programDetail.faculty_name,
      faculty_phone: programDetail.faculty_phone,
      faculty_website: programDetail.faculty_website,
      degree_type: programDetail.degree_type,
      duration: programDetail.duration,
      campus_location: programDetail.campus_location,
      tuition_fee: programDetail.tuition_fee,
      
      // Nội dung chi tiết
      introduction: programDetail.introduction,
      program_description: programDetail.program_description,
      specializations: programDetail.specializations 
        ? JSON.parse(programDetail.specializations) 
        : [],
      career_opportunities: programDetail.career_opportunities,
      learning_environment: programDetail.learning_environment,
      
      // Xét tuyển
      admission_methods: programDetail.admission_methods,
      admission_criteria: programDetail.admission_criteria,
      
      // Media
      images: programDetail.images 
        ? JSON.parse(programDetail.images) 
        : [],
      videos: programDetail.videos 
        ? JSON.parse(programDetail.videos) 
        : [],
      
      // Metadata
      views_count: programDetail.views_count + 1,
      created_at: programDetail.created_at,
      updated_at: programDetail.updated_at,
      
      // Relations
      major: programDetail.major
    };

    return res.status(200).json({
      success: true,
      message: 'Lấy thông tin chi tiết ngành học thành công',
      data
    });

  } catch (error) {
    logger.error('Get program detail error:', error);
    return res.status(500).json({
      success: false,
      message: 'Lỗi khi lấy thông tin chi tiết ngành học',
      data: null,
      error: {
        code: 'INTERNAL_ERROR',
        details: [error.message]
      }
    });
  }
};

/**
 * @route GET /api/public/program-details-list
 * @desc Lấy danh sách tất cả ngành học có program detail
 * @access Public
 */
exports.getProgramsList = async (req, res) => {
  try {
    const { faculty_id, search, page = 1, limit = 20 } = req.query;

    const whereClause = { status: 'active' };
    
    if (search) {
      whereClause[Op.or] = [
        { major_name: { [Op.like]: `%${search}%` } },
        { major_code: { [Op.like]: `%${search}%` } }
      ];
    }

    const offset = (page - 1) * limit;

    const { count, rows } = await ProgramDetail.findAndCountAll({
      where: whereClause,
      include: [
        {
          model: Major,
          as: 'major',
          where: faculty_id ? { faculty_id } : {},
          attributes: ['id', 'code', 'name', 'duration', 'degree_type'],
          include: [
            {
              model: Faculty,
              as: 'faculty',
              attributes: ['id', 'name', 'code']
            }
          ]
        }
      ],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['views_count', 'DESC'], ['created_at', 'DESC']]
    });

    const programs = rows.map(program => ({
      id: program.major_id,
      major_code: program.major_code,
      major_name: program.major_name,
      faculty_name: program.faculty_name,
      degree_type: program.degree_type,
      duration: program.duration,
      tuition_fee: program.tuition_fee,
      views_count: program.views_count,
      has_detail: true,
      major: program.major
    }));

    return res.status(200).json({
      success: true,
      message: 'Lấy danh sách ngành học thành công',
      data: {
        programs,
        pagination: {
          total: count,
          page: parseInt(page),
          limit: parseInt(limit),
          total_pages: Math.ceil(count / limit)
        }
      }
    });

  } catch (error) {
    logger.error('Get programs list error:', error);
    return res.status(500).json({
      success: false,
      message: 'Lỗi khi lấy danh sách ngành học',
      data: null
    });
  }
};

module.exports = exports;