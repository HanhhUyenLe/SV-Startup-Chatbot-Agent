const { sequelize } = require('../config/database');
const { Op } = require('sequelize');
const { 
  StudentGrade,
  Student, 
  User, 
  Course,
  Instructor,
  Enrollment,
  Schedule
} = require('../models');
const logger = require('../config/logger');

class GradesService {
  /**
   * Lấy danh sách lớp mà giảng viên đang giảng dạy
   */
  async getInstructorCourses(instructorUserId) {
    try {
      // Tìm instructor record từ user_id
      const instructor = await Instructor.findOne({
        where: { user_id: instructorUserId }
      });

      if (!instructor) {
        throw new Error('Instructor not found');
      }

      // Lấy danh sách lớp gắn với giảng viên kèm schedule_id để phân biệt các lớp trùng môn
      const courses = await sequelize.query(`
        SELECT
          s.id AS schedule_id,
          c.id,
          c.code,
          c.name,
          c.credits,
          COUNT(DISTINCT e.student_id) AS student_count
        FROM schedules s
        JOIN courses c ON c.id = s.course_id
        LEFT JOIN enrollments e 
          ON e.course_id = c.id 
         AND e.status IN ('enrolled', 'completed')
        WHERE s.instructor_id = :instructorId
          AND c.status = 'active'
        GROUP BY s.id, c.id, c.code, c.name, c.credits
        ORDER BY c.code
      `, {
        replacements: { instructorId: instructor.id },
        type: sequelize.QueryTypes.SELECT
      });

      // Loại bỏ course nhập nhầm IT422 nếu còn trong DB
      const filteredCourses = courses.filter(c => (c.code || '').toUpperCase() !== 'IT422');

      // Bổ sung các môn được yêu cầu nếu chưa có trong danh sách (fallback hiển thị, dù chưa có schedule)
      const requestedCodes = [
        'CS201', // Cấu trúc dữ liệu nâng cao
        'IT202', // Cơ sở dữ liệu
        'IT211', // Toán rời rạc cho CNTT
        'IT301', // Lập trình Web
        'IT302', // Lập trình di động
        'IT412'  // Quản lý hệ thống thông tin doanh nghiệp
      ];

      const existingCodes = new Set(filteredCourses.map(c => (c.code || '').toUpperCase()));

      if (requestedCodes.some(code => !existingCodes.has(code))) {
        const missingCodes = requestedCodes.filter(code => !existingCodes.has(code));

        if (missingCodes.length > 0) {
          // Định nghĩa tên môn cho các mã còn thiếu
          const codeNameMap = {
            'CS201': 'Cấu trúc dữ liệu nâng cao',
            'IT202': 'Cơ sở dữ liệu',
            'IT211': 'Toán rời rạc cho CNTT',
            'IT301': 'Lập trình Web',
            'IT302': 'Lập trình di động',
            'IT412': 'Quản lý hệ thống thông tin doanh nghiệp'
          };

          // Chỉ lấy các course đã tồn tại trong DB và đang active
          const existingFallbackCourses = await Course.findAll({
            where: { 
              code: { [Op.in]: missingCodes },
              status: 'active' // Only active courses
            },
            attributes: ['id', 'code', 'name', 'credits']
          });

          const foundCodes = new Set(existingFallbackCourses.map(c => (c.code || '').toUpperCase()));

          existingFallbackCourses.forEach(c => {
            filteredCourses.push({
              schedule_id: null,
              id: c.id,
              code: c.code,
              name: c.name,
              credits: c.credits,
              student_count: 0
            });
          });

          // NOTE: Không tạo stub courses nữa - chỉ hiển thị courses có trong DB và active
          // Nếu course chưa có trong DB, không hiển thị
        }
      }

      logger.info(`[GradesService] Instructor ${instructorUserId} has ${filteredCourses.length} active courses`);
      return filteredCourses;
    } catch (error) {
      logger.error('[GradesService] Error getting instructor courses:', error);
      throw error;
    }
  }

