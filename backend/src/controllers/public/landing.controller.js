/**
 * Landing Controller
 * Xử lý các API cho trang chủ (Landing Page)
 */

const { Sequelize } = require('sequelize');
const { sequelize } = require('../../config/database');
const apiResponse = require('../../utils/apiResponse');
const { success, error } = require('../../utils/apiResponse');
const db = require('../../models');
const logger = require('../../config/logger');

/**
 * @api {get} /api/public/landing/stats Lấy thống kê trang chủ
 * @apiName GetLandingStats
 * @apiGroup Public - Landing
 * 
 * @apiSuccess {Object} data Dữ liệu thống kê
 * @apiSuccess {Number} data.total_students Tổng số sinh viên
 * @apiSuccess {Number} data.total_graduates Tổng số cử nhân
 * @apiSuccess {Number} data.total_programs Tổng số chương trình
 * @apiSuccess {Number} data.total_faculties Tổng số khoa
 * @apiSuccess {Number} data.employment_rate Tỷ lệ việc làm (%)
 * @apiSuccess {Number} data.international_partners Số đối tác quốc tế
 */
exports.getLandingStats = async (req, res, next) => {
  try {
    logger.info('Getting landing stats');

    // Lấy statistics từ university_info table
    const statsQuery = `
      SELECT key_name, value, data_type
      FROM university_info
      WHERE key_name IN (
        'total_students', 'total_graduates', 'total_programs',
        'total_faculties', 'employment_rate', 'international_partners'
      )
    `;

    const [results] = await sequelize.query(statsQuery);

    // Convert array to object
    const stats = {};
    results.forEach(row => {
      const value = row.data_type === 'number' ? parseInt(row.value) : row.value;
      stats[row.key_name] = value;
    });

    return apiResponse.success(res, stats, 'Landing stats retrieved successfully');
  } catch (error) {
    logger.error('Error getting landing stats:', error);
    return apiResponse.serverError(res, 'Failed to get landing stats', error);
  }
};

/**
 * @api {get} /api/public/landing/about Lấy thông tin giới thiệu
 * @apiName GetAboutInfo
 * @apiGroup Public - Landing
 * 
 * @apiSuccess {Object} data Thông tin về trường
 * @apiSuccess {String} data.about_description Mô tả về trường
 * @apiSuccess {String} data.mission Sứ mệnh
 * @apiSuccess {String} data.vision Tầm nhìn
 * @apiSuccess {String} data.history Lịch sử
 * @apiSuccess {Number} data.founded_year Năm thành lập
 */
exports.getAboutInfo = async (req, res, next) => {
  try {
    logger.info('Getting about info');

    const infoQuery = `
      SELECT key_name, value, data_type
      FROM university_info
      WHERE key_name IN (
        'about_description', 'mission', 'vision', 'history', 'founded_year'
      )
    `;

    const [results] = await sequelize.query(infoQuery);

    const info = {};
    results.forEach(row => {
      const value = row.data_type === 'number' ? parseInt(row.value) : row.value;
      info[row.key_name] = value;
    });

    return apiResponse.success(res, info, 'About info retrieved successfully');
  } catch (error) {
    logger.error('Error getting about info:', error);
    return apiResponse.serverError(res, 'Failed to get about info', error);
  }
};

/**
 * @api {get} /api/public/landing/contact-info Lấy thông tin liên hệ
 * @apiName GetContactInfo
 * @apiGroup Public - Landing
 * 
 * @apiSuccess {Object} data Thông tin liên hệ
 * @apiSuccess {String} data.contact_address Địa chỉ
 * @apiSuccess {String} data.contact_phone Số điện thoại
 * @apiSuccess {String} data.contact_email Email
 */
exports.getContactInfo = async (req, res, next) => {
  try {
    logger.info('Getting contact info');

    const contactQuery = `
      SELECT key_name, value
      FROM university_info
      WHERE key_name IN ('contact_address', 'contact_phone', 'contact_email')
    `;

    const [results] = await sequelize.query(contactQuery);

    const contactInfo = {};
    results.forEach(row => {
      contactInfo[row.key_name] = row.value;
    });

    return apiResponse.success(res, contactInfo, 'Contact info retrieved successfully');
  } catch (error) {
    logger.error('Error getting contact info:', error);
    return apiResponse.serverError(res, 'Failed to get contact info', error);
  }
};

/**
 * @api {get} /api/public/landing/testimonials Lấy testimonials
 * @apiName GetTestimonials
 * @apiGroup Public - Landing
 * 
 * @apiQuery {Number} [limit=6] Số lượng testimonials (max 20)
 * 
 * @apiSuccess {Array} data Danh sách testimonials
 */
exports.getTestimonials = async (req, res, next) => {
  try {
    const limit = Math.min(parseInt(req.query.limit) || 6, 20);

    logger.info(`Getting testimonials (limit: ${limit})`);

    const testimonialsQuery = `
      SELECT 
        id, student_name, avatar_url as photo_url, quote as content, major as student_major,
        graduation_year, current_position, display_order, 5 as rating, 1 as is_featured,
        NOW() as created_at
      FROM testimonials
      WHERE status = 'active'
      ORDER BY display_order ASC
      LIMIT ?
    `;

    const [testimonials] = await sequelize.query(testimonialsQuery, {
      replacements: [limit]
    });

    // Generate avatar URLs for testimonials without photos
    const testimonialsWithAvatars = testimonials.map((t, index) => {
      // Always use generated avatars for consistency
      const gender = index % 2 === 0 ? 'boy' : 'girl';
      const seed = t.student_name.charCodeAt(0) + index;
      t.photo_url = `https://avatar.iran.liara.run/public/${gender}?username=${encodeURIComponent(t.student_name)}&seed=${seed}`;
      return t;
    });

    return apiResponse.success(
      res,
      testimonialsWithAvatars,
      `Retrieved ${testimonialsWithAvatars.length} testimonials`
    );
  } catch (error) {
    logger.error('Error getting testimonials:', error);
    return apiResponse.serverError(res, 'Failed to get testimonials', error);
  }
};

/**
 * @api {get} /api/public/landing/featured-partners Lấy đối tác nổi bật
 * @apiName GetFeaturedPartners
 * @apiGroup Public - Landing
 * 
 * @apiQuery {Number} [limit=12] Số lượng đối tác (max 20)
 * 
 * @apiSuccess {Array} data Danh sách đối tác
 */
exports.getFeaturedPartners = async (req, res, next) => {
  try {
    const limit = Math.min(parseInt(req.query.limit) || 12, 20);

    logger.info(`Getting featured partners (limit: ${limit})`);

    const partnersQuery = `
      SELECT 
        id, name, type, logo_url, website, description, display_order
      FROM partners
      WHERE status = 'active'
      ORDER BY display_order ASC
      LIMIT ?
    `;

    const [partners] = await sequelize.query(partnersQuery, {
      replacements: [limit]
    });

    return apiResponse.success(
      res,
      partners,
      `Retrieved ${partners.length} partners`
    );
  } catch (error) {
    logger.error('Error getting featured partners:', error);
    return apiResponse.serverError(res, 'Failed to get partners', error);
  }
};
