/**
 * Student Grade Model
 * Bảng: student_grades
 * 
 * Lưu trữ điểm số của sinh viên theo từng môn học
 * Model này cho phép Admin cập nhật điểm và Student xem điểm real-time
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
    comment: 'ID sinh viên'
  },
  course_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'courses',
      key: 'id'
    },
    comment: 'ID môn học'
  },
  course_code: {
    type: DataTypes.STRING(20),
    allowNull: false,
    comment: 'Mã môn học (IT101, MATH201...)'
  },
  course_name: {
    type: DataTypes.STRING(255),
    allowNull: false,
    comment: 'Tên môn học'
  },
  semester: {
    type: DataTypes.STRING(20),
    allowNull: false,
    comment: 'Kỳ học (HK1-2024-2025, HK2-2024-2025...)'
  },
  credits: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 3,
    comment: 'Số tín chỉ'
  },
  // Điểm thành phần
  attendance_score: {
    type: DataTypes.DECIMAL(5, 2),
    allowNull: true,
    comment: 'Điểm chuyên cần (10%)'
  },
  midterm_score: {
    type: DataTypes.DECIMAL(5, 2),
    allowNull: true,
    comment: 'Điểm giữa kỳ (30%)'
  },
  final_score: {
    type: DataTypes.DECIMAL(5, 2),
    allowNull: true,
    comment: 'Điểm cuối kỳ (60%)'
  },
  // Điểm tổng kết
  total_score: {
    type: DataTypes.DECIMAL(5, 2),
    allowNull: true,
    comment: 'Điểm tổng (0-10)'
  },
  // Xếp loại chữ
  grade: {
    type: DataTypes.ENUM('A+', 'A', 'B+', 'B', 'C+', 'C', 'D+', 'D', 'F'),
    allowNull: true,
    comment: 'Xếp loại điểm chữ'
  },
  // Điểm hệ 4
  gpa_score: {
    type: DataTypes.DECIMAL(3, 2),
    allowNull: true,
    comment: 'Điểm GPA (0-4.0)'
  },
  // Trạng thái
  status: {
    type: DataTypes.ENUM('passed', 'failed', 'in_progress', 'incomplete'),
    allowNull: false,
    defaultValue: 'in_progress',
    comment: 'Trạng thái môn học'
  },
  // Ghi chú
  notes: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: 'Ghi chú của giảng viên'
  },
  // Người nhập/cập nhật
  updated_by: {
    type: DataTypes.INTEGER,
    allowNull: true,
    comment: 'ID admin/giảng viên cập nhật điểm'
  },
  // Thời gian nhập điểm
  grade_date: {
    type: DataTypes.DATE,
    allowNull: true,
    comment: 'Ngày nhập điểm'
  }
}, {
  tableName: 'student_grades',
  timestamps: true,
  underscored: true,
  indexes: [
    {
      name: 'idx_student_id',
      fields: ['student_id']
    },
    {
      name: 'idx_course_code',
      fields: ['course_code']
    },
    {
      name: 'idx_semester',
      fields: ['semester']
    },
    {
      name: 'idx_student_semester',
      fields: ['student_id', 'semester']
    },
    {
      unique: true,
      name: 'unique_student_course_semester',
      fields: ['student_id', 'course_code', 'semester']
    }
  ],
  hooks: {
    // Tự động tính điểm tổng kết và xếp loại
    beforeSave: (grade, options) => {
      // Tính điểm tổng (nếu có đủ điểm thành phần)
      if (grade.attendance_score !== null && 
          grade.midterm_score !== null && 
          grade.final_score !== null) {
        
        const total = (
          parseFloat(grade.attendance_score) * 0.1 +
          parseFloat(grade.midterm_score) * 0.3 +
          parseFloat(grade.final_score) * 0.6
        );
        grade.total_score = parseFloat(total.toFixed(2));

        // Xếp loại chữ
        if (total >= 9.0) grade.grade = 'A+';
        else if (total >= 8.5) grade.grade = 'A';
        else if (total >= 8.0) grade.grade = 'B+';
        else if (total >= 7.0) grade.grade = 'B';
        else if (total >= 6.5) grade.grade = 'C+';
        else if (total >= 5.5) grade.grade = 'C';
        else if (total >= 5.0) grade.grade = 'D+';
        else if (total >= 4.0) grade.grade = 'D';
        else grade.grade = 'F';

        // Điểm GPA (hệ 4.0)
        const gradeToGPA = {
          'A+': 4.0, 'A': 3.7, 'B+': 3.5, 'B': 3.0,
          'C+': 2.5, 'C': 2.0, 'D+': 1.5, 'D': 1.0, 'F': 0.0
        };
        grade.gpa_score = gradeToGPA[grade.grade];

        // Trạng thái
        grade.status = total >= 4.0 ? 'passed' : 'failed';
      }
    },
    
    // Tự động cập nhật GPA của student sau khi lưu điểm
    afterSave: async (grade, options) => {
      try {
        // Import GradeService inside hook to avoid circular dependency
        const GradeService = require('../services/GradeService');
        await GradeService.updateStudentGPA(grade.student_id);
      } catch (error) {
        console.error('Error updating student GPA after save:', error);
      }
    },
    
    // Tự động cập nhật GPA của student sau khi xóa điểm
    afterDestroy: async (grade, options) => {
      try {
        const GradeService = require('../services/GradeService');
        await GradeService.updateStudentGPA(grade.student_id);
      } catch (error) {
        console.error('Error updating student GPA after destroy:', error);
      }
    }
  }
});

module.exports = StudentGrade;