  /**
   * Kiểm tra giảng viên có quyền truy cập lớp này không
   */
  async verifyInstructorCourse(instructorUserId, courseId) {
    try {
      logger.info(`[GradesService] Verifying instructor ${instructorUserId} access to course ${courseId}`);
      
      const instructor = await Instructor.findOne({
        where: { user_id: instructorUserId }
      });

      if (!instructor) {
        logger.warn(`[GradesService] Instructor not found for user ${instructorUserId}`);
        return false;
      }

      logger.info(`[GradesService] Found instructor ID: ${instructor.id}`);

      const schedule = await Schedule.findOne({
        where: {
          instructor_id: instructor.id,
          course_id: courseId
        }
      });

      if (!schedule) {
        logger.warn(`[GradesService] No schedule found for instructor ${instructor.id} and course ${courseId}`);
        return false;
      }

      logger.info(`[GradesService] Access granted - found schedule ID: ${schedule.id}`);
      return true;
    } catch (error) {
      logger.error('[GradesService] Error verifying instructor course:', {
        error: error.message,
        stack: error.stack,
        instructorUserId,
        courseId
      });
      return false;
    }
  }

  /**
   * Lấy danh sách sinh viên và điểm trong lớp
   */
  async getCourseStudentsWithGrades(courseId) {
    try {
      logger.info(`[GradesService] Getting students for course ${courseId}`);
      
      // Thử lấy từ course_schedules trước
      let students = await sequelize.query(`
        SELECT 
          s.id,
          s.student_code,
          u.full_name,
          u.email,
          cs.status as enrollment_status,
          sg.attendance_score,
          sg.midterm_score,
          sg.final_score,
          sg.total_score,
          sg.grade as letter_grade,
          sg.status as grade_status,
          sg.updated_at as last_updated
        FROM students s
        JOIN users u ON s.user_id = u.id
        JOIN course_schedules cs ON s.id = cs.student_id AND cs.course_id = :courseId
        LEFT JOIN student_grades sg ON s.id = sg.student_id AND sg.course_id = :courseId
        WHERE cs.status = 'active'
        ORDER BY s.student_code
      `, {
        replacements: { courseId },
        type: sequelize.QueryTypes.SELECT
      });

      // Fallback: nếu không có trong course_schedules, dùng enrollments
      if (students.length === 0) {
        logger.warn(`[GradesService] No students in course_schedules for course ${courseId}, fallback to enrollments`);
        students = await sequelize.query(`
          SELECT 
            s.id,
            s.student_code,
            u.full_name,
            u.email,
            e.status as enrollment_status,
            sg.attendance_score,
            sg.midterm_score,
            sg.final_score,
            sg.total_score,
            sg.grade as letter_grade,
            sg.status as grade_status,
            sg.updated_at as last_updated
          FROM students s
          JOIN users u ON s.user_id = u.id
          JOIN enrollments e ON s.id = e.student_id AND e.course_id = :courseId
          LEFT JOIN student_grades sg ON s.id = sg.student_id AND sg.course_id = :courseId
          WHERE e.status IN ('enrolled', 'completed')
          ORDER BY s.student_code
        `, {
          replacements: { courseId },
          type: sequelize.QueryTypes.SELECT
        });
      }

      logger.info(`[GradesService] Found ${students.length} students for course ${courseId}`);
      return students;
    } catch (error) {
      logger.error('[GradesService] Error getting students with grades:', {
        error: error.message,
        stack: error.stack,
        courseId
      });
      throw error;
    }
  }

  /**
   * Tính điểm tổng kết theo công thức
   * Default: Chuyên cần 10% + Giữa kỳ 30% + Cuối kỳ 60%
   */
  calculateTotalScore(attendance, midterm, final, other = 0) {
    const attendanceScore = parseFloat(attendance) || 0;
    const midtermScore = parseFloat(midterm) || 0;
    const finalScore = parseFloat(final) || 0;
    const otherScore = parseFloat(other) || 0;

    const total = (attendanceScore * 0.1) + (midtermScore * 0.3) + (finalScore * 0.6) + (otherScore * 0.0);
    return Math.round(total * 100) / 100; // Làm tròn 2 số thập phân
  }

