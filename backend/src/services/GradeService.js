/**
 * GradeService - Business logic for student grades management
 * Purpose: Single Source of Truth for grade operations
 * Replaces: Direct queries to enrollments table for grades
 * Database: Uses student_grades table (after migration)
 */

const { StudentGrade, Course, Student, Enrollment } = require('../models');
const { Op } = require('sequelize');

class GradeService {
  /**
   * Record or update grades for a student
   * @param {number} studentId - Student ID
   * @param {number} courseId - Course ID  
   * @param {number} semester - Semester (1, 2, or 3)
   * @param {number} year - Academic year (e.g., 2024)
   * @param {object} scores - { midterm: number, final: number }
   * @returns {Promise<{gradeRecord: object, created: boolean}>}
   */
  async recordGrade(studentId, courseId, semester, year, scores) {
    const { midterm = null, final = null } = scores;
    
    // Validate semester
    if (![1, 2, 3].includes(semester)) {
      throw new Error('Semester must be 1, 2, or 3');
    }

    // Validate year
    if (year < 2020 || year > 2100) {
      throw new Error('Year must be between 2020 and 2100');
    }

    // Validate scores (allow null for optional midterm/final)
    if (midterm !== null && (midterm < 0 || midterm > 10)) {
      throw new Error('Midterm score must be between 0 and 10');
    }
    if (final !== null && (final < 0 || final > 10)) {
      throw new Error('Final score must be between 0 and 10');
    }

    // Calculate overall score
    let overall;
    if (midterm !== null && final !== null) {
      // Both scores: 40% midterm + 60% final
      overall = parseFloat(((midterm * 0.4) + (final * 0.6)).toFixed(2));
    } else if (midterm !== null) {
      // Only midterm: use it as overall
      overall = parseFloat(midterm.toFixed(2));
    } else if (final !== null) {
      // Only final: use it as overall
      overall = parseFloat(final.toFixed(2));
    } else {
      throw new Error('At least one score (midterm or final) must be provided');
    }
    
    // Determine letter grade
    const grade = this.calculateLetterGrade(overall);

    // Upsert into student_grades (create or update)
    const [gradeRecord] = await StudentGrade.upsert({
      student_id: studentId,
      course_id: courseId,
      semester,
      year,
      midterm_score: midterm,
      final_score: final,
      overall_score: overall,
      grade
    }, {
      returning: true
    });

    return gradeRecord;
  }

  /**
   * Calculate GPA for a student
   * @param {number} studentId - Student ID
   * @param {number|null} semester - Optional semester filter
   * @param {number|null} year - Optional year filter
   * @returns {Promise<{gpa: number, total_credits: number, completed_courses: number}>}
   */
  async calculateGPA(studentId, semester = null, year = null) {
    const whereClause = { student_id: studentId };
    if (semester) whereClause.semester = semester;
    if (year) whereClause.year = year;

    const grades = await StudentGrade.findAll({
      where: whereClause,
      include: [{
        model: Course,
        as: 'course',
        attributes: ['credits']
      }]
    });

    if (grades.length === 0) {
      // Không có điểm -> GPA = 0
      return { gpa: '0.00', total_credits: 0, completed_courses: 0 };
    }

    // Weighted GPA calculation
    let totalPoints = 0;
    let totalCredits = 0;

    grades.forEach(g => {
      // Sử dụng gpa_score đã được tính sẵn trong database (qua beforeSave hook)
      const gpaScore = parseFloat(g.gpa_score) || 0;
      // Use credits from course table if available, otherwise from student_grades table
      const credits = g.course?.credits || g.credits || 0;
      
      // Chỉ tính các môn có gpa_score hợp lệ và credits > 0
      if (gpaScore > 0 && credits > 0) {
        totalPoints += gpaScore * credits;
        totalCredits += credits;
      }
    });

    const gpa = totalCredits > 0 ? totalPoints / totalCredits : 0;

    return {
      gpa: gpa.toFixed(2),
      total_credits: totalCredits,
      completed_courses: grades.length
    };
  }

