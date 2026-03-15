/**
 * Resources Controller
 * Xử lý các API cho trang Tài nguyên học tập
 */

const { Sequelize } = require('sequelize');
const { sequelize } = require('../../config/database');
const apiResponse = require('../../utils/apiResponse');
const logger = require('../../config/logger');

/**
 * @api {get} /api/public/resources Lấy danh sách tài nguyên
 * @apiName GetResources
 * @apiGroup Public - Resources
 * 
 * @apiQuery {String} [type] Loại tài nguyên (document, video, link, tool)
 * @apiQuery {String} [category] Danh mục
 * @apiQuery {Number} [major_id] Mã ngành học
 * @apiQuery {String} [search] Từ khóa tìm kiếm
 * @apiQuery {Number} [page=1] Trang hiện tại
 * @apiQuery {Number} [limit=20] Số lượng mỗi trang (max 50)
 * 
 * @apiSuccess {Array} data Danh sách tài nguyên
 * @apiSuccess {Object} pagination Thông tin phân trang
 */
exports.getResources = async (req, res, next) => {
  try {
    const {
      type,
      category,
      major_id,
      search,
      page = 1,
      limit = 20
    } = req.query;

    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.min(50, Math.max(1, parseInt(limit)));
    const offset = (pageNum - 1) * limitNum;

    logger.info('Getting resources', { type, category, major_id, search, page, limit });

    // Build query
    const whereConditions = ['status = ?'];
    const replacements = ['active'];

    if (type) {
      whereConditions.push('type = ?');
      replacements.push(type);
    }

    if (category) {
      whereConditions.push('category = ?');
      replacements.push(category);
    }

    if (major_id) {
      whereConditions.push('(major_id = ? OR major_id IS NULL)');
      replacements.push(parseInt(major_id));
    }

    if (search) {
      whereConditions.push('(title LIKE ? OR description LIKE ?)');
      const searchTerm = `%${search}%`;
      replacements.push(searchTerm, searchTerm);
    }

    const whereClause = whereConditions.join(' AND ');

    // Count total
    const countQuery = `
      SELECT COUNT(*) as total
      FROM resources
      WHERE ${whereClause}
    `;

    const [countResult] = await sequelize.query(countQuery, { replacements });
    const {total} = countResult[0];

    // Get resources
    const query = `
      SELECT 
        id, title, description, type, category, url, thumbnail_url,
        file_size, downloads, major_id
      FROM resources
      WHERE ${whereClause}
      ORDER BY downloads DESC, created_at DESC
      LIMIT ? OFFSET ?
    `;

    const [resources] = await sequelize.query(query, {
      replacements: [...replacements, limitNum, offset]
    });

    const pagination = {
      total,
      page: pageNum,
      limit: limitNum,
      total_pages: Math.ceil(total / limitNum)
    };

    return apiResponse.successWithPagination(
      res,
      resources,
      pagination,
      `Retrieved ${resources.length} resources`
    );
  } catch (error) {
    logger.error('Error getting resources:', error);
    return apiResponse.serverError(res, 'Failed to get resources', error);
  }
};

/**
 * @api {get} /api/public/resources/:id Lấy chi tiết tài nguyên
 * @apiName GetResourceById
 * @apiGroup Public - Resources
 * 
 * @apiParam {Number} id ID của tài nguyên
 * 
 * @apiSuccess {Object} data Chi tiết tài nguyên
 */
exports.getResourceById = async (req, res, next) => {
  try {
    const resourceId = parseInt(req.params.id);

    if (isNaN(resourceId)) {
      return apiResponse.validationError(res, [
        { field: 'id', message: 'Resource ID must be a number' }
      ]);
    }

    logger.info(`Getting resource detail (ID: ${resourceId})`);

    const query = `
      SELECT 
        r.id, r.title, r.description, r.type, r.category, r.url,
        r.thumbnail_url, r.file_size, r.downloads, r.major_id,
        r.created_at, r.updated_at,
        m.name as major_name, m.code as major_code
      FROM resources r
      LEFT JOIN majors m ON r.major_id = m.id
      WHERE r.id = ? AND r.status = 'active'
    `;

    const [resources] = await sequelize.query(query, {
      replacements: [resourceId]
    });

    if (resources.length === 0) {
      return apiResponse.notFound(res, 'Resource not found');
    }

    const resource = resources[0];

    // Tăng download count
    await sequelize.query(
      'UPDATE resources SET downloads = downloads + 1 WHERE id = ?',
      { replacements: [resourceId] }
    );

    return apiResponse.success(res, resource, 'Resource retrieved successfully');
  } catch (error) {
    logger.error('Error getting resource by ID:', error);
    return apiResponse.serverError(res, 'Failed to get resource', error);
  }
};

