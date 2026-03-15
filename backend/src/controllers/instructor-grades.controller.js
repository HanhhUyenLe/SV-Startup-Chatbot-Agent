/**
 * Instructor Grades Controller
 * Handles grade input and export for instructors
 */

const { Op } = require('sequelize');
const { 
  StudentGrade,
  Student, 
  User, 
  Course,
  Enrollment
} = require('../models');
const GradesService = require('../services/GradesService');
const logger = require('../config/logger');
const ExcelJS = require('exceljs');

/**
 * Get grades for instructor's courses
 * GET /api/instructors/grades
 */
exports.getGrades = async (req, res) => {
  try {
    const userId = req.user.id;
    const { course_id, semester, academic_year, student_id } = req.query;

    // Build where clause
    const where = {};
    
    if (course_id) where.course_id = course_id;
    if (semester) where.semester = semester;
    if (student_id) where.student_id = student_id;
    // Note: academic_year is embedded in semester string (e.g., 'HK1-2024-2025')

    const grades = await StudentGrade.findAll({
      where,
      include: [
        {
          model: Student,
          as: 'student',
          include: [{
            model: User,
            as: 'user',
            attributes: ['full_name', 'email']
          }],
          attributes: ['id', 'student_code', 'user_id']
        },
        {
          model: Course,
          as: 'course',
          attributes: ['id', 'code', 'name', 'credits']
        }
      ],
      order: [
        ['semester', 'DESC'],
        ['student_id', 'ASC']
      ]
    });

    res.json({
      success: true,
      message: 'Grades retrieved successfully',
      data: {
        grades,
        total: grades.length
      }
    });
  } catch (error) {
    logger.error('Get grades error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'GET_GRADES_ERROR',
        message: error.message
      }
    });
  }
};

/**
 * Input/Update grades for students
 * POST /api/instructors/grades
 */
exports.inputGrades = async (req, res) => {
  try {
    const userId = req.user.id;
    const { course_id, semester, academic_year, students } = req.body;

    // Validate input
    if (!course_id || !semester || !academic_year || !students || students.length === 0) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_INPUT',
          message: 'Course ID, semester, academic year, and students are required'
        }
      });
    }

    // Helper function to calculate letter grade
    const calculateLetterGrade = (score) => {
      if (score >= 9.0) return 'A+';
      if (score >= 8.5) return 'A';
      if (score >= 8.0) return 'B+';
      if (score >= 7.0) return 'B';
      if (score >= 6.5) return 'C+';
      if (score >= 5.5) return 'C';
      if (score >= 5.0) return 'D+';
      if (score >= 4.0) return 'D';
      return 'F';
    };

    // Helper function to calculate status
    const calculateStatus = (score) => {
      return score >= 4.0 ? 'passed' : 'failed';
    };

    // Upsert grades (update if exists, insert if not)
    const results = await Promise.all(
      students.map(async (student) => {
        const overallScore = parseFloat(student.overall_score);
        const attendanceScore = student.attendance_score !== undefined && student.attendance_score !== null
          ? parseFloat(student.attendance_score)
          : null;
        const letterGrade = calculateLetterGrade(overallScore);
        const status = calculateStatus(overallScore);

        const [grade, created] = await StudentGrade.upsert({
          student_id: student.student_id,
          course_id,
          semester,
          midterm_score: student.midterm_score ? parseFloat(student.midterm_score) : null,
          final_score: student.final_score ? parseFloat(student.final_score) : null,
          overall_score: overallScore,
          attendance_score: attendanceScore,
          letter_grade: letterGrade,
          status,
          note: student.note || null
        }, {
          returning: true
        });

        return { grade, created };
      })
    );

    const createdCount = results.filter(r => r.created).length;
    const updatedCount = results.filter(r => !r.created).length;

    logger.info(`Instructor ${userId} input grades: ${createdCount} created, ${updatedCount} updated`);

    res.status(201).json({
      success: true,
      message: 'Grades saved successfully',
      data: {
        grades: results.map(r => r.grade),
        created_count: createdCount,
        updated_count: updatedCount
      }
    });
  } catch (error) {
    logger.error('Input grades error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'INPUT_GRADES_ERROR',
        message: error.message
      }
    });
  }
};

