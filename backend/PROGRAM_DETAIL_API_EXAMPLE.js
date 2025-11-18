// API endpoint để lấy chi tiết ngành học (program-detail)
// File: backend/src/controllers/public.controller.js

const { ProgramDetail, Major, Faculty } = require('../models');

/**
 * @route GET /api/public/programs/:id
 * @desc Lấy thông tin chi tiết ngành học theo ID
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
    console.error('Get program detail error:', error);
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
 * @route GET /api/public/programs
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
    console.error('Get programs list error:', error);
    return res.status(500).json({
      success: false,
      message: 'Lỗi khi lấy danh sách ngành học',
      data: null
    });
  }
};

module.exports = exports;
