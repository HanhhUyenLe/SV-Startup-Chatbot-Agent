/**
 * Migration: Create student_grades table
 * Created: 2025-01-14
 * 
 * Tạo bảng student_grades để lưu điểm số sinh viên
 * Cho phép Admin nhập/cập nhật điểm và Student xem điểm real-time
 */

'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('student_grades', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true
      },
      student_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'students',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
        comment: 'ID sinh viên'
      },
      course_id: {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: {
          model: 'courses',
          key: 'id'
        },
        onUpdate: 'SET NULL',
        onDelete: 'SET NULL',
        comment: 'ID môn học'
      },
      course_code: {
        type: Sequelize.STRING(20),
        allowNull: false,
        comment: 'Mã môn học'
      },
      course_name: {
        type: Sequelize.STRING(255),
        allowNull: false,
        comment: 'Tên môn học'
      },
      semester: {
        type: Sequelize.STRING(20),
        allowNull: false,
        comment: 'Kỳ học'
      },
      credits: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 3,
        comment: 'Số tín chỉ'
      },
      attendance_score: {
        type: Sequelize.DECIMAL(5, 2),
        allowNull: true,
        comment: 'Điểm chuyên cần (10%)'
      },
      midterm_score: {
        type: Sequelize.DECIMAL(5, 2),
        allowNull: true,
        comment: 'Điểm giữa kỳ (30%)'
      },
      final_score: {
        type: Sequelize.DECIMAL(5, 2),
        allowNull: true,
        comment: 'Điểm cuối kỳ (60%)'
      },
      total_score: {
        type: Sequelize.DECIMAL(5, 2),
        allowNull: true,
        comment: 'Điểm tổng'
      },
      grade: {
        type: Sequelize.ENUM('A+', 'A', 'B+', 'B', 'C+', 'C', 'D+', 'D', 'F'),
        allowNull: true,
        comment: 'Xếp loại chữ'
      },
      gpa_score: {
        type: Sequelize.DECIMAL(3, 2),
        allowNull: true,
        comment: 'Điểm GPA (0-4.0)'
      },
      status: {
        type: Sequelize.ENUM('passed', 'failed', 'in_progress', 'incomplete'),
        allowNull: false,
        defaultValue: 'in_progress',
        comment: 'Trạng thái'
      },
      notes: {
        type: Sequelize.TEXT,
        allowNull: true,
        comment: 'Ghi chú'
      },
      updated_by: {
        type: Sequelize.INTEGER,
        allowNull: true,
        comment: 'ID người cập nhật'
      },
      grade_date: {
        type: Sequelize.DATE,
        allowNull: true,
        comment: 'Ngày nhập điểm'
      },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.NOW
      },
      updated_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.NOW
      }
    });

    // Add indexes
    await queryInterface.addIndex('student_grades', ['student_id'], {
      name: 'idx_student_id'
    });

    await queryInterface.addIndex('student_grades', ['course_code'], {
      name: 'idx_course_code'
    });

    await queryInterface.addIndex('student_grades', ['semester'], {
      name: 'idx_semester'
    });

    await queryInterface.addIndex('student_grades', ['student_id', 'semester'], {
      name: 'idx_student_semester'
    });

    await queryInterface.addIndex('student_grades', ['student_id', 'course_code', 'semester'], {
      name: 'unique_student_course_semester',
      unique: true
    });

    // Insert sample grades for testing
    await queryInterface.bulkInsert('student_grades', [
      {
        student_id: 1, // Assuming student ID 1 exists
        course_code: 'IT101',
        course_name: 'Lập trình hướng đối tượng',
        semester: 'HK1-2024-2025',
        credits: 3,
        attendance_score: 9.0,
        midterm_score: 8.5,
        final_score: 8.0,
        total_score: 8.25,
        grade: 'B+',
        gpa_score: 3.5,
        status: 'passed',
        grade_date: new Date(),
        created_at: new Date(),
        updated_at: new Date()
      },
      {
        student_id: 1,
        course_code: 'IT102',
        course_name: 'Cấu trúc dữ liệu và giải thuật',
        semester: 'HK1-2024-2025',
        credits: 4,
        attendance_score: 10.0,
        midterm_score: 9.0,
        final_score: 9.5,
        total_score: 9.4,
        grade: 'A+',
        gpa_score: 4.0,
        status: 'passed',
        grade_date: new Date(),
        created_at: new Date(),
        updated_at: new Date()
      },
      {
        student_id: 1,
        course_code: 'MATH201',
        course_name: 'Toán rời rạc',
        semester: 'HK1-2024-2025',
        credits: 3,
        attendance_score: 8.0,
        midterm_score: 7.5,
        final_score: 7.0,
        total_score: 7.25,
        grade: 'B',
        gpa_score: 3.0,
        status: 'passed',
        grade_date: new Date(),
        created_at: new Date(),
        updated_at: new Date()
      },
      {
        student_id: 1,
        course_code: 'ENG301',
        course_name: 'Tiếng Anh chuyên ngành',
        semester: 'HK1-2024-2025',
        credits: 2,
        attendance_score: 9.5,
        midterm_score: 8.0,
        final_score: 8.5,
        total_score: 8.45,
        grade: 'A',
        gpa_score: 3.7,
        status: 'passed',
        grade_date: new Date(),
        created_at: new Date(),
        updated_at: new Date()
      },
      {
        student_id: 1,
        course_code: 'IT201',
        course_name: 'Machine Learning',
        semester: 'HK2-2024-2025',
        credits: 3,
        attendance_score: 8.5,
        midterm_score: null,
        final_score: null,
        total_score: null,
        grade: null,
        gpa_score: null,
        status: 'in_progress',
        notes: 'Chưa có điểm thi',
        grade_date: null,
        created_at: new Date(),
        updated_at: new Date()
      }
    ]);
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('student_grades');
  }
};
