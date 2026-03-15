/**
 * UPDATED Student Grade Model (Post-Migration)
 * Purpose: Single Source of Truth for student grades
 * Database: student_grades table
 * Changes from old model:
 * - semester: STRING → TINYINT (1, 2, 3)
 * - year: NEW field (SMALLINT) separating from semester
 * - Removed: course_code, course_name (use FK to courses table)
 * - Removed: attendance_score (separate attendance system)
 * - Simplified: midterm_score, final_score, overall_score, grade
 */

const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const StudentGrade = sequelize.define('StudentGrade', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  student_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'students',
      key: 'id'
    },
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE',
    comment: 'ID sinh viên'
  },
  course_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'courses',
      key: 'id'
    },
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE',
    comment: 'ID môn học'
  },
  semester: {
    type: DataTypes.TINYINT,  // ✅ CHANGED: VARCHAR → TINYINT
    allowNull: false,
    comment: 'Học kỳ (1=HK1, 2=HK2, 3=HK3)',
    validate: {
      min: 1,
      max: 3
    }
  },
  year: {
    type: DataTypes.SMALLINT,  // ✅ NEW FIELD
    allowNull: false,
    comment: 'Năm học (2024, 2025...)',
    validate: {
      min: 2020,
      max: 2100
    }
  },
  // Điểm giữa kỳ
  midterm_score: {
    type: DataTypes.DECIMAL(3, 2),  // ✅ CHANGED: (5,2) → (3,2)
    allowNull: true,
    comment: 'Điểm giữa kỳ (0.00-10.00)',
    validate: {
      min: 0,
      max: 10
    }
  },
  // Điểm cuối kỳ
  final_score: {
    type: DataTypes.DECIMAL(3, 2),  // ✅ CHANGED: (5,2) → (3,2)
    allowNull: true,
    comment: 'Điểm cuối kỳ (0.00-10.00)',
    validate: {
      min: 0,
      max: 10
    }
  },
  // Điểm tổng kết (40% midterm + 60% final)
  overall_score: {
    type: DataTypes.DECIMAL(3, 2),  // ✅ CHANGED: (5,2) → (3,2)
    allowNull: true,
    comment: 'Điểm tổng kết (0.00-10.00)',
    validate: {
      min: 0,
      max: 10
    }
  },
  // Xếp loại chữ
  grade: {
    type: DataTypes.STRING(5),  // ✅ SIMPLIFIED: ENUM → STRING
    allowNull: true,
    comment: 'Điểm chữ (A+, A, B+, B, C+, C, D+, D, F)',
    validate: {
      isIn: [['A+', 'A', 'B+', 'B', 'C+', 'C', 'D+', 'D', 'F']]
    }
  }
}, {
  tableName: 'student_grades',
  timestamps: true,
  underscored: false,  // Use createdAt, updatedAt (not created_at, updated_at)
  indexes: [
    {
      name: 'idx_student_grades_student',
      fields: ['student_id']
    },
    {
      name: 'idx_student_grades_course',
      fields: ['course_id']
    },
    {
      name: 'idx_student_grades_semester',
      fields: ['semester', 'year']
    },
    {
      // ✅ UNIQUE constraint to prevent duplicate grades
      unique: true,
      name: 'idx_student_grades_unique',
      fields: ['student_id', 'course_id', 'semester', 'year']
    },
    {
      // ✅ Composite index for common queries
      name: 'idx_student_grades_student_year',
      fields: ['student_id', 'year', 'semester']
    },
    {
      name: 'idx_student_grades_course_year',
      fields: ['course_id', 'year', 'semester']
    }
  ],
  hooks: {
    /**
     * Auto-calculate overall_score and grade before saving
     */
    beforeSave: (gradeRecord, options) => {
      // Only calculate if both midterm and final scores exist
      if (gradeRecord.midterm_score !== null && gradeRecord.final_score !== null) {
        // Calculate overall_score (40% midterm + 60% final)
        const midterm = parseFloat(gradeRecord.midterm_score);
        const final = parseFloat(gradeRecord.final_score);
        const overall = (midterm * 0.4) + (final * 0.6);
        gradeRecord.overall_score = parseFloat(overall.toFixed(2));

        // Calculate letter grade
        if (overall >= 9.0) gradeRecord.grade = 'A+';
        else if (overall >= 8.5) gradeRecord.grade = 'A';
        else if (overall >= 8.0) gradeRecord.grade = 'B+';
        else if (overall >= 7.0) gradeRecord.grade = 'B';
        else if (overall >= 6.5) gradeRecord.grade = 'C+';
        else if (overall >= 5.5) gradeRecord.grade = 'C';
        else if (overall >= 5.0) gradeRecord.grade = 'D+';
        else if (overall >= 4.0) gradeRecord.grade = 'D';
        else gradeRecord.grade = 'F';
      }
    }
  }
});

// ========================================
// ASSOCIATIONS
// ========================================

StudentGrade.associate = (models) => {
  // ✅ FK to Student table
  StudentGrade.belongsTo(models.Student, {
    foreignKey: 'student_id',
    as: 'student',
    onDelete: 'CASCADE'
  });

  // ✅ FK to Course table
  StudentGrade.belongsTo(models.Course, {
    foreignKey: 'course_id',
    as: 'course',
    onDelete: 'CASCADE'
  });
};

// ========================================
// INSTANCE METHODS
// ========================================

/**
 * Get semester display string
 * @returns {string} "HK1", "HK2", or "HK3"
 */
StudentGrade.prototype.getSemesterDisplay = function() {
  return `HK${this.semester}`;
};

/**
 * Check if student passed the course
 * @returns {boolean}
 */
StudentGrade.prototype.isPassed = function() {
  return this.overall_score !== null && this.overall_score >= 4.0;
};

/**
 * Get grade color for UI display
 * @returns {string} Color code
 */
StudentGrade.prototype.getGradeColor = function() {
  if (['A+', 'A'].includes(this.grade)) return 'success';
  if (['B+', 'B'].includes(this.grade)) return 'primary';
  if (['C+', 'C'].includes(this.grade)) return 'warning';
  return 'danger';
};

// ========================================
// CLASS METHODS
// ========================================

/**
 * Get all grades for a student
 * @param {number} studentId
 * @param {object} options - { semester, year }
 * @returns {Promise<Array>}
 */
StudentGrade.getStudentGrades = async function(studentId, options = {}) {
  const where = { student_id: studentId };
  if (options.semester) where.semester = options.semester;
  if (options.year) where.year = options.year;

  return await this.findAll({
    where,
    include: [{
      model: sequelize.models.Course,
      as: 'course',
      attributes: ['course_code', 'course_name', 'credits']
    }],
    order: [['year', 'DESC'], ['semester', 'DESC']]
  });
};

/**
 * Get all grades for a course
 * @param {number} courseId
 * @param {number} semester
 * @param {number} year
 * @returns {Promise<Array>}
 */
StudentGrade.getCourseGrades = async function(courseId, semester, year) {
  return await this.findAll({
    where: { course_id: courseId, semester, year },
    include: [{
      model: sequelize.models.Student,
      as: 'student',
      attributes: ['student_code', 'full_name', 'email']
    }],
    order: [['overall_score', 'DESC']]
  });
};

module.exports = StudentGrade;
