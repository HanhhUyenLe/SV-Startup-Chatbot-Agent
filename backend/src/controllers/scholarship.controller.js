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

    const scholarships = await Scholarship.findAll({
      where,
      order: [
        ['end_date', 'ASC'],
        ['amount', 'DESC']
      ]
    });

    // Calculate days remaining
    const today = new Date();
    const enrichedScholarships = scholarships.map(s => {
      const scholarship = s.toJSON();
      const endDate = new Date(scholarship.end_date);
      const daysRemaining = Math.ceil((endDate - today) / (1000 * 60 * 60 * 24));
      
      return {
        ...scholarship,
        days_remaining: daysRemaining,
        is_urgent: daysRemaining <= 7 && daysRemaining > 0,
        is_full: scholarship.max_recipients && scholarship.current_recipients >= scholarship.max_recipients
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
    
    const scholarship = await Scholarship.findByPk(id);
    
    if (!scholarship) {
      return res.status(404).json({
        success: false,
        error: { code: 'SCHOLARSHIP_NOT_FOUND', message: 'Scholarship not found' }
      });
    }

    const scholarshipData = scholarship.toJSON();
    const today = new Date();
    const endDate = new Date(scholarship.end_date);
    const daysRemaining = Math.ceil((endDate - today) / (1000 * 60 * 60 * 24));
    
    res.json({
      success: true,
      message: 'Scholarship details retrieved',
      data: {
        ...scholarshipData,
        days_remaining: daysRemaining,
        is_urgent: daysRemaining <= 7 && daysRemaining > 0,
        is_full: scholarship.max_recipients && scholarship.current_recipients >= scholarship.max_recipients,
        can_apply: scholarship.status === 'open' && 
                   daysRemaining > 0 &&
                   (!scholarship.max_recipients || scholarship.current_recipients < scholarship.max_recipients)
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

    if (scholarship.status !== 'open') {
      return res.status(400).json({
        success: false,
        error: { code: 'SCHOLARSHIP_CLOSED', message: 'Scholarship is not open for applications' }
      });
    }

    // Check deadline
    const today = new Date();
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
      return res.status(400).json({
        success: false,
        error: { 
          code: 'ALREADY_APPLIED', 
          message: 'You have already applied for this scholarship',
          application_status: existingApplication.status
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
      withdrawn: []
    };

    applications.forEach(app => {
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
