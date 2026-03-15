/**
 * ========================================
 * SCHOLARSHIP CONTROLLER
 * Student scholarship viewing and application
 * ========================================
 */

const Scholarship = require('../models/scholarship.model');
const ScholarshipApplication = require('../models/scholarship-application.model');
const Student = require('../models/student.model');
const { Op } = require('sequelize');
const logger = require('../config/logger');

/**
 * Auto-adjust date fields for expired scholarships to keep demo data usable.
 * Only adjusts statuses 'open' and 'upcoming' to future windows.
 */
const adjustScholarshipDates = async (scholarship) => {
  const today = new Date();
  const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  let changed = false;

  if (['open', 'upcoming'].includes(scholarship.status)) {
    const startDate = scholarship.start_date ? new Date(scholarship.start_date) : null;
    const endDate = scholarship.end_date ? new Date(scholarship.end_date) : null;

    // Ensure start_date is not in the past for upcoming
    if (scholarship.status === 'upcoming') {
      if (!startDate || startDate < todayStart) {
        const newStart = new Date(todayStart);
        newStart.setDate(newStart.getDate() + 7); // open in 7 days
        scholarship.start_date = newStart;
        changed = true;
      }
    }

    // Ensure end_date is in the future for open/upcoming
    if (!endDate || endDate < todayStart) {
      const newEnd = new Date(todayStart);
      newEnd.setDate(newEnd.getDate() + 90); // 90 days window
      scholarship.end_date = newEnd;
      changed = true;
    }

    // Ensure announcement_date is after end_date
    const annDate = scholarship.announcement_date ? new Date(scholarship.announcement_date) : null;
    const recomputedAnn = new Date(scholarship.end_date || todayStart);
    recomputedAnn.setDate(recomputedAnn.getDate() + 30);
    if (!annDate || annDate < scholarship.end_date) {
      scholarship.announcement_date = recomputedAnn;
      changed = true;
    }

    if (changed) {
      try {
        await scholarship.save();
      } catch (e) {
        logger.warn('Adjust scholarship dates failed:', e?.message);
      }
    }
  }

  return scholarship;
};

/**
 * @route   GET /api/students/scholarships
 * @desc    Get all available scholarships
 * @query   type, status, min_amount, max_amount
 * @access  Private (Student)
 */
exports.getAvailableScholarships = async (req, res) => {
  try {
    const { type, status, min_amount, max_amount } = req.query;
    
    const where = {};
    
    if (type) where.type = type;
    if (status) {
      where.status = status;
    } else {
      // Default: only show open scholarships
      where.status = { [Op.in]: ['upcoming', 'open'] };
    }
    
    if (min_amount) {
      where.amount = { [Op.gte]: parseFloat(min_amount) };
    }
    if (max_amount) {
      if (where.amount) {
        where.amount[Op.lte] = parseFloat(max_amount);
      } else {
        where.amount = { [Op.lte]: parseFloat(max_amount) };
      }
    }

    const scholarshipsRaw = await Scholarship.findAll({
      where,
      order: [
        ['end_date', 'ASC'],
        ['amount', 'DESC']
      ]
    });

    // Adjust expired demo data for open/upcoming
    const scholarships = [];
    for (const s of scholarshipsRaw) {
      scholarships.push(await adjustScholarshipDates(s));
    }

    // Calculate days remaining + can_apply
    const today = new Date();
    const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const enrichedScholarships = scholarships.map(s => {
      const scholarship = s.toJSON();
      const endDate = new Date(scholarship.end_date);
      const daysRemaining = Math.ceil((endDate - todayStart) / (1000 * 60 * 60 * 24));
      const isFull = scholarship.max_recipients && scholarship.current_recipients >= scholarship.max_recipients;
      const canApply = scholarship.status === 'open' && daysRemaining >= 0 && !isFull;
      
      return {
        ...scholarship,
        days_remaining: daysRemaining,
        is_urgent: daysRemaining <= 7 && daysRemaining > 0,
        is_full: isFull,
        can_apply: canApply
      };
    });

    res.json({
      success: true,
      message: 'Scholarships retrieved successfully',
      data: {
        scholarships: enrichedScholarships,
        total: enrichedScholarships.length
      }
    });

  } catch (error) {
    logger.error('Get scholarships error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve scholarships',
      error: {
        code: 'SCHOLARSHIP_FETCH_ERROR',
        details: [error.message]
      }
    });
  }
};

