const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../config/database');
const User = require('./user.model');

/**
 * News Model
 * Tin tức và thông báo của trường
 */
class News extends Model {
  /**
   * Generate URL-friendly slug from title
   */
  static generateSlug(title) {
    return title
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '') // Remove diacritics
      .replace(/đ/g, 'd')
      .replace(/[^a-z0-9\s-]/g, '')
      .trim()
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-');
  }
}

News.init(
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    title: {
      type: DataTypes.STRING(255),
      allowNull: false,
      validate: {
        notEmpty: {
          msg: 'Title is required'
        },
        len: {
          args: [5, 255],
          msg: 'Title must be between 5 and 255 characters'
        }
      }
    },
    slug: {
      type: DataTypes.STRING(255),
      allowNull: false,
      unique: true,
      validate: {
        notEmpty: {
          msg: 'Slug is required'
        }
      }
    },
    summary: {
      type: DataTypes.TEXT,
      allowNull: true,
      validate: {
        len: {
          args: [0, 500],
          msg: 'Summary must not exceed 500 characters'
        }
      }
    },
    content: {
      type: DataTypes.TEXT('long'),
      allowNull: false,
      validate: {
        notEmpty: {
          msg: 'Content is required'
        }
      }
    },
    category: {
      type: DataTypes.ENUM('announcement', 'event', 'academic', 'admission', 'other'),
      defaultValue: 'announcement',
      field: 'category',
      validate: {
        isIn: {
          args: [['announcement', 'event', 'academic', 'admission', 'other']],
          msg: 'Invalid category'
        }
      }
    },
    author_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'users',
        key: 'id'
      },
      onDelete: 'SET NULL',
      onUpdate: 'CASCADE'
    },
    image_url: {
      type: DataTypes.STRING(500),
      allowNull: true,
      field: 'image_url',
      validate: {
        isUrlOrPath(value) {
          if (value && !value.startsWith('uploads/') && !value.startsWith('http://') && !value.startsWith('https://')) {
            throw new Error('Image URL must be a valid URL or upload path');
          }
        }
      }
    },
    status: {
      type: DataTypes.ENUM('draft', 'published', 'archived'),
      defaultValue: 'draft',
      validate: {
        isIn: {
          args: [['draft', 'published', 'archived']],
          msg: 'Invalid status'
        }
      }
    },
    published_at: {
      type: DataTypes.DATE,
      allowNull: true
    },
    views: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      validate: {
        min: {
          args: [0],
          msg: 'Views cannot be negative'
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
    tableName: 'news',
    timestamps: true,
    underscored: true,
    hooks: {
      beforeValidate: (news) => {
        // Auto-generate slug if not provided
        if (news.title && !news.slug) {
          news.slug = News.generateSlug(news.title);
        }
      },
      beforeCreate: (news) => {
        // Set published_at when status changes to published
        if (news.status === 'published' && !news.published_at) {
          news.published_at = new Date();
        }
      },
      beforeUpdate: (news) => {
        // Update published_at when status changes to published
        if (news.changed('status') && news.status === 'published' && !news.published_at) {
          news.published_at = new Date();
        }
      }
    }
  }
);

// Associations
News.belongsTo(User, {
  foreignKey: 'author_id',
  as: 'author'
});

module.exports = News;
