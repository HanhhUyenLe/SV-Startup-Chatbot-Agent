/**
 * Admin Grades Controller
 * Handles grade management operations for administrators
 * 
 * Admin có thể:
 * - Xem danh sách điểm theo sinh viên/môn học/kỳ
 * - Nhập điểm mới
 * - Cập nhật điểm
 * - Xóa điểm
 * - Import điểm hàng loạt từ Excel
 */

const { Op } = require('sequelize');
const StudentGrade = require('../models/student-grade.model');
const Student = require('../models/student.model');
const User = require('../models/user.model');
const GradeService = require('../services/GradeService');
const logger = require('../config/logger');

/**
 * Get all grades with filters
 * GET /api/admin/grades
 */
exports.getAllGrades = async (req, res) => {
  try {
    const { 
      student_id, 
      course_code, 
      semester, 
      status,
      page = 1, 
      limit = 50,
      sort_by = 'created_at',
      sort_order = 'DESC'
    } = req.query;

    // Build where clause
    const where = {};
    
    if (student_id) where.student_id = student_id;
    if (course_code) where.course_code = { [Op.like]: `%${course_code}%` };
    if (semester) where.semester = semester;
    if (status) where.status = status;

    // Pagination
    const offset = (parseInt(page) - 1) * parseInt(limit);

    const { count, rows: grades } = await StudentGrade.findAndCountAll({
      where,
      include: [
        {
          model: Student,
          as: 'student',
          attributes: ['id', 'student_code'],
          include: [
            {
              model: User,
              as: 'user',
              attributes: ['id', 'full_name', 'email']
            }
          ]
        }
      ],
      limit: parseInt(limit),
      offset,
      order: [[sort_by, sort_order]]
    });

    res.json({
      success: true,
      message: 'Lấy danh sách điểm thành công',
      data: {
        grades,
        pagination: {
          total: count,
          page: parseInt(page),
          limit: parseInt(limit),
          total_pages: Math.ceil(count / parseInt(limit))
        }
      }
    });
  } catch (error) {
    logger.error('Get all grades error:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi lấy danh sách điểm',
      error: error.message
    });
  }
};

/**
 * Get grades by student ID
 * GET /api/admin/grades/student/:student_id
 */
exports.getGradesByStudent = async (req, res) => {
  try {
    const { student_id } = req.params;
    const { semester } = req.query;

    const student = await Student.findByPk(student_id, {
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'full_name', 'email']
        }
      ]
    });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy sinh viên'
      });
    }

    const where = { student_id };
    if (semester) where.semester = semester;

    const grades = await StudentGrade.findAll({
      where,
      order: [['semester', 'DESC'], ['course_code', 'ASC']]
    });

    // Calculate semester statistics
    const semesterStats = {};
    grades.forEach(grade => {
      if (!semesterStats[grade.semester]) {
        semesterStats[grade.semester] = {
          total_credits: 0,
          total_grade_points: 0,
          courses: []
        };
      }
      
      if (grade.gpa_score !== null) {
        semesterStats[grade.semester].total_credits += grade.credits;
        semesterStats[grade.semester].total_grade_points += grade.gpa_score * grade.credits;
      }
      semesterStats[grade.semester].courses.push(grade);
    });

    // Calculate GPA for each semester
    Object.keys(semesterStats).forEach(sem => {
      const stats = semesterStats[sem];
      stats.gpa = stats.total_credits > 0 
        ? (stats.total_grade_points / stats.total_credits).toFixed(2)
        : 0;
    });

    res.json({
      success: true,
      message: 'Lấy điểm sinh viên thành công',
      data: {
        student,
        grades,
        semester_stats: semesterStats
      }
    });
  } catch (error) {
    logger.error('Get grades by student error:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi lấy điểm sinh viên',
      error: error.message
    });
  }
};

/**
 * Create new grade
 * POST /api/admin/grades
 */
exports.createGrade = async (req, res) => {
  try {
    const {
      student_id,
      course_code,
      course_name,
      semester,
      credits,
      attendance_score,
      midterm_score,
      final_score,
      notes
    } = req.body;

    // Validate student exists
    const student = await Student.findByPk(student_id);
    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy sinh viên'
      });
    }

    // Check if grade already exists for this student-course-semester
    const existingGrade = await StudentGrade.findOne({
      where: {
        student_id,
        course_code,
        semester
      }
    });

    if (existingGrade) {
      return res.status(400).json({
        success: false,
        message: 'Điểm cho môn học này trong kỳ này đã tồn tại'
      });
    }

    // Create new grade
    const grade = await StudentGrade.create({
      student_id,
      course_code,
      course_name,
      semester,
      credits: credits || 3,
      attendance_score,
      midterm_score,
      final_score,
      notes,
      updated_by: req.user.id,
      grade_date: new Date()
    });
    // GPA will be automatically updated via afterSave hook

    logger.info(`Grade created for student ${student_id}, course ${course_code} by admin ${req.user.id}`);

    res.status(201).json({
      success: true,
      message: 'Tạo điểm thành công',
      data: grade
    });
  } catch (error) {
    logger.error('Create grade error:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi tạo điểm',
      error: error.message
    });
  }
};