/**
 * @route   GET /api/students/scholarships/:id
 * @desc    Get scholarship details
 * @access  Private (Student)
 */
exports.getScholarshipById = async (req, res) => {
  try {
    const { id } = req.params;
    
    let scholarship = await Scholarship.findByPk(id);
    
    if (!scholarship) {
      return res.status(404).json({
        success: false,
        error: { code: 'SCHOLARSHIP_NOT_FOUND', message: 'Scholarship not found' }
      });
    }

    // Adjust expired demo data for open/upcoming
    scholarship = await adjustScholarshipDates(scholarship);

    const scholarshipData = scholarship.toJSON();
    const today = new Date();
    const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const endDate = new Date(scholarship.end_date);
    const daysRemaining = Math.ceil((endDate - todayStart) / (1000 * 60 * 60 * 24));
    const isFull = scholarship.max_recipients && scholarship.current_recipients >= scholarship.max_recipients;
    const canApply = scholarship.status === 'open' && daysRemaining >= 0 && !isFull;
    
    res.json({
      success: true,
      message: 'Scholarship details retrieved',
      data: {
        ...scholarshipData,
        days_remaining: daysRemaining,
        is_urgent: daysRemaining <= 7 && daysRemaining > 0,
        is_full: isFull,
        can_apply: canApply
      }
    });

  } catch (error) {
    logger.error('Get scholarship error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve scholarship',
      error: {
        code: 'SCHOLARSHIP_FETCH_ERROR',
        details: [error.message]
      }
    });
  }
};

/**
 * @route   POST /api/students/scholarships/:id/apply
 * @desc    Apply for scholarship
 * @access  Private (Student)
 */