/**
 * @api {get} /api/public/resources/popular Lấy tài nguyên phổ biến
 * @apiName GetPopularResources
 * @apiGroup Public - Resources
 * 
 * @apiQuery {Number} [limit=10] Số lượng (max 20)
 * @apiQuery {String} [type] Loại tài nguyên
 * 
 * @apiSuccess {Array} data Tài nguyên được download nhiều nhất
 */
exports.getPopularResources = async (req, res, next) => {
  try {
    const limit = Math.min(20, Math.max(1, parseInt(req.query.limit) || 10));
    const { type } = req.query;

    logger.info('Getting popular resources', { limit, type });

    let query = `
      SELECT 
        id, title, description, type, category, url, thumbnail_url,
        downloads, major_id
      FROM resources
      WHERE status = 'active'
    `;

    const replacements = [];

    if (type) {
      query += ' AND type = ?';
      replacements.push(type);
    }

    query += ' ORDER BY downloads DESC LIMIT ?';
    replacements.push(limit);

    const [resources] = await sequelize.query(query, { replacements });

    return apiResponse.success(
      res,
      resources,
      `Retrieved ${resources.length} popular resources`
    );
  } catch (error) {
    logger.error('Error getting popular resources:', error);
    return apiResponse.serverError(res, 'Failed to get popular resources', error);
  }
};

/**
 * @api {get} /api/public/resources/categories Lấy danh mục tài nguyên
 * @apiName GetResourceCategories
 * @apiGroup Public - Resources
 * 
 * @apiSuccess {Array} data Danh sách category và số lượng
 */
exports.getResourceCategories = async (req, res, next) => {
  try {
    logger.info('Getting resource categories');

    const query = `
      SELECT category, type, COUNT(*) as count
      FROM resources
      WHERE status = 'active'
      GROUP BY category, type
      ORDER BY count DESC
    `;

    const [categories] = await sequelize.query(query);

    return apiResponse.success(
      res,
      categories,
      `Retrieved ${categories.length} resource categories`
    );
  } catch (error) {
    logger.error('Error getting resource categories:', error);
    return apiResponse.serverError(res, 'Failed to get resource categories', error);
  }
};

/**
 * @api {get} /api/public/resources/types Lấy loại tài nguyên
 * @apiName GetResourceTypes
 * @apiGroup Public - Resources
 * 
 * @apiSuccess {Array} data Danh sách type và số lượng
 */
exports.getResourceTypes = async (req, res, next) => {
  try {
    logger.info('Getting resource types');

    const query = `
      SELECT type, COUNT(*) as count
      FROM resources
      WHERE status = 'active'
      GROUP BY type
      ORDER BY 
        CASE type
          WHEN 'document' THEN 1
          WHEN 'video' THEN 2
          WHEN 'link' THEN 3
          WHEN 'tool' THEN 4
          ELSE 5
        END
    `;

    const [types] = await sequelize.query(query);

    return apiResponse.success(
      res,
      types,
      `Retrieved ${types.length} resource types`
    );
  } catch (error) {
    logger.error('Error getting resource types:', error);
    return apiResponse.serverError(res, 'Failed to get resource types', error);
  }
};

/**
 * @api {get} /api/public/resources/by-major/:majorId Tài nguyên theo ngành
 * @apiName GetResourcesByMajor
 * @apiGroup Public - Resources
 * 
 * @apiParam {Number} majorId Mã ngành
 * @apiQuery {Number} [limit=20] Số lượng
 * 
 * @apiSuccess {Array} data Tài nguyên của ngành
 */
exports.getResourcesByMajor = async (req, res, next) => {
  try {
    const majorId = parseInt(req.params.majorId);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit) || 20));

    if (isNaN(majorId)) {
      return apiResponse.validationError(res, [
        { field: 'majorId', message: 'Major ID must be a number' }
      ]);
    }

    logger.info(`Getting resources for major ${majorId}`);

    const query = `
      SELECT 
        r.id, r.title, r.description, r.type, r.category, r.url,
        r.thumbnail_url, r.file_size, r.downloads,
        m.name as major_name, m.code as major_code
      FROM resources r
      INNER JOIN majors m ON r.major_id = m.id
      WHERE r.major_id = ? AND r.status = 'active'
      ORDER BY r.downloads DESC, r.created_at DESC
      LIMIT ?
    `;

    const [resources] = await sequelize.query(query, {
      replacements: [majorId, limit]
    });

    return apiResponse.success(
      res,
      resources,
      `Retrieved ${resources.length} resources for major ${majorId}`
    );
  } catch (error) {
    logger.error('Error getting resources by major:', error);
    return apiResponse.serverError(res, 'Failed to get resources by major', error);
  }
};
