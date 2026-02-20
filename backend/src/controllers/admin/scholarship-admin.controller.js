/**
 * Admin Scholarship Controller
 * Quản lý đơn học bổng: liệt kê, duyệt/từ chối
 */
const { Op } = require('sequelize');
const ScholarshipApplication = require('../../models/scholarship-application.model');
const Scholarship = require('../../models/scholarship.model');
const Student = require('../../models/student.model');
const User = require('../../models/user.model');
const logger = require('../../config/logger');

/**
 * GET /api/admin/scholarships
 * Danh sách học bổng (admin)
 */
exports.listScholarships = async (req, res) => {
  try {
    const { status, type, year, search } = req.query;

    const where = {};
    if (status) where.status = status;
    if (type) where.type = type;
    if (year) where.academic_year = year;
    if (search) {
      where[Op.or] = [
        { name: { [Op.like]: `%${search}%` } },
        { provider: { [Op.like]: `%${search}%` } }
      ];
    }

    const scholarships = await Scholarship.findAll({
      where,
      order: [
        ['status', 'DESC'],
        ['end_date', 'ASC']
      ]
    });

    res.json({
      success: true,
      message: 'Danh sách học bổng',
      data: scholarships
    });
  } catch (error) {
    logger.error('Admin list scholarships error:', error);
    res.status(500).json({
      success: false,
      message: 'Không thể tải danh sách học bổng',
      error: { code: 'ADMIN_SCHOLARSHIP_LIST_ERROR', details: [error.message] }
    });
  }
};

/**
 * GET /api/admin/scholarships/:id
 * Chi tiết học bổng + số đơn
 */
exports.getScholarshipDetail = async (req, res) => {
  try {
    const { id } = req.params;

    const scholarship = await Scholarship.findByPk(id, {
      include: [
        {
          model: ScholarshipApplication,
          as: 'applications',
          attributes: ['id', 'status', 'student_id', 'application_date']
        }
      ]
    });

    if (!scholarship) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy học bổng',
        error: { code: 'SCHOLARSHIP_NOT_FOUND' }
      });
    }

    res.json({
      success: true,
      message: 'Chi tiết học bổng',
      data: scholarship
    });
  } catch (error) {
    logger.error('Admin get scholarship detail error:', error);
    res.status(500).json({
      success: false,
      message: 'Không thể tải chi tiết học bổng',
      error: { code: 'ADMIN_SCHOLARSHIP_DETAIL_ERROR', details: [error.message] }
    });
  }
};

/**
 * POST /api/admin/scholarships
 * Tạo học bổng
 */
exports.createScholarship = async (req, res) => {
  try {
    const {
      name,
      description,
      amount,
      type,
      provider,
      eligibility,
      min_gpa,
      max_recipients,
      semester,
      academic_year,
      start_date,
      end_date,
      announcement_date,
      status = 'upcoming',
      required_documents,
      contact_email,
      contact_phone
    } = req.body;

    if (!name || !amount || !type || !academic_year || !start_date || !end_date) {
      return res.status(400).json({
        success: false,
        message: 'Thiếu thông tin bắt buộc',
        error: { code: 'INVALID_INPUT' }
      });
    }

    const scholarship = await Scholarship.create({
      name,
      description: description || null,
      amount,
      type,
      provider: provider || null,
      eligibility: eligibility || null,
      min_gpa: min_gpa || null,
      max_recipients: max_recipients || null,
      academic_year,
      semester: semester || null,
      start_date,
      end_date,
      announcement_date: announcement_date || null,
      status,
      required_documents: required_documents || null,
      contact_email: contact_email || null,
      contact_phone: contact_phone || null
    });

    res.status(201).json({
      success: true,
      message: 'Tạo học bổng thành công',
      data: scholarship
    });
  } catch (error) {
    logger.error('Admin create scholarship error:', error);
    res.status(500).json({
      success: false,
      message: 'Không thể tạo học bổng',
      error: { code: 'ADMIN_SCHOLARSHIP_CREATE_ERROR', details: [error.message] }
    });
  }
};

/**
 * PUT /api/admin/scholarships/:id
 * Cập nhật học bổng
 */
