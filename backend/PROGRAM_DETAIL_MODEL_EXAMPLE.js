// Sequelize Model cho bảng program_details
// File: backend/src/models/programDetail.model.js

const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const ProgramDetail = sequelize.define('ProgramDetail', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  major_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'majors',
      key: 'id'
    }
  },
  major_code: {
    type: DataTypes.STRING(20),
    allowNull: false,
    unique: true
  },
  major_name: {
    type: DataTypes.STRING(255),
    allowNull: false
  },
  
  // Thông tin cơ bản
  faculty_name: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  faculty_phone: {
    type: DataTypes.STRING(20),
    allowNull: true
  },
  faculty_website: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  degree_type: {
    type: DataTypes.STRING(50),
    allowNull: true
  },
  duration: {
    type: DataTypes.STRING(50),
    allowNull: true
  },
  campus_location: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  tuition_fee: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  
  // Nội dung chi tiết
  introduction: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  program_description: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  specializations: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: 'JSON array of specializations'
  },
  career_opportunities: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  learning_environment: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  
  // Xét tuyển
  admission_methods: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  admission_criteria: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  
  // Media
  images: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: 'JSON array of image URLs'
  },
  videos: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: 'JSON array of video URLs'
  },
  
  // Metadata
  status: {
    type: DataTypes.ENUM('active', 'inactive', 'draft'),
    defaultValue: 'active'
  },
  views_count: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  created_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  },
  updated_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
}, {
  tableName: 'program_details',
  timestamps: true,
  underscored: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});

// Associations
ProgramDetail.associate = (models) => {
  ProgramDetail.belongsTo(models.Major, {
    foreignKey: 'major_id',
    as: 'major'
  });
};

module.exports = ProgramDetail;