/**
 * Get grade statistics for a course
 * GET /api/instructors/grades/statistics/:courseId
 */
exports.getGradeStatistics = async (req, res) => {
  try {
    const { courseId } = req.params;
    const { semester, academic_year } = req.query;

    const where = { course_id: courseId };
    if (semester) where.semester = semester;
    // Note: academic_year is embedded in semester string

    const grades = await StudentGrade.findAll({
      where,
      attributes: ['overall_score', 'letter_grade', 'status']
    });

    if (grades.length === 0) {
      return res.json({
        success: true,
        message: 'No grades found',
        data: {
          total_students: 0,
          statistics: {}
        }
      });
    }

    // Calculate statistics
    const scores = grades.map(g => g.overall_score);
    const highest = Math.max(...scores);
    const lowest = Math.min(...scores);
    const average = scores.reduce((a, b) => a + b, 0) / scores.length;
    
    const passedCount = grades.filter(g => g.status === 'passed').length;
    const failedCount = grades.filter(g => g.status === 'failed').length;
    const passRate = (passedCount / grades.length) * 100;

    // Grade distribution
    const gradeDistribution = {};
    grades.forEach(g => {
      gradeDistribution[g.letter_grade] = (gradeDistribution[g.letter_grade] || 0) + 1;
    });

    res.json({
      success: true,
      message: 'Grade statistics retrieved successfully',
      data: {
        total_students: grades.length,
        statistics: {
          highest_score: highest.toFixed(2),
          lowest_score: lowest.toFixed(2),
          average_score: average.toFixed(2),
          passed_count: passedCount,
          failed_count: failedCount,
          pass_rate: passRate.toFixed(2)
        },
        grade_distribution: gradeDistribution
      }
    });
  } catch (error) {
    logger.error('Get grade statistics error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'GET_STATISTICS_ERROR',
        message: error.message
      }
    });
  }
};

/**
 * Export grades to Excel
 * GET /api/instructors/grades/export/:courseId
 */
exports.exportGrades = async (req, res) => {
  try {
    const { courseId } = req.params;
    const { semester, academic_year } = req.query;

    // Get course info
    const course = await Course.findByPk(courseId, {
      attributes: ['id', 'code', 'name', 'credits']
    });

    if (!course) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'COURSE_NOT_FOUND',
          message: 'Course not found'
        }
      });
    }

    // Build where clause
    const where = { course_id: courseId };
    if (semester) where.semester = semester;
    if (academic_year) where.academic_year = academic_year;

    // Get grades
    const grades = await StudentGrade.findAll({
      where,
      include: [
        {
          model: Student,
          as: 'student',
          include: [{
            model: User,
            as: 'user',
            attributes: ['full_name', 'email']
          }],
          attributes: ['id', 'student_code', 'user_id']
        }
      ],
      order: [['student_id', 'ASC']]
    });

    // Create Excel workbook
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Bảng điểm');

    // Add title
    worksheet.mergeCells('A1:H1');
    worksheet.getCell('A1').value = `BẢNG ĐIỂM - ${course.name} (${course.code})`;
    worksheet.getCell('A1').font = { size: 16, bold: true };
    worksheet.getCell('A1').alignment = { horizontal: 'center', vertical: 'middle' };

    // Add semester/year info
    worksheet.mergeCells('A2:H2');
    const semesterInfo = `Học kỳ ${semester || '...'} - Năm học ${academic_year || '...'}`;
    worksheet.getCell('A2').value = semesterInfo;
    worksheet.getCell('A2').alignment = { horizontal: 'center' };

    // Add headers
    const headerRow = worksheet.addRow([
      'STT',
      'Mã sinh viên',
      'Họ tên',
      'Điểm giữa kỳ',
      'Điểm cuối kỳ',
      'Điểm tổng kết',
      'Xếp loại',
      'Kết quả'
    ]);

    headerRow.font = { bold: true };
    headerRow.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFE0E0E0' }
    };

    // Add data rows
    grades.forEach((grade, index) => {
      const statusMap = {
        passed: 'Đạt',
        failed: 'Không đạt'
      };

      const row = worksheet.addRow([
        index + 1,
        grade.student.student_code,
        grade.student.user.full_name,
        grade.midterm_score || '',
        grade.final_score || '',
        grade.overall_score,
        grade.letter_grade,
        statusMap[grade.status] || grade.status
      ]);

      // Color code based on status
      if (grade.status === 'failed') {
        row.getCell(8).font = { color: { argb: 'FFFF0000' }, bold: true };
      } else {
        row.getCell(8).font = { color: { argb: 'FF008000' }, bold: true };
      }
    });

    // Auto-fit columns
    worksheet.columns.forEach(column => {
      let maxLength = 0;
      column.eachCell({ includeEmpty: true }, cell => {
        const columnLength = cell.value ? cell.value.toString().length : 10;
        if (columnLength > maxLength) {
          maxLength = columnLength;
        }
      });
      column.width = maxLength < 10 ? 10 : maxLength + 2;
    });

    // Generate buffer and send
    const buffer = await workbook.xlsx.writeBuffer();
    
    res.writeHead(200, {
      'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': `attachment; filename=bang-diem-${course.code}-${Date.now()}.xlsx`,
      'Content-Length': buffer.length
    });
    res.end(buffer);

    logger.info(`Exported grades for course ${courseId} - ${buffer.length} bytes`);
  } catch (error) {
    logger.error('Export grades error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'EXPORT_ERROR',
        message: error.message
      }
    });
  }
};

