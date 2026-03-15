const { sequelize } = require('../models');

/**
 * Helper để lấy status ưu tiên cho mỗi ngày điểm danh
 * Priority: present > late > excused > absent
 * 
 * Xử lý trường hợp có nhiều records trùng lặp cho cùng 1 ngày
 * bằng cách chọn status quan trọng nhất theo thứ tự ưu tiên
 */
class AttendanceQueryHelper {
  
  /**
   * Lấy subquery để chọn final_status cho mỗi ngày
   * @returns {string} SQL subquery
   */
  static getFinalStatusSubquery() {
    return `
      CASE 
        WHEN MAX(CASE WHEN ar.status = 'present' THEN 1 ELSE 0 END) = 1 THEN 'present'
        WHEN MAX(CASE WHEN ar.status = 'late' THEN 1 ELSE 0 END) = 1 THEN 'late'
        WHEN MAX(CASE WHEN ar.status = 'excused' THEN 1 ELSE 0 END) = 1 THEN 'excused'
        ELSE 'absent'
      END as final_status
    `;
  }

  /**
   * Lấy thống kê điểm danh cho 1 sinh viên (student view)
   * @param {number} studentId - ID của sinh viên
   * @returns {Promise<Array>} Danh sách môn học và thống kê điểm danh
   */
  static async getStudentAttendanceSummary(studentId) {
    const results = await sequelize.query(
      `SELECT 
         c.id as course_id,
         c.code as course_code,
         c.name as course_name,
         CAST(final_status.semester AS SIGNED) as semester,
         CAST(final_status.year AS SIGNED) as year,
         (SELECT u.full_name 
          FROM schedules s 
          LEFT JOIN instructors i ON s.instructor_id = i.id 
          LEFT JOIN users u ON i.user_id = u.id 
          WHERE s.course_id = c.id 
          LIMIT 1) as instructor_name,
         COUNT(DISTINCT final_status.attendance_date) as total_sessions,
         SUM(CASE WHEN final_status.final_status IN ('present', 'late') THEN 1 ELSE 0 END) as attended,
         SUM(CASE WHEN final_status.final_status = 'present' THEN 1 ELSE 0 END) as present,
         SUM(CASE WHEN final_status.final_status = 'late' THEN 1 ELSE 0 END) as late,
         SUM(CASE WHEN final_status.final_status = 'absent' THEN 1 ELSE 0 END) as absent,
         SUM(CASE WHEN final_status.final_status = 'excused' THEN 1 ELSE 0 END) as excused
       FROM (
         SELECT 
           ar.course_id,
           ar.student_id,
           ar.attendance_date,
           ar.semester,
           ar.year,
           ${this.getFinalStatusSubquery()}
         FROM attendance_records ar
         WHERE ar.student_id = :studentId
         GROUP BY ar.course_id, ar.student_id, ar.attendance_date, ar.semester, ar.year
       ) as final_status
       JOIN courses c ON final_status.course_id = c.id
       GROUP BY c.id, c.code, c.name, final_status.semester, final_status.year
       ORDER BY final_status.year DESC, final_status.semester DESC, c.code ASC
       LIMIT 16`,
      {
        replacements: { studentId },
        type: sequelize.QueryTypes.SELECT
      }
    );
    
    return results;
  }

  /**
   * Lấy thống kê điểm danh cho tất cả sinh viên trong 1 môn học (instructor view)
   * @param {number} courseId - ID của môn học
   * @param {string} semester - Semester (optional, để lấy đúng kỳ học)
   * @param {number} year - Year (optional, để lấy đúng năm học)
   * @returns {Promise<Array>} Danh sách sinh viên và thống kê điểm danh
   */
  static async getInstructorAttendanceSummary(courseId, semester = null, year = null) {
    // Build WHERE clause
    let whereClause = 'WHERE ar.course_id = :courseId';
    const replacements = { courseId };
    
    // 🔍 DEBUG LOGGING
    console.log(`\n[AttendanceQueryHelper] getInstructorAttendanceSummary called:`);
    console.log(`  courseId: ${courseId} (type: ${typeof courseId})`);
    console.log(`  semester: ${semester} (type: ${typeof semester})`);
    console.log(`  year: ${year} (type: ${typeof year})`);
    
    if (semester !== null) {
      whereClause += ' AND ar.semester = :semester';
      replacements.semester = semester;
    }
    
    if (year !== null) {
      whereClause += ' AND ar.year = :year';
      replacements.year = year;
    }
    
    console.log(`  WHERE clause: ${whereClause}`);
    console.log(`  Replacements:`, JSON.stringify(replacements));
    
    const results = await sequelize.query(
      `SELECT 
        final_status.student_id,
        COUNT(DISTINCT final_status.attendance_date) as total_sessions,
        SUM(CASE WHEN final_status.final_status = 'present' THEN 1 ELSE 0 END) as present_count,
        SUM(CASE WHEN final_status.final_status = 'absent' THEN 1 ELSE 0 END) as absent_count,
        SUM(CASE WHEN final_status.final_status = 'late' THEN 1 ELSE 0 END) as late_count,
        SUM(CASE WHEN final_status.final_status = 'excused' THEN 1 ELSE 0 END) as excused_count,
        final_status.student_code,
        final_status.user_full_name,
        final_status.user_email
      FROM (
        SELECT 
          ar.student_id,
          ar.attendance_date,
          s.student_code,
          u.full_name as user_full_name,
          u.email as user_email,
          ${this.getFinalStatusSubquery()}
        FROM attendance_records ar
        JOIN students s ON ar.student_id = s.id
        LEFT JOIN users u ON s.user_id = u.id
        ${whereClause}
        GROUP BY ar.student_id, ar.attendance_date, s.student_code, u.full_name, u.email
      ) as final_status
      GROUP BY final_status.student_id, final_status.student_code, final_status.user_full_name, final_status.user_email
      ORDER BY final_status.user_full_name ASC
    `, {
      replacements,
      type: sequelize.QueryTypes.SELECT
    });
    
    console.log(`  Results: ${results.length} students found`);
    if (results.length > 0) {
      const sv2024003 = results.find(s => s.student_code === 'SV2024003');
      if (sv2024003) {
        console.log(`  SV2024003: total=${sv2024003.total_sessions}, present=${sv2024003.present_count}, absent=${sv2024003.absent_count}`);
      }
    }
    console.log('');
    
    return results;
  }
}

module.exports = AttendanceQueryHelper;
