const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../config/database');
const User = require('./user.model');
const Major = require('./major.model');

/**
 * Student Model
 * Extends user with student-specific information
 */
class Student extends Model {}

Student.init(
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    user_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      unique: true,
      references: {
        model: 'users',
        key: 'id'
      },
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE'
    },
    student_code: {
      type: DataTypes.STRING(20),
      allowNull: false,
      unique: true,
      validate: {
        notEmpty: {
          msg: 'Student code is required'
        },
        len: {
          args: [5, 20],
          msg: 'Student code must be between 5 and 20 characters'
        }
      }
    },
    major_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'majors',
        key: 'id'
      },
      onDelete: 'SET NULL',
      onUpdate: 'CASCADE'
    },
    phone: {
      type: DataTypes.STRING(20),
      allowNull: true,
      validate: {
        is: {
          args: /^[0-9+\-\s()]+$/,
          msg: 'Invalid phone number format'
        }
      }
    },
    address: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    date_of_birth: {
      type: DataTypes.DATEONLY,
      allowNull: true,
      validate: {
        isDate: {
          msg: 'Invalid date format'
        },
        isBefore: {
          args: new Date().toISOString().split('T')[0],
          msg: 'Date of birth must be in the past'
        }
      }
    },
    gender: {
      type: DataTypes.ENUM('male', 'female', 'other'),
      allowNull: true
    },
    status: {
      type: DataTypes.ENUM('active', 'inactive', 'graduated', 'suspended'),
      defaultValue: 'active',
      validate: {
        isIn: {
          args: [['active', 'inactive', 'graduated', 'suspended']],
          msg: 'Invalid student status'
        }
      }
    },
    photo_url: {
      type: DataTypes.STRING(500),
      allowNull: true,
      comment: 'URL to student photo'
    },
    gpa: {
      type: DataTypes.DECIMAL(3, 2),
      allowNull: true,
      validate: {
        min: {
          args: [0],
          msg: 'GPA must be between 0 and 4'
        },
        max: {
          args: [4],
          msg: 'GPA must be between 0 and 4'
        }
      }
    },
    enrollment_year: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: () => new Date().getFullYear(),
      validate: {
        isInt: {
          msg: 'Enrollment year must be an integer'
        },
        min: {
          args: [2000],
          msg: 'Invalid enrollment year'
        },
        max: {
          args: [new Date().getFullYear() + 1],
          msg: 'Enrollment year cannot be in the future'
        }
      }
    },
    created_at: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    },
    updated_at: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    }
  },
  {
    sequelize,
    tableName: 'students',
    timestamps: true,
    underscored: true
  }
);

// Define associations
Student.belongsTo(User, {
  foreignKey: 'user_id',
  as: 'user'
});

User.hasOne(Student, {
  foreignKey: 'user_id',
  as: 'student'
});

// Define association with Major
Student.belongsTo(Major, {
  foreignKey: 'major_id',
  as: 'major'
});

Major.hasMany(Student, {
  foreignKey: 'major_id',
  as: 'students'
});

module.exports = Student;
