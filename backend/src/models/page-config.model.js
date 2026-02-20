const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

/**
 * PageConfig Model - Quản lý trạng thái bật/tắt các trang trong hệ thống
 * 
 * Cho phép admin bật/tắt các trang/chức năng để kiểm soát quyền truy cập
 */
const PageConfig = sequelize.define(
  'PageConfig',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    page_key: {
      type: DataTypes.STRING(100),
      allowNull: false,
      unique: true,
      comment: 'Unique identifier for the page (e.g., admin_students, admin_courses)',
    },
    page_name: {
      type: DataTypes.STRING(255),
      allowNull: false,
      comment: 'Display name of the page',
    },
    page_route: {
      type: DataTypes.STRING(255),
      allowNull: true,
      comment: 'Route path of the page',
    },
    page_category: {
      type: DataTypes.ENUM('admin', 'instructor', 'student', 'public'),
      allowNull: false,
      defaultValue: 'admin',
      comment: 'Category/section this page belongs to',
    },
    is_enabled: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
      comment: 'Whether this page is enabled (true) or disabled (false)',
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
      comment: 'Description of what this page does',
    },
    icon: {
      type: DataTypes.STRING(50),
      allowNull: true,
      comment: 'Material icon name',
    },
    display_order: {
      type: DataTypes.INTEGER,
      allowNull: true,
      defaultValue: 0,
      comment: 'Order for displaying in menus',
    },
    created_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
      field: 'created_at',
    },
    updated_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
      field: 'updated_at',
    },
  },
  {
    tableName: 'page_configs',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    indexes: [
      {
        unique: true,
        fields: ['page_key'],
      },
      {
        fields: ['page_category'],
      },
      {
        fields: ['is_enabled'],
      },
    ],
  }
);

module.exports = PageConfig;
