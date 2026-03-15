// backend/src/controllers/student/tuition.controller.js
const Tuition = require('../../models/tuition.model');
const TuitionPayment = require('../../models/tuition-payment.model');
const Student = require('../../models/student.model');
const logger = require('../../config/logger');

/**
 * Get student's tuition information
 * GET /api/student/tuition
 */
exports.getTuitionInfo = async (req, res) => {
  try {
    const studentId = req.user.student_id;

    if (!studentId) {
      return res.status(400).json({
        success: false,
        message: 'Student ID not found in session',
        data: null
      });
    }

    // Get student info
    const student = await Student.findByPk(studentId);
    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found',
        data: null
      });
    }

    // Get tuition records
    const tuitions = await Tuition.findAll({
      where: { student_id: studentId },
      order: [['semester', 'DESC'], ['academic_year', 'DESC']]
    });

    // Get payment history - join through tuition
    const tuitionIds = tuitions.map(t => t.id);
    const payments = tuitionIds.length > 0 ? await TuitionPayment.findAll({
      where: { tuition_id: tuitionIds },
      order: [['payment_date', 'DESC']]
    }) : [];

    // Calculate totals
    const totalAmount = tuitions.reduce((sum, t) => sum + parseFloat(t.total_amount || 0), 0);
    const paidAmount = tuitions.reduce((sum, t) => sum + parseFloat(t.paid_amount || 0), 0);
    const balanceAmount = totalAmount - paidAmount;

    // Get current semester tuition
    const currentSemester = tuitions.find(t => t.status !== 'paid');

    // Get overdue tuitions
    const now = new Date();
    const overdueTuitions = tuitions.filter(t => {
      return t.status !== 'paid' && t.due_date && new Date(t.due_date) < now;
    });

    res.status(200).json({
      success: true,
      message: 'Tuition information retrieved successfully',
      data: {
        student_code: student.student_code,
        total_amount: totalAmount,
        paid_amount: paidAmount,
        balance: balanceAmount,
        current_semester: currentSemester ? {
          id: currentSemester.id,
          semester: currentSemester.semester,
          academic_year: currentSemester.academic_year,
          total_amount: parseFloat(currentSemester.total_amount),
          paid_amount: parseFloat(currentSemester.paid_amount),
          balance: parseFloat(currentSemester.total_amount) - parseFloat(currentSemester.paid_amount),
          due_date: currentSemester.due_date,
          status: currentSemester.status
        } : null,
        overdue_count: overdueTuitions.length,
        overdue_amount: overdueTuitions.reduce((sum, t) => {
          return sum + (parseFloat(t.total_amount) - parseFloat(t.paid_amount));
        }, 0),
        tuition_history: tuitions.map(t => ({
          id: t.id,
          semester: t.semester,
          academic_year: t.academic_year,
          total_amount: parseFloat(t.total_amount),
          paid_amount: parseFloat(t.paid_amount),
          balance: parseFloat(t.total_amount) - parseFloat(t.paid_amount),
          due_date: t.due_date,
          status: t.status,
          created_at: t.created_at
        })),
        payment_history: payments.map(p => ({
          id: p.id,
          amount: parseFloat(p.amount),
          payment_date: p.payment_date,
          payment_method: p.payment_method,
          transaction_id: p.transaction_id,
          status: p.status,
          notes: p.notes
        })),
        total_records: tuitions.length,
        total_payments: payments.length
      }
    });

  } catch (error) {
    logger.error('Get tuition info error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve tuition information',
      data: null,
      error: {
        code: 'TUITION_ERROR',
        details: [error.message]
      }
    });
  }
};
