/**
 * Migration: Create library_resources table
 * Created: 2025-01-14
 * 
 * Tạo bảng library_resources để lưu trữ tài liệu thư viện số
 */

'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('library_resources', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true
      },
      title: {
        type: Sequelize.STRING(255),
        allowNull: false,
        comment: 'Tên tài liệu'
      },
      description: {
        type: Sequelize.TEXT,
        allowNull: true,
        comment: 'Mô tả tài liệu'
      },
      category: {
        type: Sequelize.ENUM(
          'course_material',
          'exam',
          'video',
          'ebook',
          'lab_manual'
        ),
        allowNull: false,
        defaultValue: 'course_material',
        comment: 'Loại tài liệu'
      },
      file_type: {
        type: Sequelize.STRING(20),
        allowNull: false,
        comment: 'Định dạng file (pdf, docx, mp4...)'
      },
      file_url: {
        type: Sequelize.STRING(500),
        allowNull: false,
        comment: 'Đường dẫn file'
      },
      file_size: {
        type: Sequelize.BIGINT,
        allowNull: false,
        defaultValue: 0,
        comment: 'Kích thước file (bytes)'
      },
      course_code: {
        type: Sequelize.STRING(20),
        allowNull: true,
        comment: 'Mã môn học liên quan'
      },
      course_name: {
        type: Sequelize.STRING(255),
        allowNull: true,
        comment: 'Tên môn học'
      },
      semester: {
        type: Sequelize.STRING(20),
        allowNull: true,
        comment: 'Kỳ học (HK1, HK2...)'
      },
      upload_date: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.NOW,
        comment: 'Ngày upload'
      },
      download_count: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 0,
        comment: 'Số lượt tải xuống'
      },
      tags: {
        type: Sequelize.JSON,
        allowNull: true,
        comment: 'Tags (array JSON)'
      },
      uploaded_by: {
        type: Sequelize.INTEGER,
        allowNull: true,
        comment: 'ID người upload (admin/giảng viên)'
      },
      is_active: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: true,
        comment: 'Trạng thái hoạt động'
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
    await queryInterface.addIndex('library_resources', ['category'], {
      name: 'idx_category'
    });

    await queryInterface.addIndex('library_resources', ['course_code'], {
      name: 'idx_course_code'
    });

    await queryInterface.addIndex('library_resources', ['semester'], {
      name: 'idx_semester'
    });

    await queryInterface.addIndex('library_resources', ['is_active'], {
      name: 'idx_is_active'
    });

    // Insert sample data
    await queryInterface.bulkInsert('library_resources', [
      {
        title: 'Giáo trình Lập trình hướng đối tượng',
        description: 'Tài liệu chi tiết về OOP với Java',
        category: 'course_material',
        file_type: 'pdf',
        file_url: 'uploads/library/oop_textbook.pdf',
        file_size: 5242880, // 5MB
        course_code: 'IT101',
        course_name: 'Lập trình hướng đối tượng',
        semester: 'HK1-2024-2025',
        upload_date: new Date(),
        download_count: 45,
        tags: JSON.stringify(['Java', 'OOP', 'Programming']),
        is_active: true,
        created_at: new Date(),
        updated_at: new Date()
      },
      {
        title: 'Đề thi giữa kỳ - Cấu trúc dữ liệu và giải thuật',
        description: 'Đề thi mẫu kèm đáp án chi tiết',
        category: 'exam',
        file_type: 'pdf',
        file_url: 'uploads/library/dsa_midterm_exam.pdf',
        file_size: 1048576, // 1MB
        course_code: 'IT102',
        course_name: 'Cấu trúc dữ liệu và giải thuật',
        semester: 'HK1-2024-2025',
        upload_date: new Date(),
        download_count: 89,
        tags: JSON.stringify(['Data Structures', 'Algorithms', 'Exam']),
        is_active: true,
        created_at: new Date(),
        updated_at: new Date()
      },
      {
        title: 'Video bài giảng: Giới thiệu về Machine Learning',
        description: 'Bài giảng đầu tiên trong khóa học ML',
        category: 'video',
        file_type: 'mp4',
        file_url: 'uploads/library/ml_intro_lecture.mp4',
        file_size: 104857600, // 100MB
        course_code: 'IT201',
        course_name: 'Machine Learning',
        semester: 'HK2-2024-2025',
        upload_date: new Date(),
        download_count: 67,
        tags: JSON.stringify(['Machine Learning', 'AI', 'Video']),
        is_active: true,
        created_at: new Date(),
        updated_at: new Date()
      },
      {
        title: 'Clean Code - Robert C. Martin',
        description: 'Sách về cách viết code sạch và dễ bảo trì',
        category: 'ebook',
        file_type: 'pdf',
        file_url: 'uploads/library/clean_code_ebook.pdf',
        file_size: 10485760, // 10MB
        course_code: null,
        course_name: null,
        semester: null,
        upload_date: new Date(),
        download_count: 123,
        tags: JSON.stringify(['Clean Code', 'Best Practices', 'Software Engineering']),
        is_active: true,
        created_at: new Date(),
        updated_at: new Date()
      },
      {
        title: 'Hướng dẫn thực hành Lab 1 - Mạng máy tính',
        description: 'Bài thực hành cấu hình router và switch',
        category: 'lab_manual',
        file_type: 'pdf',
        file_url: 'uploads/library/network_lab1_manual.pdf',
        file_size: 2097152, // 2MB
        course_code: 'IT301',
        course_name: 'Mạng máy tính',
        semester: 'HK1-2024-2025',
        upload_date: new Date(),
        download_count: 34,
        tags: JSON.stringify(['Networking', 'Lab', 'Cisco']),
        is_active: true,
        created_at: new Date(),
        updated_at: new Date()
      }
    ]);
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('library_resources');
  }
};
