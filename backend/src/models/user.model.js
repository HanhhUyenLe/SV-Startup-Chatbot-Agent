const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../config/database');
const bcrypt = require('bcrypt');

/**
 * User Model
 * Represents users in the system (admin, student)
 */
class User extends Model {
  /**
   * Compare password - supports both bcrypt hash and legacy plaintext
   * Auto-upgrades plaintext passwords to bcrypt on successful login
   * @param {string} candidatePassword - Plain text password to check
   * @returns {Promise<boolean>} - True if password matches
   */
  async comparePassword(candidatePassword) {
    // Check if password is bcrypt hash (starts with $2a$, $2b$, or $2y$)
    const isBcryptHash = /^\$2[aby]\$/.test(this.password);
    
    if (isBcryptHash) {
      // Password is already hashed - use bcrypt compare
      return await bcrypt.compare(candidatePassword, this.password);
    } else {
      // Legacy plaintext password - direct comparison
      const isMatch = candidatePassword === this.password;
      
      // Auto-upgrade to bcrypt hash on successful login
      if (isMatch) {
        const hashedPassword = await bcrypt.hash(candidatePassword, 10);
        await this.update({ password: hashedPassword }, { silent: true });
        console.log(`✅ Password upgraded to bcrypt for user: ${this.email}`);
      }
      
      return isMatch;
    }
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
      type: DataTypes.ENUM('admin', 'student', 'instructor'),
      allowNull: false,
      defaultValue: 'student',
      validate: {
        isIn: {
          args: [['admin', 'student', 'instructor']],
          msg: 'Role must be either admin, student, or instructor'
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