  /**
   * Convert numeric score to letter grade
   * @param {number} score - Overall score (0-10)
   * @returns {string} Letter grade (A+, A, B+, etc.)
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
   * Convert letter grade to GPA points (4.0 scale)
   * @param {string} grade - Letter grade
   * @returns {number} GPA points
   */
  gradeToPoints(grade) {
    const gradeMap = {
      'A+': 4.0,
      'A': 3.7,
      'B+': 3.5,
      'B': 3.0,
      'C+': 2.5,
      'C': 2.0,
      'D+': 1.5,
      'D': 1.0,
      'F': 0.0
    };
    return gradeMap[grade] || 0.0;
  }

  /**
   * Get all grades for a student with optional filters
   * @param {number} studentId - Student ID
   * @param {number|null} semester - Optional semester filter
   * @param {number|null} year - Optional year filter
   * @returns {Promise<Array>} Array of grade records
   */
  async getStudentGrades(studentId, semester = null, year = null) {
    const whereClause = { student_id: studentId };
    if (semester) whereClause.semester = semester;
    if (year) whereClause.year = year;

    const grades = await StudentGrade.findAll({
      where: whereClause,
      include: [{
        model: Course,
        as: 'course',
        attributes: ['code', 'name', 'credits']
      }],
      order: [['year', 'DESC'], ['semester', 'DESC']]
    });

    return grades;
  }

  /**
   * Get full transcript for a student
   * Grouped by semester with GPA calculations
   * @param {number} studentId - Student ID
   * @returns {Promise<object>} Transcript with semester breakdown
   */
  async getTranscript(studentId) {
    const grades = await StudentGrade.findAll({
      where: { student_id: studentId },
      include: [{
        model: Course,
        as: 'course',
        attributes: ['course_code', 'course_name', 'credits']
      }],
      order: [['year', 'ASC'], ['semester', 'ASC']]
    });

    // Group by semester
    const transcript = {};
    grades.forEach(g => {
      const key = `${g.year}-HK${g.semester}`;
      if (!transcript[key]) {
        transcript[key] = { courses: [], semester_gpa: 0 };
      }
      transcript[key].courses.push({
        course_code: g.course.course_code,
        course_name: g.course.course_name,
        credits: g.course.credits,
        midterm: parseFloat(g.midterm_score),
        final: parseFloat(g.final_score),
        overall: parseFloat(g.overall_score),
        grade: g.grade
      });
    });

    // Calculate semester GPAs
    const semesterArray = [];
    for (const [key, data] of Object.entries(transcript)) {
      const [year, semesterStr] = key.split('-');
      const semester = parseInt(semesterStr.replace('HK', ''));
      const { gpa, total_credits } = await this.calculateGPA(studentId, semester, parseInt(year));
      
      semesterArray.push({
        semester,
        year: parseInt(year),
        courses: data.courses,
        semester_gpa: gpa,
        total_credits
      });
    }

    return semesterArray;
  }