  /**
   * Tính xếp loại chữ từ điểm số
   */
  calculateLetterGrade(score) {
    if (score >= 9.0) return 'A+';
    if (score >= 8.5) return 'A';
    if (score >= 8.0) return 'B+';
    if (score >= 7.0) return 'B';
    if (score >= 6.5) return 'C+';
    if (score >= 5.5) return 'C';
    if (score >= 5.0) return 'D+';
    if (score >= 4.0) return 'D';
    return 'F';
  }

  /**
   * Cập nhật điểm cho sinh viên
   */
  async updateStudentGrade(studentId, courseId, gradeData, instructorUserId) {
    const transaction = await sequelize.transaction();

    try {
      const { attendance_score, midterm_score, final_score, note } = gradeData;

      // Tính điểm tổng kết (không dùng other_score)
      const totalScore = this.calculateTotalScore(attendance_score, midterm_score, final_score);
      const letterGrade = this.calculateLetterGrade(totalScore);
      const status = totalScore >= 4.0 ? 'passed' : 'failed';

      // Lấy điểm cũ (nếu có) để ghi audit log
      const oldGrade = await StudentGrade.findOne({
        where: { student_id: studentId, course_id: courseId }
      });

      if (!oldGrade) {
        throw new Error(`Grade record not found for student ${studentId}, course ${courseId}`);
      }

      // Update điểm mới (dùng update thay vì upsert vì record đã tồn tại)
      await StudentGrade.update({
        attendance_score: attendance_score || null,
        midterm_score: midterm_score || null,
        final_score: final_score || null,
        total_score: totalScore,
        grade: letterGrade,
        status,
        notes: note || null
      }, {
        where: { student_id: studentId, course_id: courseId },
        transaction
      });

      // Lấy lại grade sau khi update
      const grade = await StudentGrade.findOne({
        where: { student_id: studentId, course_id: courseId },
        transaction
      });

      // Ghi audit log
      await this.logGradeChange(
        studentId,
        courseId,
        oldGrade,
        grade,
        instructorUserId,
        transaction
      );

      // Cập nhật GPA của sinh viên
      const updatedGPA = await this.updateStudentGPA(studentId, transaction);

      await transaction.commit();

      return {
        grade,
        updatedGPA
      };
    } catch (error) {
      await transaction.rollback();
      logger.error('[GradesService] Error updating grade:', error);
      throw error;
    }
  }

  /**
   * Cập nhật điểm hàng loạt
   */
  async batchUpdateGrades(courseId, grades, instructorUserId) {
    const transaction = await sequelize.transaction();

    try {
      let updated = 0;
      let failed = 0;

      for (const gradeData of grades) {
        try {
          await this.updateStudentGrade(
            gradeData.student_id,
            courseId,
            gradeData.scores,
            instructorUserId
          );
          updated++;
        } catch (error) {
          logger.error(`[GradesService] Failed to update grade for student ${gradeData.student_id}:`, error);
          failed++;
        }
      }

      await transaction.commit();

      return { updated, failed };
    } catch (error) {
      await transaction.rollback();
      logger.error('[GradesService] Error batch updating grades:', error);
      throw error;
    }
  }

