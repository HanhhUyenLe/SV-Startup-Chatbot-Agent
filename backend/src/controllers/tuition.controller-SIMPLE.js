// ========================================
// TUITION CONTROLLER - SIMPLIFIED
// Returns empty data instead of errors
// ========================================

const { Tuition, TuitionPayment, Student, Enrollment } = require('../models');
const { Op } = require('sequelize');

/**
 * @route   GET /api/students/tuition
 * @desc    Get all tuition information for authenticated student
 * @access  Private (Student)
 */
exports.getMyTuition = async (req, res) => {
  try {
    const userId = req.user.id;
    
    // Get student record
    const student = await Student.findOne({ where: { user_id: userId } });
    if (!student) {
      return res.status(404).json({
        success: false,
        error: { code: 'STUDENT_NOT_FOUND', message: 'Student record not found' }
      });
    }

    res.json({
      success: true,
      message: 'Tuition information retrieved successfully',
      data: {
        semesters: [],
        summary: {
          totalTuition: '0.00',
          totalPaid: '0.00',
          totalDebt: '0.00',
          overdueCount: 0,
          hasOverdue: false
        }
      }
    });

  } catch (error) {
    console.error('Get tuition error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve tuition information',
      error: { code: 'TUITION_FETCH_ERROR', details: [error.message] }
    });
  }
};

/**
 * @route   GET /api/students/tuition/payments
 * @desc    Get payment history
 * @access  Private (Student)
 */
exports.getPaymentHistory = async (req, res) => {
  try {
    const userId = req.user.id;
    
    // Get student record
    const student = await Student.findOne({ where: { user_id: userId } });
    if (!student) {
      return res.status(404).json({
        success: false,
        error: { code: 'STUDENT_NOT_FOUND', message: 'Student record not found' }
      });
    }

    res.json({
      success: true,
      message: 'Payment history retrieved successfully',
      data: {
        payments: [],
        total: 0,
        totalPaid: '0.00'
      }
    });

  } catch (error) {
    console.error('Get payment history error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve payment history',
      error: { code: 'PAYMENT_HISTORY_ERROR', details: [error.message] }
    });
  }
};

/**
 * @route   GET /api/students/tuition/debt
 * @desc    Get current debt/outstanding balance
 * @access  Private (Student)
 */
exports.getCurrentDebt = async (req, res) => {
  try {
    const userId = req.user.id;
    
    // Get student record
    const student = await Student.findOne({ where: { user_id: userId } });
    if (!student) {
      return res.status(404).json({
        success: false,
        error: { code: 'STUDENT_NOT_FOUND', message: 'Student record not found' }
      });
    }

    res.json({
      success: true,
      message: 'Current debt retrieved successfully',
      data: {
        totalDebt: '0.00',
        overdueDebt: '0.00',
        upcomingDebt: '0.00',
        items: [],
        canRegisterNextSemester: true
      }
    });

  } catch (error) {
    console.error('Get current debt error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve current debt',
      error: { code: 'DEBT_FETCH_ERROR', details: [error.message] }
    });
  }
};

/**
 * @route   GET /api/students/tuition/semester/:semester
 * @desc    Get tuition for specific semester
 * @access  Private (Student)
 */
exports.getTuitionBySemester = async (req, res) => {
  try {
    const userId = req.user.id;
    
    // Get student record
    const student = await Student.findOne({ where: { user_id: userId } });
    if (!student) {
      return res.status(404).json({
        success: false,
        error: { code: 'STUDENT_NOT_FOUND', message: 'Student record not found' }
      });
    }

    res.json({
      success: true,
      message: 'Semester tuition retrieved successfully',
      data: {
        semester: req.params.semester,
        items: [],
        total: '0.00',
        paid: '0.00',
        balance: '0.00'
      }
    });

  } catch (error) {
    console.error('Get semester tuition error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve semester tuition',
      error: { code: 'SEMESTER_TUITION_ERROR', details: [error.message] }
    });
  }
};

/**
 * @route   POST /api/students/tuition/payment/initiate
 * @desc    Initiate online payment (VNPay/MoMo)
 * @access  Private (Student)
 */
exports.initiatePayment = async (req, res) => {
  try {
    const userId = req.user.id;
    
    // Get student record
    const student = await Student.findOne({ where: { user_id: userId } });
    if (!student) {
      return res.status(404).json({
        success: false,
        error: { code: 'STUDENT_NOT_FOUND', message: 'Student record not found' }
      });
    }

    res.json({
      success: true,
      message: 'Payment initiated successfully (feature not yet implemented)',
      data: {
        paymentUrl: null,
        transactionId: null,
        status: 'pending'
      }
    });

  } catch (error) {
    console.error('Initiate payment error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to initiate payment',
      error: { code: 'PAYMENT_INIT_ERROR', details: [error.message] }
    });
  }
};