/**
 * Update grade
 * PUT /api/admin/grades/:id
 */
exports.updateGrade = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      attendance_score,
      midterm_score,
      final_score,
      notes,
      status
    } = req.body;

    const grade = await StudentGrade.findByPk(id);

    if (!grade) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy điểm'
      });
    }

    // Update fields
    const updates = {};
    if (attendance_score !== undefined) updates.attendance_score = attendance_score;
    if (midterm_score !== undefined) updates.midterm_score = midterm_score;
    if (final_score !== undefined) updates.final_score = final_score;
    if (notes !== undefined) updates.notes = notes;
    if (status !== undefined) updates.status = status;
    
    updates.updated_by = req.user.id;
    updates.grade_date = new Date();

    await grade.update(updates);

    // Reload to get calculated fields
    await grade.reload();
    // GPA will be automatically updated via afterSave hook

    logger.info(`Grade ${id} updated by admin ${req.user.id}`);

    res.json({
      success: true,
      message: 'Cập nhật điểm thành công',
      data: grade
    });
  } catch (error) {
    logger.error('Update grade error:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi cập nhật điểm',
      error: error.message
    });
  }
};

/**
 * Delete grade
 * DELETE /api/admin/grades/:id
 */
exports.deleteGrade = async (req, res) => {
  try {
    const { id } = req.params;

    const grade = await StudentGrade.findByPk(id);

    if (!grade) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy điểm'
      });
    }

    await grade.destroy();
    // GPA will be automatically updated via afterDestroy hook

    logger.info(`Grade ${id} deleted by admin ${req.user.id}`);

    res.json({
      success: true,
      message: 'Xóa điểm thành công',
      data: null
    });
  } catch (error) {
    logger.error('Delete grade error:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi xóa điểm',
      error: error.message
    });
  }
};

/**
 * Batch update grades
 * PUT /api/admin/grades/batch
 */
exports.batchUpdateGrades = async (req, res) => {
  try {
    const { grades } = req.body; // Array of { id, attendance_score, midterm_score, final_score }

    if (!Array.isArray(grades) || grades.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Danh sách điểm không hợp lệ'
      });
    }

    const results = {
      success: [],
      failed: []
    };

    for (const gradeUpdate of grades) {
      try {
        const grade = await StudentGrade.findByPk(gradeUpdate.id);
        
        if (!grade) {
          results.failed.push({
            id: gradeUpdate.id,
            error: 'Không tìm thấy điểm'
          });
          continue;
        }

        await grade.update({
          ...gradeUpdate,
          updated_by: req.user.id,
          grade_date: new Date()
        });
        // GPA will be automatically updated via afterSave hook

        results.success.push(grade);
      } catch (error) {
        results.failed.push({
          id: gradeUpdate.id,
          error: error.message
        });
      }
    }

    logger.info(`Batch update: ${results.success.length} success, ${results.failed.length} failed`);

    res.json({
      success: true,
      message: `Cập nhật ${results.success.length}/${grades.length} điểm thành công`,
      data: results
    });
  } catch (error) {
    logger.error('Batch update grades error:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi cập nhật hàng loạt',
      error: error.message
    });
  }
};

/**
 * Recalculate GPA for a specific student
 * POST /api/admin/grades/recalculate-gpa/:student_id
 */
exports.recalculateStudentGPA = async (req, res) => {
  try {
    const { student_id } = req.params;

    // Validate student exists
    const student = await Student.findByPk(student_id, {
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['full_name', 'email']
        }
      ]
    });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy sinh viên'
      });
    }

    // Recalculate and update GPA
    const result = await GradeService.updateStudentGPA(student_id);

    logger.info(`GPA recalculated for student ${student_id} by admin ${req.user.id}: ${result.gpa}`);

    res.json({
      success: true,
      message: 'Đã tính toán lại GPA thành công',
      data: {
        student_code: student.student_code,
        student_name: student.user?.full_name,
        gpa: result.gpa,
        total_credits: result.total_credits,
        completed_courses: result.completed_courses
      }
    });
  } catch (error) {
    logger.error('Recalculate GPA error:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi tính toán lại GPA',
      error: error.message
    });
  }
};

/**
 * Recalculate GPA for all students
 * POST /api/admin/grades/recalculate-all-gpa
 */
exports.recalculateAllGPA = async (req, res) => {
  try {
    logger.info(`Admin ${req.user.id} initiated GPA recalculation for all students`);

    const updatedCount = await GradeService.updateAllStudentGPAs();

    logger.info(`GPA recalculated for ${updatedCount} students`);

    res.json({
      success: true,
      message: `Đã tính toán lại GPA cho ${updatedCount} sinh viên`,
      data: {
        updated_count: updatedCount
      }
    });
  } catch (error) {
    logger.error('Recalculate all GPA error:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi tính toán lại GPA cho tất cả sinh viên',
      error: error.message
    });
  }
};