  /**
   * Get grades for a specific course across all students
   * Useful for instructor analytics
   * @param {number} courseId - Course ID
   * @param {number} semester - Semester
   * @param {number} year - Year
   * @returns {Promise<Array>} Grade distribution
   */
  async getCourseGrades(courseId, semester = null, year = null) {
    const whereClause = { course_id: courseId };
    if (semester) whereClause.semester = semester;
    if (year) whereClause.year = year;

    const grades = await StudentGrade.findAll({
      where: whereClause,
      include: [{
        model: Student,
        as: 'student',
        attributes: ['student_code', 'full_name']
      }],
      order: [['overall_score', 'DESC']]
    });

    // Calculate statistics
    const scores = grades.map(g => parseFloat(g.overall_score));
    const passedCount = grades.filter(g => g.grade !== 'F').length;
    const passRate = grades.length > 0 
      ? parseFloat(((passedCount / grades.length) * 100).toFixed(2))
      : 0;

    const stats = {
      total_students: grades.length,
      average_score: scores.length > 0 
        ? parseFloat((scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(2))
        : 0,
      highest_score: scores.length > 0 ? Math.max(...scores) : 0,
      lowest_score: scores.length > 0 ? Math.min(...scores) : 0,
      pass_rate: passRate,
      grade_distribution: this.calculateGradeDistribution(grades)
    };

    return {
      students: grades,
      statistics: stats
    };
  }

  /**
   * Calculate grade distribution (how many A+, A, B+, etc.)
   * @param {Array} grades - Array of grade records
   * @returns {object} Distribution object
   */
  calculateGradeDistribution(grades) {
    const distribution = {
      'A+': 0, 'A': 0, 'B+': 0, 'B': 0,
      'C+': 0, 'C': 0, 'D+': 0, 'D': 0, 'F': 0
    };

    grades.forEach(g => {
      if (distribution.hasOwnProperty(g.grade)) {
        distribution[g.grade]++;
      }
    });

    return distribution;
  }

  /**
   * Get students at risk (GPA < 2.0 or failing grades)
   * @param {number} semester - Current semester
   * @param {number} year - Current year
   * @returns {Promise<Array>} List of at-risk students
   */
  async getAtRiskStudents(semester = null, year = null) {
    let lowGPAStudents = [];
    
    if (semester && year) {
      // Find students with F grades this semester
      const failingGrades = await StudentGrade.findAll({
        where: {
          semester,
          year,
          grade: 'F'
        },
        include: [{
          model: Student,
          as: 'student',
          attributes: ['id', 'student_code', 'full_name', 'email', 'gpa']
        }, {
          model: Course,
          as: 'course',
          attributes: ['course_name']
        }]
      });

      // Find students with low GPA
      lowGPAStudents = await Student.findAll({
        where: {
          gpa: {
            [Op.lt]: 2.0,
            [Op.gt]: 0
          }
        },
        attributes: ['id', 'student_code', 'full_name', 'email', 'gpa']
      });

      return {
        failing_this_semester: failingGrades,
        low_gpa_overall: lowGPAStudents
      };
    } else {
      // Only low GPA students
      lowGPAStudents = await Student.findAll({
        where: {
          gpa: {
            [Op.lt]: 2.0,
            [Op.gt]: 0
          }
        },
        attributes: ['id', 'student_code', 'full_name', 'gpa']
      });

      // Enrich with failed courses count
      const enrichedStudents = [];
      for (const student of lowGPAStudents) {
        const failedCount = await StudentGrade.count({
          where: {
            student_id: student.id,
            grade: 'F'
          }
        });

        enrichedStudents.push({
          id: student.id,
          student_code: student.student_code,
          full_name: student.full_name,
          current_gpa: student.gpa,
          failed_courses: failedCount
        });
      }

      return enrichedStudents;
    }
  }

  /**
   * Update GPA for a specific student in students table
   * Called after grade changes to keep GPA synchronized
   * @param {number} studentId - Student ID
   * @returns {Promise<{gpa: number, updated: boolean}>}
   */
  async updateStudentGPA(studentId) {
    const { gpa, total_credits, completed_courses } = await this.calculateGPA(studentId);
    
    // Only update GPA field (total_credits doesn't exist in students table)
    await Student.update(
      { gpa: parseFloat(gpa) },
      { where: { id: studentId } }
    );

    return {
      gpa: parseFloat(gpa),
      total_credits,
      completed_courses,
      updated: true
    };
  }

  /**
   * Batch update GPAs for all students
   * Should be run after grade entry period ends each semester
   * @returns {Promise<number>} Number of students updated
   */
  async updateAllStudentGPAs() {
    const students = await Student.findAll({
      attributes: ['id']
    });

    let updatedCount = 0;

    for (const student of students) {
      await this.updateStudentGPA(student.id);
      updatedCount++;
    }

    return updatedCount;
  }
}

module.exports = new GradeService();
