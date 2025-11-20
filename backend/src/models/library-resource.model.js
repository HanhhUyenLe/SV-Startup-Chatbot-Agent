/**
 * Library Resource Model
 * Bảng: library_resources
 * 
 * Lưu trữ tài liệu số trong thư viện (tài liệu môn học, đề thi, video...)
 */

const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const LibraryResource = sequelize.define('LibraryResource', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  title: {
    type: DataTypes.STRING(255),
    allowNull: false,
    comment: 'Tên tài liệu'
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: 'Mô tả tài liệu'
  },
  category: {
    type: DataTypes.ENUM(
      'course_material',  // Tài liệu môn học
      'exam',             // Đề thi
      'video',            // Video bài giảng
      'ebook',            // Sách điện tử
      'lab_manual'        // Tài liệu thực hành
    ),
    allowNull: false,
    defaultValue: 'course_material',
    comment: 'Loại tài liệu'
  },
  file_type: {
    type: DataTypes.STRING(20),
    allowNull: false,
    comment: 'Định dạng file (pdf, docx, mp4...)'
  },
  file_url: {
    type: DataTypes.STRING(500),
    allowNull: false,
    comment: 'Đường dẫn file'
  },
  file_size: {
    type: DataTypes.BIGINT,
    allowNull: false,
    defaultValue: 0,
    comment: 'Kích thước file (bytes)'
  },
  course_code: {
    type: DataTypes.STRING(20),
    allowNull: true,
    comment: 'Mã môn học liên quan'
  },
  course_name: {
    type: DataTypes.STRING(255),
    allowNull: true,
    comment: 'Tên môn học'
  },
  major_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'majors',
      key: 'id'
    },
    onDelete: 'SET NULL',
    onUpdate: 'CASCADE',
    comment: 'Ngành học liên quan (để lọc tài liệu theo ngành)'
  },
  semester: {
    type: DataTypes.STRING(20),
    allowNull: true,
    comment: 'Kỳ học (HK1, HK2...)'
  },
  upload_date: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW,
    comment: 'Ngày upload'
  },
  download_count: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
    comment: 'Số lượt tải xuống'
  },
  tags: {
    type: DataTypes.JSON,
    allowNull: true,
    comment: 'Tags (array JSON)'
  },
  uploaded_by: {
    type: DataTypes.INTEGER,
    allowNull: true,
    comment: 'ID người upload (admin/giảng viên)'
  },
  is_active: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: true,
    comment: 'Trạng thái hoạt động'
  }
}, {
  tableName: 'library_resources',
  timestamps: true,
  underscored: true,
  indexes: [
    {
      name: 'idx_category',
      fields: ['category']
    },
    {
      name: 'idx_course_code',
      fields: ['course_code']
    },
    // TODO: Uncomment after running migration
    // {
    //   name: 'idx_major_id',
    //   fields: ['major_id']
    // },
    {
      name: 'idx_semester',
      fields: ['semester']
    },
    {
      name: 'idx_is_active',
      fields: ['is_active']
    }
  ]
});

module.exports = LibraryResource;
