/**
 * About Controller
 * Xử lý các API cho trang Giới thiệu (About)
 */

const { Sequelize } = require('sequelize');
const { sequelize } = require('../../config/database');
const apiResponse = require('../../utils/apiResponse');
const logger = require('../../config/logger');

/**
 * @api {get} /api/public/about Lấy tất cả thông tin About
 * @apiName GetAboutPage
 * @apiGroup Public - About
 * 
 * @apiSuccess {Object} data Tất cả thông tin về trường
 * @apiSuccess {Object} data.university Thông tin trường
 * @apiSuccess {Array} data.leaders Ban lãnh đạo
 * @apiSuccess {Array} data.facilities Cơ sở vật chất
 * @apiSuccess {Array} data.partners Đối tác
 */
exports.getAboutPage = async (req, res, next) => {
  try {
    logger.info('Getting complete about page data');

    // 1. University Info
    const universityQuery = `
      SELECT key_name, value, data_type
      FROM university_info
      WHERE key_name IN (
        'about_description', 'mission', 'vision', 'history',
        'founded_year', 'total_graduates', 'total_students',
        'total_programs', 'total_faculties'
      )
    `;

    const [universityResults] = await sequelize.query(universityQuery);

    const university = {};
    universityResults.forEach(row => {
      const value = row.data_type === 'number' ? parseInt(row.value) : row.value;
      university[row.key_name] = value;
    });

    // 2. Leaders
    const leadersQuery = `
      SELECT id, name, position, bio, photo_url, display_order
      FROM leaders
      WHERE status = 'active'
      ORDER BY display_order ASC
    `;

    const [leaders] = await sequelize.query(leadersQuery);

    // 3. Facilities
    const facilitiesQuery = `
      SELECT id, name, icon, description, photo_url, display_order
      FROM facilities
      WHERE status = 'active'
      ORDER BY display_order ASC
    `;

    const [facilities] = await sequelize.query(facilitiesQuery);

    // 4. Partners
    const partnersQuery = `
      SELECT id, name, type, logo_url, website, description, display_order
      FROM partners
      WHERE status = 'active'
      ORDER BY display_order ASC
    `;

    const [partners] = await sequelize.query(partnersQuery);

    const data = {
      university,
      leaders,
      facilities,
      partners
    };

    return apiResponse.success(res, data, 'About page data retrieved successfully');
  } catch (error) {
    logger.error('Error getting about page:', error);
    return apiResponse.serverError(res, 'Failed to get about page data', error);
  }
};

/**
 * @api {get} /api/public/about/leaders Lấy danh sách lãnh đạo
 * @apiName GetLeaders
 * @apiGroup Public - About
 * 
 * @apiSuccess {Array} data Danh sách ban lãnh đạo
 */
exports.getLeaders = async (req, res, next) => {
  try {
    logger.info('Getting leaders');

    const query = `
      SELECT id, name, position, bio, photo_url, display_order
      FROM leaders
      WHERE status = 'active'
      ORDER BY display_order ASC
    `;

    const [leaders] = await sequelize.query(query);

    return apiResponse.success(
      res,
      leaders,
      `Retrieved ${leaders.length} leaders`
    );
  } catch (error) {
    logger.error('Error getting leaders:', error);
    return apiResponse.serverError(res, 'Failed to get leaders', error);
  }
};

/**
 * @api {get} /api/public/about/facilities Lấy cơ sở vật chất
 * @apiName GetFacilities
 * @apiGroup Public - About
 * 
 * @apiSuccess {Array} data Danh sách cơ sở vật chất
 */
exports.getFacilities = async (req, res, next) => {
  try {
    logger.info('Getting facilities');

    const query = `
      SELECT id, name, icon, description, photo_url, display_order
      FROM facilities
      WHERE status = 'active'
      ORDER BY display_order ASC
    `;

    const [facilities] = await sequelize.query(query);

    return apiResponse.success(
      res,
      facilities,
      `Retrieved ${facilities.length} facilities`
    );
  } catch (error) {
    logger.error('Error getting facilities:', error);
    return apiResponse.serverError(res, 'Failed to get facilities', error);
  }
};

/**
 * @api {get} /api/public/about/partners Lấy đối tác
 * @apiName GetPartners
 * @apiGroup Public - About
 * 
 * @apiQuery {String} [type] Loại đối tác (technology, finance, startup, etc.)
 * @apiQuery {Number} [limit] Giới hạn số lượng
 * 
 * @apiSuccess {Array} data Danh sách đối tác
 */
exports.getPartners = async (req, res, next) => {
  try {
    const { type, limit } = req.query;

    logger.info('Getting partners', { type, limit });

    let query = `
      SELECT id, name, type, logo_url, website, description, display_order
      FROM partners
      WHERE status = 'active'
    `;

    const replacements = [];

    if (type) {
      query += ' AND type = ?';
      replacements.push(type);
    }

    query += ' ORDER BY display_order ASC';

    if (limit) {
      query += ' LIMIT ?';
      replacements.push(parseInt(limit));
    }

    const [partners] = await sequelize.query(query, { replacements });

    return apiResponse.success(
      res,
      partners,
      `Retrieved ${partners.length} partners`
    );
  } catch (error) {
    logger.error('Error getting partners:', error);
    return apiResponse.serverError(res, 'Failed to get partners', error);
  }
};

/**
 * @api {get} /api/public/about/partners/types Lấy các loại đối tác
 * @apiName GetPartnerTypes
 * @apiGroup Public - About
 * 
 * @apiSuccess {Array} data Danh sách các loại đối tác và số lượng
 */
exports.getPartnerTypes = async (req, res, next) => {
  try {
    logger.info('Getting partner types');

    const query = `
      SELECT type, COUNT(*) as count
      FROM partners
      WHERE status = 'active'
      GROUP BY type
      ORDER BY count DESC
    `;

    const [types] = await sequelize.query(query);

    return apiResponse.success(
      res,
      types,
      `Retrieved ${types.length} partner types`
    );
  } catch (error) {
    logger.error('Error getting partner types:', error);
    return apiResponse.serverError(res, 'Failed to get partner types', error);
  }
};

/**
 * @api {get} /api/public/about/history Lấy lịch sử phát triển
 * @apiName GetHistory
 * @apiGroup Public - About
 * 
 * @apiSuccess {Object} data Lịch sử và thành tích
 */
exports.getHistory = async (req, res, next) => {
  try {
    logger.info('Getting history');

    const query = `
      SELECT key_name, value, data_type
      FROM university_info
      WHERE key_name IN ('history', 'founded_year', 'total_graduates')
    `;

    const [results] = await sequelize.query(query);

    const history = {};
    results.forEach(row => {
      const value = row.data_type === 'number' ? parseInt(row.value) : row.value;
      history[row.key_name] = value;
    });

    return apiResponse.success(res, history, 'History retrieved successfully');
  } catch (error) {
    logger.error('Error getting history:', error);
    return apiResponse.serverError(res, 'Failed to get history', error);
  }
};