  /**
   * Ghi log thay đổi điểm (audit log)
   */
  async logGradeChange(studentId, courseId, oldGrade, newGrade, instructorUserId, transaction) {
    try {
      // Kiểm tra xem có bảng grade_audit_logs không
      const [tables] = await sequelize.query(`
        SHOW TABLES LIKE 'grade_audit_logs'
      `);

      if (tables.length === 0) {
        // Tạo bảng nếu chưa có
        await sequelize.query(`
          CREATE TABLE IF NOT EXISTS grade_audit_logs (
            id INT AUTO_INCREMENT PRIMARY KEY,
            student_id INT NOT NULL,
            course_id INT NOT NULL,
            changed_by INT NOT NULL,
            old_attendance_score DECIMAL(5,2),
            new_attendance_score DECIMAL(5,2),
            old_midterm_score DECIMAL(5,2),
            new_midterm_score DECIMAL(5,2),
            old_final_score DECIMAL(5,2),
            new_final_score DECIMAL(5,2),
            old_total_score DECIMAL(5,2),
            new_total_score DECIMAL(5,2),
            old_letter_grade VARCHAR(5),
            new_letter_grade VARCHAR(5),
            reason TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (student_id) REFERENCES students(id),
            FOREIGN KEY (course_id) REFERENCES courses(id),
            FOREIGN KEY (changed_by) REFERENCES users(id)
          )
        `, { transaction });
      }

      // Ghi log
      await sequelize.query(`
        INSERT INTO grade_audit_logs (
          student_id, course_id, changed_by,
          old_attendance_score, new_attendance_score,
          old_midterm_score, new_midterm_score,
          old_final_score, new_final_score,
          old_total_score, new_total_score,
          old_letter_grade, new_letter_grade,
          reason
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `, {
        replacements: [
          studentId,
          courseId,
          instructorUserId,
          oldGrade?.attendance_score,
          newGrade.attendance_score,
          oldGrade?.midterm_score,
          newGrade.midterm_score,
          oldGrade?.final_score,
          newGrade.final_score,
          oldGrade?.total_score,
          newGrade.total_score,
          oldGrade?.grade,  // Column is 'grade' not 'letter_grade'
          newGrade.grade,   // Column is 'grade' not 'letter_grade'
          newGrade.notes || 'Cập nhật điểm'  // Column is 'notes' not 'note'
        ],
        transaction
      });

      logger.info(`[GradesService] Logged grade change for student ${studentId}, course ${courseId}`);
    } catch (error) {
      logger.error('[GradesService] Error logging grade change:', error);
      // Không throw error để không làm gián đoạn quá trình cập nhật điểm
    }
  }

  /**
   * Tính và cập nhật GPA của sinh viên
   */
  async updateStudentGPA(studentId, transaction) {
    try {
      // Lấy tất cả điểm đã pass của sinh viên
      const grades = await sequelize.query(`
        SELECT 
          sg.total_score,
          c.credits
        FROM student_grades sg
        JOIN courses c ON sg.course_id = c.id
        WHERE sg.student_id = :studentId
          AND sg.status = 'passed'
      `, {
        replacements: { studentId },
        type: sequelize.QueryTypes.SELECT,
        transaction
      });

      if (grades.length === 0) {
        return null;
      }

      // Tính GPA: (Σ điểm * tín chỉ) / Σ tín chỉ
      let totalWeightedScore = 0;
      let totalCredits = 0;

      grades.forEach(grade => {
        const score = parseFloat(grade.total_score);
        const credits = parseInt(grade.credits);
        totalWeightedScore += score * credits;
        totalCredits += credits;
      });

      const gpa = totalCredits > 0 ? totalWeightedScore / totalCredits : 0;
      const roundedGPA = Math.round(gpa * 100) / 100;

      // Cập nhật GPA vào bảng students
      await sequelize.query(`
        UPDATE students
        SET gpa = :gpa
        WHERE id = :studentId
      `, {
        replacements: { gpa: roundedGPA, studentId },
        transaction
      });

      logger.info(`[GradesService] Updated GPA for student ${studentId}: ${roundedGPA}`);

      return roundedGPA;
    } catch (error) {
      logger.error('[GradesService] Error updating GPA:', error);
      throw error;
    }
  }

  /**
   * Lấy lịch sử chỉnh sửa điểm
   */
  async getGradeAuditLog(studentId, courseId) {
    try {
      const logs = await sequelize.query(`
        SELECT 
          gal.*,
          u.full_name as changed_by_name,
          u.email as changed_by_email
        FROM grade_audit_logs gal
        JOIN users u ON gal.changed_by = u.id
        WHERE gal.student_id = :studentId
          AND gal.course_id = :courseId
        ORDER BY gal.created_at DESC
      `, {
        replacements: { studentId, courseId },
        type: sequelize.QueryTypes.SELECT
      });

      return logs;
    } catch (error) {
      logger.error('[GradesService] Error getting audit log:', error);
      return [];
    }
  }
}

module.exports = new GradesService();
