// backend/src/controllers/student/academic.controller.js
const Student = require('../../models/student.model');
const Major = require('../../models/major.model');
const Enrollment = require('../../models/enrollment.model');
const Course = require('../../models/course.model');
const logger = require('../../config/logger');

/**
 * Get student's academic statistics
 * GET /api/student/academic/stats
 */
exports.getAcademicStats = async (req, res) => {
  try {
    const studentId = req.user.student_id;

    if (!studentId) {
      return res.status(400).json({
        success: false,
        message: 'Student ID not found in session',
        data: null
      });
    }

    // Get student profile with GPA
    const student = await Student.findOne({
      where: { id: studentId },
      include: [
        {
          model: Major,
          as: 'major',
          attributes: ['id', 'name', 'code', 'total_credits']
        }
      ]
    });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found',
        data: null
      });
    }

    // Get all enrollments
    const enrollments = await Enrollment.findAll({
      where: { student_id: studentId },
      include: [
        {
          model: Course,
          as: 'course',
          attributes: ['id', 'code', 'name', 'credits']
        }
      ]
    });

    // Calculate statistics
    const totalEnrollments = enrollments.length;
    
    const completedEnrollments = enrollments.filter(e => e.status === 'completed');
    const completedCount = completedEnrollments.length;
    
    const completedCredits = completedEnrollments.reduce((sum, e) => {
      return sum + (e.course?.credits || 0);
    }, 0);

    const currentEnrollments = enrollments.filter(e => e.status === 'enrolled');
    const currentCount = currentEnrollments.length;
    
    const currentCredits = currentEnrollments.reduce((sum, e) => {
      return sum + (e.course?.credits || 0);
    }, 0);

    const failedCount = enrollments.filter(e => e.status === 'failed').length;
    const droppedCount = enrollments.filter(e => e.status === 'dropped').length;

    // Calculate GPA from completed courses with grades
    const coursesWithGrades = completedEnrollments.filter(e => e.total_score !== null);
    let gpa = 0;
    if (coursesWithGrades.length > 0) {
      const totalScore = coursesWithGrades.reduce((sum, e) => sum + e.total_score, 0);
      gpa = (totalScore / coursesWithGrades.length).toFixed(2);
    } else {
      // Use GPA from student profile if available
      gpa = student.gpa || 0;
    }

    // Determine academic standing based on GPA
    let academicStanding = 'Good';
    if (gpa >= 3.6) academicStanding = 'Excellent';
    else if (gpa >= 3.2) academicStanding = 'Very Good';
    else if (gpa >= 2.5) academicStanding = 'Good';
    else if (gpa >= 2.0) academicStanding = 'Average';
    else academicStanding = 'Poor';

    // Calculate progress percentage
    const requiredCredits = 120; // Default 120 credits (can be customized per major)
    const progressPercentage = ((completedCredits / requiredCredits) * 100).toFixed(1);

    res.status(200).json({
      success: true,
      message: 'Academic stats retrieved successfully',
      data: {
        gpa: parseFloat(gpa),
        academic_standing: academicStanding,
        total_enrollments: totalEnrollments,
        completed_courses: completedCount,
        completed_credits: completedCredits,
        current_courses: currentCount,
        current_credits: currentCredits,
        failed_courses: failedCount,
        dropped_courses: droppedCount,
        required_credits: requiredCredits,
        progress_percentage: parseFloat(progressPercentage),
        major: student.major ? {
          id: student.major.id,
          name: student.major.name,
          code: student.major.code
        } : null,
        current_semester_courses: currentEnrollments.map(e => ({
          course_code: e.course?.code,
          course_name: e.course?.name,
          credits: e.course?.credits,
          semester: e.semester
        }))
      }
    });

  } catch (error) {
    logger.error('Get academic stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve academic statistics',
      data: null,
      error: {
        code: 'ACADEMIC_STATS_ERROR',
        details: [error.message]
      }
    });
  }
};