exports.updateScholarship = async (req, res) => {
  try {
    const { id } = req.params;
    const body = req.body;

    const scholarship = await Scholarship.findByPk(id);
    if (!scholarship) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy học bổng',
        error: { code: 'SCHOLARSHIP_NOT_FOUND' }
      });
    }

    const fields = [
      'name',
      'description',
      'amount',
      'type',
      'provider',
      'eligibility',
      'min_gpa',
      'max_recipients',
      'current_recipients',
      'semester',
      'academic_year',
      'start_date',
      'end_date',
      'announcement_date',
      'status',
      'required_documents',
      'contact_email',
      'contact_phone'
    ];

    fields.forEach((field) => {
      if (body[field] !== undefined) {
        scholarship[field] = body[field];
      }
    });

    await scholarship.save();

    res.json({
      success: true,
      message: 'Cập nhật học bổng thành công',
      data: scholarship
    });
  } catch (error) {
    logger.error('Admin update scholarship error:', error);
    res.status(500).json({
      success: false,
      message: 'Không thể cập nhật học bổng',
      error: { code: 'ADMIN_SCHOLARSHIP_UPDATE_ERROR', details: [error.message] }
    });
  }
};

/**
 * DELETE /api/admin/scholarships/:id
 * Xóa học bổng (chặn nếu đã có đơn)
 */
exports.deleteScholarship = async (req, res) => {
  try {
    const { id } = req.params;

    const scholarship = await Scholarship.findByPk(id);
    if (!scholarship) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy học bổng',
        error: { code: 'SCHOLARSHIP_NOT_FOUND' }
      });
    }

    const applicationCount = await ScholarshipApplication.count({ where: { scholarship_id: id } });
    if (applicationCount > 0) {
      return res.status(409).json({
        success: false,
        message: 'Học bổng đã có đơn, không thể xóa',
        error: { code: 'SCHOLARSHIP_HAS_APPLICATIONS', details: [`${applicationCount} applications found`] }
      });
    }

    await scholarship.destroy();

    res.json({
      success: true,
      message: 'Đã xóa học bổng'
    });
  } catch (error) {
    logger.error('Admin delete scholarship error:', error);
    res.status(500).json({
      success: false,
      message: 'Không thể xóa học bổng',
      error: { code: 'ADMIN_SCHOLARSHIP_DELETE_ERROR', details: [error.message] }
    });
  }
};

/**
 * GET /api/admin/scholarships/applications
 * query: status (pending/reviewing/approved/rejected/withdrawn), search (student code/email/name)
 */
exports.listApplications = async (req, res) => {
  try {
    const { status, search } = req.query;

    const where = {};
    if (status) {
      where.status = status;
    }

    const studentWhere = {};
    if (search) {
      studentWhere[Op.or] = [
        { student_code: { [Op.like]: `%${search}%` } },
        { '$user.email$': { [Op.like]: `%${search}%` } },
        { '$user.full_name$': { [Op.like]: `%${search}%` } }
      ];
    }

    const applications = await ScholarshipApplication.findAll({
      where,
      include: [
        {
          model: Scholarship,
          as: 'scholarship',
          attributes: ['id', 'name', 'amount', 'type', 'status', 'end_date']
        },
        {
          model: Student,
          as: 'student',
          attributes: ['id', 'student_code', 'major_id'],
          where: studentWhere,
          include: [
            {
              model: User,
              as: 'user',
              attributes: ['full_name', 'email']
            }
          ]
        }
      ],
      order: [['application_date', 'DESC']]
    });

    res.json({
      success: true,
      message: 'Danh sách đơn học bổng',
      data: applications
    });
  } catch (error) {
    logger.error('Admin list scholarship applications error:', error);
    res.status(500).json({
      success: false,
      message: 'Không thể tải danh sách đơn',
      error: { code: 'ADMIN_SCHOLARSHIP_LIST_ERROR', details: [error.message] }
    });
  }
};

/**
 * PATCH /api/admin/scholarships/applications/:id
 * body: status, review_notes, awarded_amount
 */
exports.updateApplication = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, review_notes, awarded_amount } = req.body;

    const application = await ScholarshipApplication.findByPk(id);
    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy đơn',
        error: { code: 'APPLICATION_NOT_FOUND' }
      });
    }

    if (status) application.status = status;
    if (review_notes !== undefined) application.review_notes = review_notes;
    if (awarded_amount !== undefined) application.awarded_amount = awarded_amount;
    application.review_date = new Date();
    application.reviewer_id = req.user.id;

    await application.save();

    res.json({
      success: true,
      message: 'Cập nhật đơn học bổng thành công',
      data: application
    });
  } catch (error) {
    logger.error('Admin update scholarship application error:', error);
    res.status(500).json({
      success: false,
      message: 'Cập nhật đơn học bổng thất bại',
      error: { code: 'ADMIN_SCHOLARSHIP_UPDATE_ERROR', details: [error.message] }
    });
  }
};