exports.applyForScholarship = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id: scholarshipId } = req.params;
    const { motivation_letter, family_income, achievements, documents } = req.body;

    // Get student record
    const student = await Student.findOne({ where: { user_id: userId } });
    if (!student) {
      return res.status(404).json({
        success: false,
        error: { code: 'STUDENT_NOT_FOUND', message: 'Student record not found' }
      });
    }

    // Verify scholarship exists and is open
    const scholarship = await Scholarship.findByPk(scholarshipId);
    if (!scholarship) {
      return res.status(404).json({
        success: false,
        error: { code: 'SCHOLARSHIP_NOT_FOUND', message: 'Scholarship not found' }
      });
    }

    // Check status + deadline
    const today = new Date();
    if (scholarship.status !== 'open') {
      return res.status(400).json({
        success: false,
        error: { code: 'SCHOLARSHIP_CLOSED', message: 'Scholarship is not open for applications' }
      });
    }
    if (new Date(scholarship.end_date) < today) {
      return res.status(400).json({
        success: false,
        error: { code: 'DEADLINE_PASSED', message: 'Application deadline has passed' }
      });
    }

    // Check if already applied
    const existingApplication = await ScholarshipApplication.findOne({
      where: {
        student_id: student.id,
        scholarship_id: scholarshipId
      }
    });

    if (existingApplication) {
      // Cho phép nộp lại nếu đã bị từ chối/đã rút/yêu cầu bổ sung
      const canResubmit = ['rejected', 'withdrawn', 'needs_more_info'].includes(existingApplication.status);
      if (!canResubmit) {
        return res.status(400).json({
          success: false,
          error: { 
            code: 'ALREADY_APPLIED', 
            message: 'You have already applied for this scholarship',
            application_status: existingApplication.status
          }
        });
      }

      // Cập nhật đơn hiện có và chuyển về pending
      existingApplication.motivation_letter = motivation_letter;
      existingApplication.family_income = family_income || null;
      existingApplication.achievements = achievements ? JSON.stringify(achievements) : null;
      existingApplication.documents = documents ? (Array.isArray(documents) ? JSON.stringify(documents) : documents) : null;
      existingApplication.status = 'pending';
      existingApplication.review_notes = null;
      existingApplication.review_date = null;
      existingApplication.awarded_amount = null;
      await existingApplication.save();

      return res.status(200).json({
        success: true,
        message: 'Đã cập nhật và gửi lại đơn học bổng',
        data: {
          application_id: existingApplication.id,
          status: existingApplication.status
        }
      });
    }

    // Check if full
    if (scholarship.max_recipients && scholarship.current_recipients >= scholarship.max_recipients) {
      return res.status(400).json({
        success: false,
        error: { code: 'SCHOLARSHIP_FULL', message: 'Scholarship has reached maximum recipients' }
      });
    }

    // Eligibility checks
    // GPA
    if (scholarship.min_gpa && student.gpa !== null && student.gpa !== undefined) {
      if (Number(student.gpa) < Number(scholarship.min_gpa)) {
        return res.status(400).json({
          success: false,
          error: { code: 'GPA_NOT_ENOUGH', message: `Yêu cầu GPA tối thiểu ${scholarship.min_gpa}` }
        });
      }
    }

    // Academic year / khóa: nếu scholarship.academic_year tồn tại, yêu cầu khóa nhập học không lớn hơn năm đó
    if (scholarship.academic_year && student.enrollment_year && Number(student.enrollment_year) > Number(scholarship.academic_year)) {
      return res.status(400).json({
        success: false,
        error: { code: 'YEAR_NOT_ELIGIBLE', message: 'Khóa/năm học không phù hợp học bổng' }
      });
    }

    // Discipline: chặn nếu đang bị đình chỉ
    if (student.status === 'suspended') {
      return res.status(400).json({
        success: false,
        error: { code: 'DISCIPLINE_BLOCK', message: 'Sinh viên đang bị đình chỉ, không thể nộp học bổng' }
      });
    }

    // Major: nếu học bổng có quy định trong eligibility (JSON) => kiểm tra
    if (scholarship.eligibility) {
      try {
        const eligibility = JSON.parse(scholarship.eligibility);
        if (eligibility?.allowed_majors?.length) {
          const allowed = eligibility.allowed_majors.map((m) => String(m));
          if (!allowed.includes(String(student.major_id))) {
            return res.status(400).json({
              success: false,
              error: { code: 'MAJOR_NOT_ELIGIBLE', message: 'Ngành học không nằm trong phạm vi học bổng' }
            });
          }
        }
      } catch (e) {
        // ignore parse errors, keep backward compatibility
      }
    }

    // Required documents
    if (scholarship.required_documents) {
      try {
        const required = JSON.parse(scholarship.required_documents) || [];
        const provided = Array.isArray(documents) ? documents : (documents ? JSON.parse(documents) : []);
        const missing = required.filter((r) => !provided?.some((p) => p && p.name === r));
        if (missing.length) {
          return res.status(400).json({
            success: false,
            error: { code: 'MISSING_DOCUMENTS', message: 'Thiếu hồ sơ bắt buộc', details: missing }
          });
        }
      } catch (e) {
        // nếu parse lỗi, bỏ qua để không chặn legacy
      }
    }

    // Create application
    const application = await ScholarshipApplication.create({
      student_id: student.id,
      scholarship_id: scholarshipId,
      motivation_letter,
      family_income: family_income || null,
      achievements: achievements ? JSON.stringify(achievements) : null,
      documents: documents ? JSON.stringify(documents) : null,
      status: 'pending'
    });

    res.status(201).json({
      success: true,
      message: 'Scholarship application submitted successfully',
      data: {
        application_id: application.id,
        scholarship_name: scholarship.name,
        application_date: application.application_date,
        status: application.status
      }
    });

  } catch (error) {
    logger.error('Apply scholarship error:', error);
    
    if (error.name === 'SequelizeUniqueConstraintError') {
      return res.status(400).json({
        success: false,
        error: { code: 'ALREADY_APPLIED', message: 'You have already applied for this scholarship' }
      });
    }

    res.status(500).json({
      success: false,
      message: 'Failed to submit application',
      error: {
        code: 'APPLICATION_ERROR',
        details: [error.message]
      }
    });
  }
};

/**
 * @route   GET /api/students/scholarships/my-applications
 * @desc    Get student's scholarship applications
 * @access  Private (Student)
 */