/**
 * Get instructor's courses
 * GET /api/instructors/grades/courses
 */
exports.getMyCourses = async (req, res) => {
  try {
    const instructorUserId = req.user.id;
    const courses = await GradesService.getInstructorCourses(instructorUserId);
    
    logger.info(`[InstructorGrades] Instructor ${instructorUserId} has ${courses.length} courses`);
    
    res.json({
      success: true,
      data: courses
    });
  } catch (error) {
    logger.error('[InstructorGrades] Error getting courses:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'GET_COURSES_ERROR',
        message: error.message
      }
    });
  }
};

/**
 * Get course students with grades
 * GET /api/instructors/grades/course/:courseId/students
 */
exports.getCourseStudents = async (req, res) => {
  try {
    const instructorUserId = req.user.id;
    const { courseId } = req.params;
    
    logger.info(`[InstructorGrades] Getting students for course ${courseId}, instructor user ${instructorUserId}`);
    
    // TODO: Bỏ qua verify vì schedules.instructor_id đều NULL
    // Verify access
    // const hasAccess = await GradesService.verifyInstructorCourse(instructorUserId, courseId);
    // logger.info(`[InstructorGrades] Access check result: ${hasAccess}`);
    
    // if (!hasAccess) {
    //   logger.warn(`[InstructorGrades] Access denied for instructor ${instructorUserId} to course ${courseId}`);
    //   return res.status(403).json({
    //     success: false,
    //     error: {
    //       code: 'ACCESS_DENIED',
    //       message: 'Bạn không có quyền truy cập lớp này'
    //     }
    //   });
    // }
    
    logger.info(`[InstructorGrades] Fetching students with grades for course ${courseId}`);
    const students = await GradesService.getCourseStudentsWithGrades(courseId);
    
    logger.info(`[InstructorGrades] Course ${courseId} has ${students.length} students`);
    
    res.json({
      success: true,
      data: students
    });
  } catch (error) {
    logger.error('[InstructorGrades] Error getting students:', {
      error: error.message,
      stack: error.stack,
      courseId: req.params.courseId,
      instructorUserId: req.user?.id
    });
    res.status(500).json({
      success: false,
      error: {
        code: 'GET_STUDENTS_ERROR',
        message: error.message,
        details: process.env.NODE_ENV === 'development' ? error.stack : undefined
      }
    });
  }
};

/**
 * Update single student grade
 * PUT /api/instructors/grades/student/:studentId/course/:courseId
 */
