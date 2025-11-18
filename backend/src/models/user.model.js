const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../config/database');

/**
 * User Model
 * Represents users in the system (admin, student)
 */
class User extends Model {
  /**
   * Check if password matches (plaintext comparison)
   * ⚠️ WARNING: No encryption - for development only!
   */
  async comparePassword(candidatePassword) {
    // So sánh trực tiếp password không mã hóa
    return candidatePassword === this.password;
  }

  /**
   * Convert user to JSON (hide sensitive data)
   */
  toJSON() {
    const values = { ...this.get() };
    delete values.password;
    return values;
  }
}

User.init(
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    email: {
      type: DataTypes.STRING(100),
      allowNull: false,
      unique: true,
      validate: {
        isEmail: {
          msg: 'Must be a valid email address'
        },
        notEmpty: {
          msg: 'Email is required'
        }
      }
    },
    password: {
      type: DataTypes.STRING(255),
      allowNull: false,
      validate: {
        notEmpty: {
          msg: 'Password is required'
        },
        len: {
          args: [6, 255],
          msg: 'Password must be at least 6 characters'
        }
      }
    },
    full_name: {
      type: DataTypes.STRING(100),
      allowNull: false,
      validate: {
        notEmpty: {
          msg: 'Full name is required'
        }
      }
    },
    role: {
      type: DataTypes.ENUM('admin', 'student'),
      allowNull: false,
      defaultValue: 'student',
      validate: {
        isIn: {
          args: [['admin', 'student']],
          msg: 'Role must be either admin or student'
        }
      }
    },
    status: {
      type: DataTypes.ENUM('active', 'inactive', 'suspended'),
      defaultValue: 'active',
      validate: {
        isIn: {
          args: [['active', 'inactive', 'suspended']],
          msg: 'Invalid status'
        }
      }
    },
    last_login: {
      type: DataTypes.DATE,
      allowNull: true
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
    tableName: 'users',
    timestamps: true,
    underscored: true,
    hooks: {
      // ⚠️ Password NOT hashed - stored as plaintext for development
      beforeCreate: async (user) => {
        // Không hash password - lưu trực tiếp
        // Password đã là plaintext, không cần xử lý gì
      },
      beforeUpdate: async (user) => {
        // Không hash password - lưu trực tiếp
        // Password đã là plaintext, không cần xử lý gì
      }
    }
  }
);

module.exports = User;