exports.getMyApplications = async (req, res) => {
  try {
    const userId = req.user.id;

    const student = await Student.findOne({ where: { user_id: userId } });
    if (!student) {
      return res.status(404).json({
        success: false,
        error: { code: 'STUDENT_NOT_FOUND', message: 'Student record not found' }
      });
    }

    const applications = await ScholarshipApplication.findAll({
      where: { student_id: student.id },
      include: [
        {
          model: Scholarship,
          as: 'scholarship',
          attributes: ['id', 'name', 'type', 'amount', 'provider', 'status']
        }
      ],
      order: [['application_date', 'DESC']]
    });

    const grouped = {
      pending: [],
      reviewing: [],
      approved: [],
      rejected: [],
      withdrawn: [],
      needs_more_info: []
    };

    applications.forEach(app => {
      if (!grouped[app.status]) {
        grouped[app.status] = [];
      }
      grouped[app.status].push(app);
    });

    res.json({
      success: true,
      message: 'Applications retrieved successfully',
      data: {
        applications: applications,
        grouped: grouped,
        total: applications.length,
        pending_count: grouped.pending.length,
        approved_count: grouped.approved.length
      }
    });

  } catch (error) {
    logger.error('Get applications error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve applications',
      error: {
        code: 'APPLICATIONS_FETCH_ERROR',
        details: [error.message]
      }
    });
  }
};

/**
 * @route   DELETE /api/students/scholarships/applications/:id
 * @desc    Withdraw scholarship application
 * @access  Private (Student)
 */
exports.withdrawApplication = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id: applicationId } = req.params;

    const student = await Student.findOne({ where: { user_id: userId } });
    if (!student) {
      return res.status(404).json({
        success: false,
        error: { code: 'STUDENT_NOT_FOUND', message: 'Student record not found' }
      });
    }

    const application = await ScholarshipApplication.findOne({
      where: {
        id: applicationId,
        student_id: student.id
      }
    });

    if (!application) {
      return res.status(404).json({
        success: false,
        error: { code: 'APPLICATION_NOT_FOUND', message: 'Application not found' }
      });
    }

    if (application.status === 'approved') {
      return res.status(400).json({
        success: false,
        error: { code: 'CANNOT_WITHDRAW', message: 'Cannot withdraw approved application' }
      });
    }

    if (application.status === 'withdrawn') {
      return res.status(400).json({
        success: false,
        error: { code: 'ALREADY_WITHDRAWN', message: 'Application already withdrawn' }
      });
    }

    application.status = 'withdrawn';
    await application.save();

    res.json({
      success: true,
      message: 'Application withdrawn successfully',
      data: {
        application_id: application.id,
        status: application.status
      }
    });

  } catch (error) {
    logger.error('Withdraw application error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to withdraw application',
      error: {
        code: 'WITHDRAW_ERROR',
        details: [error.message]
      }
    });
  }
};

/**
 * @route   GET /api/students/scholarships/statistics
 * @desc    Get scholarship statistics
 * @access  Private (Student)
 */
exports.getScholarshipStatistics = async (req, res) => {
  try {
    const userId = req.user.id;

    const student = await Student.findOne({ where: { user_id: userId } });
    if (!student) {
      return res.status(404).json({
        success: false,
        error: { code: 'STUDENT_NOT_FOUND', message: 'Student record not found' }
      });
    }

    // Total scholarships available
    const totalAvailable = await Scholarship.count({
      where: { status: { [Op.in]: ['upcoming', 'open'] } }
    });

    // My applications
    const myApplications = await ScholarshipApplication.findAll({
      where: { student_id: student.id },
      include: [
        {
          model: Scholarship,
          as: 'scholarship',
          attributes: ['amount']
        }
      ]
    });

    const stats = {
      total_available: totalAvailable,
      total_applied: myApplications.length,
      pending: myApplications.filter(a => a.status === 'pending').length,
      approved: myApplications.filter(a => a.status === 'approved').length,
      rejected: myApplications.filter(a => a.status === 'rejected').length,
      total_awarded: myApplications
        .filter(a => a.status === 'approved')
        .reduce((sum, a) => sum + parseFloat(a.awarded_amount || a.scholarship.amount || 0), 0)
    };

    res.json({
      success: true,
      message: 'Statistics retrieved successfully',
      data: stats
    });

  } catch (error) {
    logger.error('Get scholarship statistics error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve statistics',
      error: {
        code: 'STATS_ERROR',
        details: [error.message]
      }
    });
  }
};