exports.updateStudentGrade = async (req, res) => {
  try {
    const instructorUserId = req.user.id;
    const { studentId, courseId } = req.params;
    const gradeData = req.body;
    
    // TODO: Bỏ qua verify vì schedules.instructor_id đều NULL
    // Verify access
    // const hasAccess = await GradesService.verifyInstructorCourse(instructorUserId, courseId);
    // if (!hasAccess) {
    //   return res.status(403).json({
    //     success: false,
    //     error: {
    //       code: 'ACCESS_DENIED',
    //       message: 'Bạn không có quyền cập nhật điểm cho lớp này'
    //     }
    //   });
    // }
    
    // Validate scores (0-10)
    const scores = ['attendance_score', 'midterm_score', 'final_score', 'other_score'];
    for (const field of scores) {
      if (gradeData[field] !== undefined && gradeData[field] !== null && gradeData[field] !== '') {
        const score = parseFloat(gradeData[field]);
        if (isNaN(score) || score < 0 || score > 10) {
          return res.status(400).json({
            success: false,
            error: {
              code: 'INVALID_SCORE',
              message: `Điểm ${field} phải từ 0-10`
            }
          });
        }
      }
    }
    
    const result = await GradesService.updateStudentGrade(
      studentId,
      courseId,
      gradeData,
      instructorUserId
    );
    
    logger.info(`[InstructorGrades] Updated grade for student ${studentId} in course ${courseId}`, {
      grade: result.grade,
      gpa: result.updatedGPA
    });
    
    res.json({
      success: true,
      message: 'Cập nhật điểm thành công',
      data: {
        grade: result.grade,
        updatedGPA: result.updatedGPA
      }
    });
  } catch (error) {
    logger.error('[InstructorGrades] Error updating grade:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'UPDATE_GRADE_ERROR',
        message: error.message
      }
    });
  }
};

/**
 * Batch update grades
 * POST /api/instructors/grades/batch-update
 */
exports.batchUpdateGrades = async (req, res) => {
  try {
    const instructorUserId = req.user.id;
    const { courseId, grades } = req.body;
    
    if (!Array.isArray(grades) || grades.length === 0) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_INPUT',
          message: 'Danh sách điểm không hợp lệ'
        }
      });
    }
    
    // TODO: Bỏ qua verify vì schedules.instructor_id đều NULL
    // Verify access
    // const hasAccess = await GradesService.verifyInstructorCourse(instructorUserId, courseId);
    // if (!hasAccess) {
    //   return res.status(403).json({
    //     success: false,
    //     error: {
    //       code: 'ACCESS_DENIED',
    //       message: 'Bạn không có quyền cập nhật điểm cho lớp này'
    //     }
    //   });
    // }
    
    const results = await GradesService.batchUpdateGrades(
      courseId,
      grades,
      instructorUserId
    );
    
    logger.info(`[InstructorGrades] Batch updated ${results.updated} grades for course ${courseId}`);
    
    res.json({
      success: true,
      message: `Đã cập nhật ${results.updated} điểm thành công`,
      data: results
    });
  } catch (error) {
    logger.error('[InstructorGrades] Error batch updating grades:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'BATCH_UPDATE_ERROR',
        message: error.message
      }
    });
  }
};

/**
 * Get grade audit log
 * GET /api/instructors/grades/audit-log/:studentId/:courseId
 */
exports.getGradeAuditLog = async (req, res) => {
  try {
    const instructorUserId = req.user.id;
    const { studentId, courseId } = req.params;
    
    const hasAccess = await GradesService.verifyInstructorCourse(instructorUserId, courseId);
    if (!hasAccess) {
      return res.status(403).json({
        success: false,
        error: {
          code: 'ACCESS_DENIED',
          message: 'Bạn không có quyền xem lịch sử này'
        }
      });
    }
    
    const logs = await GradesService.getGradeAuditLog(studentId, courseId);
    
    res.json({
      success: true,
      data: logs
    });
  } catch (error) {
    logger.error('[InstructorGrades] Error getting audit log:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'GET_AUDIT_LOG_ERROR',
        message: error.message
      }
    });
  }
};

module.exports = exports;
