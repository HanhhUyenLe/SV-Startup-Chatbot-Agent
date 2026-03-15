/**
 * Features Controller
 * Xử lý các API cho trang Tính năng nền tảng
 */

const { Sequelize } = require('sequelize');
const { sequelize } = require('../../config/database');
const apiResponse = require('../../utils/apiResponse');
const logger = require('../../config/logger');

/**
 * @api {get} /api/public/features Lấy tất cả tính năng
 * @apiName GetFeatures
 * @apiGroup Public - Features
 * 
 * @apiQuery {String} [status] Trạng thái (active, coming_soon, inactive)
 * 
 * @apiSuccess {Array} data Danh sách tính năng
 */
exports.getFeatures = async (req, res, next) => {
  try {
    const { status } = req.query;

    logger.info('Getting platform features', { status });

    let query = `
      SELECT 
        id, icon, title, description, demo_link, display_order, status
      FROM platform_features
      WHERE 1=1
    `;

    const replacements = [];

    if (status) {
      query += ' AND status = ?';
      replacements.push(status);
    } else {
      // Mặc định không lấy inactive
      query += ' AND status IN (?, ?)';
      replacements.push('active', 'coming_soon');
    }

    query += ' ORDER BY display_order ASC';

    const [features] = await sequelize.query(query, { replacements });

    // Group by status
    const grouped = {
      active: features.filter(f => f.status === 'active'),
      coming_soon: features.filter(f => f.status === 'coming_soon')
    };

    return apiResponse.success(
      res,
      {
        all: features,
        grouped,
        counts: {
          total: features.length,
          active: grouped.active.length,
          coming_soon: grouped.coming_soon.length
        }
      },
      `Retrieved ${features.length} platform features`
    );
  } catch (error) {
    logger.error('Error getting features:', error);
    return apiResponse.serverError(res, 'Failed to get features', error);
  }
};

/**
 * @api {get} /api/public/features/active Lấy tính năng đang hoạt động
 * @apiName GetActiveFeatures
 * @apiGroup Public - Features
 * 
 * @apiSuccess {Array} data Danh sách tính năng active
 */
exports.getActiveFeatures = async (req, res, next) => {
  try {
    logger.info('Getting active features');

    const query = `
      SELECT 
        id, icon, title, description, demo_link, display_order
      FROM platform_features
      WHERE status = 'active'
      ORDER BY display_order ASC
    `;

    const [features] = await sequelize.query(query);

    return apiResponse.success(
      res,
      features,
      `Retrieved ${features.length} active features`
    );
  } catch (error) {
    logger.error('Error getting active features:', error);
    return apiResponse.serverError(res, 'Failed to get active features', error);
  }
};

/**
 * @api {get} /api/public/features/coming-soon Lấy tính năng sắp ra mắt
 * @apiName GetComingSoonFeatures
 * @apiGroup Public - Features
 * 
 * @apiSuccess {Array} data Danh sách tính năng coming soon
 */
exports.getComingSoonFeatures = async (req, res, next) => {
  try {
    logger.info('Getting coming soon features');

    const query = `
      SELECT 
        id, icon, title, description, display_order
      FROM platform_features
      WHERE status = 'coming_soon'
      ORDER BY display_order ASC
    `;

    const [features] = await sequelize.query(query);

    return apiResponse.success(
      res,
      features,
      `Retrieved ${features.length} coming soon features`
    );
  } catch (error) {
    logger.error('Error getting coming soon features:', error);
    return apiResponse.serverError(res, 'Failed to get coming soon features', error);
  }
};

/**
 * @api {get} /api/public/features/:id Lấy chi tiết tính năng
 * @apiName GetFeatureById
 * @apiGroup Public - Features
 * 
 * @apiParam {Number} id ID của tính năng
 * 
 * @apiSuccess {Object} data Chi tiết tính năng
 */
exports.getFeatureById = async (req, res, next) => {
  try {
    const featureId = parseInt(req.params.id);

    if (isNaN(featureId)) {
      return apiResponse.validationError(res, [
        { field: 'id', message: 'Feature ID must be a number' }
      ]);
    }

    logger.info(`Getting feature detail (ID: ${featureId})`);

    const query = `
      SELECT 
        id, icon, title, description, demo_link, display_order, status,
        created_at, updated_at
      FROM platform_features
      WHERE id = ?
    `;

    const [features] = await sequelize.query(query, {
      replacements: [featureId]
    });

    if (features.length === 0) {
      return apiResponse.notFound(res, 'Feature not found');
    }

    const feature = features[0];

    return apiResponse.success(res, feature, 'Feature retrieved successfully');
  } catch (error) {
    logger.error('Error getting feature by ID:', error);
    return apiResponse.serverError(res, 'Failed to get feature', error);
  }
};

/**
 * @api {get} /api/public/features/stats Thống kê tính năng
 * @apiName GetFeatureStats
 * @apiGroup Public - Features
 * 
 * @apiSuccess {Object} data Thống kê tính năng theo status
 */
exports.getFeatureStats = async (req, res, next) => {
  try {
    logger.info('Getting feature stats');

    const query = `
      SELECT 
        status,
        COUNT(*) as count
      FROM platform_features
      GROUP BY status
    `;

    const [results] = await sequelize.query(query);

    const stats = {
      total: 0,
      active: 0,
      coming_soon: 0,
      inactive: 0
    };

    results.forEach(row => {
      stats[row.status] = row.count;
      stats.total += row.count;
    });

    return apiResponse.success(res, stats, 'Feature stats retrieved successfully');
  } catch (error) {
    logger.error('Error getting feature stats:', error);
    return apiResponse.serverError(res, 'Failed to get feature stats', error);
  }
};

/**
 * @api {get} /api/public/features/highlighted Lấy tính năng nổi bật
 * @apiName GetHighlightedFeatures
 * @apiGroup Public - Features
 * 
 * @apiQuery {Number} [limit=4] Số lượng tính năng (max 10)
 * 
 * @apiSuccess {Array} data Danh sách tính năng nổi bật nhất
 */
exports.getHighlightedFeatures = async (req, res, next) => {
  try {
    const limit = Math.min(10, Math.max(1, parseInt(req.query.limit) || 4));

    logger.info(`Getting highlighted features (limit: ${limit})`);

    // Lấy những tính năng active có display_order thấp nhất (quan trọng nhất)
    const query = `
      SELECT 
        id, icon, title, description, demo_link, display_order
      FROM platform_features
      WHERE status = 'active'
      ORDER BY display_order ASC
      LIMIT ?
    `;

    const [features] = await sequelize.query(query, {
      replacements: [limit]
    });

    return apiResponse.success(
      res,
      features,
      `Retrieved ${features.length} highlighted features`
    );
  } catch (error) {
    logger.error('Error getting highlighted features:', error);
    return apiResponse.serverError(res, 'Failed to get highlighted features', error);
  }
};
