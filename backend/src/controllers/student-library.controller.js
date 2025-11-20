/**
 * Student Library Controller
 * Handles library resource operations for students
 */

const { Op } = require('sequelize');
const LibraryResource = require('../models/library-resource.model');
const logger = require('../config/logger');
const path = require('path');
const fs = require('fs');

/**
 * Get all library resources with filters
 * Filtered by student's enrolled courses if student is logged in
 * GET /api/student/library
 */
exports.getLibraryResources = async (req, res) => {
  try {
    const { category, semester, search, course_code, limit, offset } = req.query;
    const userId = req.user?.id;

    // Build where clause
    const where = {
      is_active: true
    };

    // If student is logged in, filter by their enrolled courses
    if (userId) {
      const { Student } = require('../models');
      const { sequelize } = require('../config/database');

      // Use raw query to avoid any model scope issues
      const [students] = await sequelize.query(`
        SELECT id, user_id, student_code
        FROM students
        WHERE user_id = :userId
        LIMIT 1
      `, {
        replacements: { userId }
      });

      if (students && students.length > 0) {
        const student = students[0];
        
        // Get all courses student is enrolled in
        const [enrolledCourses] = await sequelize.query(`
          SELECT DISTINCT c.code
          FROM course_schedules cs
          JOIN courses c ON cs.course_id = c.id
          WHERE cs.student_id = :studentId
          AND cs.status = 'active'
        `, {
          replacements: { studentId: student.id }
        });

        const courseCodes = enrolledCourses.map(row => row.code);

        if (courseCodes.length > 0) {
          // Only show resources for enrolled courses
          where.course_code = { [Op.in]: courseCodes };
          
          logger.info(`Filtering library for student ${student.id}: ${courseCodes.length} enrolled courses - ${courseCodes.join(', ')}`);
        } else {
          // Student has no enrolled courses - show empty results
          logger.info(`Student ${student.id} has no enrolled courses`);
          return res.json({
            success: true,
            message: 'Bạn chưa đăng ký môn học nào. Tài liệu sẽ hiển thị sau khi đăng ký lớp học.',
            data: {
              resources: [],
              total: 0,
              limit: parseInt(limit) || 100,
              offset: parseInt(offset) || 0
            }
          });
        }
      }
    }

    if (category && category !== 'all') {
      where.category = category;
    }

    if (semester && semester !== 'all') {
      where.semester = semester;
    }

    if (course_code) {
      where.course_code = course_code;
    }

    if (search) {
      where[Op.or] = [
        { title: { [Op.like]: `%${search}%` } },
        { description: { [Op.like]: `%${search}%` } },
        { course_code: { [Op.like]: `%${search}%` } },
        { course_name: { [Op.like]: `%${search}%` } }
      ];
    }

    // Pagination
    const limitValue = parseInt(limit) || 100;
    const offsetValue = parseInt(offset) || 0;

    const { count, rows: resources } = await LibraryResource.findAndCountAll({
      where,
      limit: limitValue,
      offset: offsetValue,
      order: [
        ['upload_date', 'DESC'],
        ['download_count', 'DESC']
      ]
    });

    res.json({
      success: true,
      message: 'Lấy danh sách tài liệu thành công',
      data: {
        resources,
        total: count,
        limit: limitValue,
        offset: offsetValue
      }
    });
  } catch (error) {
    logger.error('Get library resources error:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi lấy danh sách tài liệu',
      error: error.message
    });
  }
};

/**
 * Get library resource by ID
 * GET /api/student/library/:id
 */
exports.getResourceById = async (req, res) => {
  try {
    const { id } = req.params;

    const resource = await LibraryResource.findOne({
      where: {
        id,
        is_active: true
      }
    });

    if (!resource) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy tài liệu'
      });
    }

    res.json({
      success: true,
      message: 'Lấy thông tin tài liệu thành công',
      data: resource
    });
  } catch (error) {
    logger.error('Get resource by ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi lấy thông tin tài liệu',
      error: error.message
    });
  }
};

/**
 * Download library resource
 * GET /api/student/library/:id/download
 */
exports.downloadResource = async (req, res) => {
  try {
    const { id } = req.params;

    const resource = await LibraryResource.findOne({
      where: {
        id,
        is_active: true
      }
    });

    if (!resource) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy tài liệu'
      });
    }

    // Build file path
    const filePath = path.join(__dirname, '../../', resource.file_url);

    // Check if file exists
    if (!fs.existsSync(filePath)) {
      logger.warn(`File not found: ${filePath}`);
      return res.status(404).json({
        success: false,
        message: 'File không tồn tại trên server'
      });
    }

    // Increment download count
    await resource.increment('download_count');

    // Set headers for file download
    const fileName = `${resource.title.replace(/[^a-zA-Z0-9]/g, '_')}.${resource.file_type}`;
    res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);
    res.setHeader('Content-Type', getMimeType(resource.file_type));

    // Stream file to response
    const fileStream = fs.createReadStream(filePath);
    fileStream.pipe(res);

    logger.info(`File downloaded: ${resource.title} by user ${req.user?.id}`);
  } catch (error) {
    logger.error('Download resource error:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi tải xuống tài liệu',
      error: error.message
    });
  }
};

/**
 * Get recent resources
 * GET /api/student/library/recent
 */
exports.getRecentResources = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;

    const resources = await LibraryResource.findAll({
      where: {
        is_active: true
      },
      limit,
      order: [['upload_date', 'DESC']]
    });

    res.json({
      success: true,
      message: 'Lấy tài liệu mới nhất thành công',
      data: resources
    });
  } catch (error) {
    logger.error('Get recent resources error:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi lấy tài liệu mới nhất',
      error: error.message
    });
  }
};

/**
 * Get MIME type from file extension
 */
function getMimeType(fileType) {
  const mimeTypes = {
    'pdf': 'application/pdf',
    'doc': 'application/msword',
    'docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'ppt': 'application/vnd.ms-powerpoint',
    'pptx': 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    'xls': 'application/vnd.ms-excel',
    'xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'mp4': 'video/mp4',
    'avi': 'video/x-msvideo',
    'mkv': 'video/x-matroska',
    'zip': 'application/zip',
    'rar': 'application/x-rar-compressed'
  };

  return mimeTypes[fileType.toLowerCase()] || 'application/octet-stream';
}
