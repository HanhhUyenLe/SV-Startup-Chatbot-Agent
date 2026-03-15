const { Op } = require('sequelize');
const logger = require('../config/logger');
const { News, User } = require('../models');
const { getPaginationParams, paginatedResponse } = require('../utils/pagination');

/**
 * Get all news (public - with filters)
 * GET /api/news
 */
const getAllNews = async (req, res, next) => {
  try {
    const pagination = getPaginationParams(req.query);
    const { search, category, status } = req.query;

    // Build where clause
    const where = {};

    // Public users only see published news
    if (!req.user || req.user.role !== 'admin') {
      where.status = 'published';
    } else if (status) {
      // Admin can filter by status
      where.status = status;
    }

    if (category) {
      where.category = category;
    }

    if (search) {
      where[Op.or] = [
        { title: { [Op.like]: `%${search}%` } },
        { summary: { [Op.like]: `%${search}%` } },
        { content: { [Op.like]: `%${search}%` } }
      ];
    }

    const { count, rows } = await News.findAndCountAll({
      where,
      include: [
        {
          model: User,
          as: 'author',
          attributes: ['id', 'full_name', 'email']
        }
      ],
      attributes: { exclude: ['content'] }, // Exclude full content in list view
      limit: pagination.limit,
      offset: pagination.offset,
      order: [[pagination.sortBy, pagination.sortOrder]]
    });

    logger.info(`Fetched ${rows.length} news articles`);

    res.json(paginatedResponse(rows, count, pagination, 'News retrieved successfully'));
  } catch (error) {
    logger.error('Get all news error:', error);
    next(error);
  }
};

/**
 * Get news by ID or slug (public)
 * GET /api/news/:identifier
 */
const getNewsById = async (req, res, next) => {
  try {
    const { identifier } = req.params;

    // Check if identifier is a number (ID) or string (slug)
    const isId = !isNaN(identifier);
    const where = isId ? { id: identifier } : { slug: identifier };

    // Public users only see published news
    if (!req.user || req.user.role !== 'admin') {
      where.status = 'published';
    }

    const news = await News.findOne({
      where,
      include: [
        {
          model: User,
          as: 'author',
          attributes: ['id', 'full_name', 'email']
        }
      ]
    });

    if (!news) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'NEWS_NOT_FOUND',
          message: 'News article not found'
        }
      });
    }

    // Increment views (only for published news viewed by non-admin)
    if (news.status === 'published' && (!req.user || req.user.role !== 'admin')) {
      await news.increment('views');
    }

    logger.info(`Retrieved news: ${news.slug}`);

    res.json({
      success: true,
      data: news
    });
  } catch (error) {
    logger.error('Get news by ID error:', error);
    next(error);
  }
};

/**
 * Create new news article (Admin only)
 * POST /api/news
 */
const createNews = async (req, res, next) => {
  try {
    const {
      title,
      slug,
      summary,
      content,
      category,
      image_url,
      status
    } = req.body;

    // Check if slug already exists
    if (slug) {
      const existingNews = await News.findOne({ where: { slug } });
      if (existingNews) {
        return res.status(409).json({
          success: false,
          error: {
            code: 'SLUG_EXISTS',
            message: 'Slug already exists'
          }
        });
      }
    }

    // Create news article
    const news = await News.create({
      title,
      slug: slug || News.generateSlug(title),
      summary,
      content,
      category,
      author_id: req.user.id,
      image_url,
      status: status || 'draft'
    });

    // Fetch complete news data with author
    const completeNews = await News.findByPk(news.id, {
      include: [
        {
          model: User,
          as: 'author',
          attributes: ['id', 'full_name', 'email']
        }
      ]
    });

    logger.info(`News created: ${news.slug} by ${req.user.email}`);

    res.status(201).json({
      success: true,
      data: completeNews,
      message: 'News article created successfully'
    });
  } catch (error) {
    logger.error('Create news error:', error);
    next(error);
  }
};

/**
 * Update news article (Admin only)
 * PUT /api/news/:id
 */
const updateNews = async (req, res, next) => {
  try {
    const { id } = req.params;
    const {
      title,
      slug,
      summary,
      content,
      category,
      image_url,
      status
    } = req.body;

    const news = await News.findByPk(id);

    if (!news) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'NEWS_NOT_FOUND',
          message: 'News article not found'
        }
      });
    }

    // Check if new slug already exists (if slug is being changed)
    if (slug && slug !== news.slug) {
      const existingNews = await News.findOne({ where: { slug } });
      if (existingNews) {
        return res.status(409).json({
          success: false,
          error: {
            code: 'SLUG_EXISTS',
            message: 'Slug already exists'
          }
        });
      }
    }

    // Update news
    await news.update({
      title: title || news.title,
      slug: slug || news.slug,
      summary: summary !== undefined ? summary : news.summary,
      content: content || news.content,
      category: category || news.category,
      image_url: image_url !== undefined ? image_url : news.image_url,
      status: status || news.status
    });

    // Fetch updated news with author
    const updatedNews = await News.findByPk(id, {
      include: [
        {
          model: User,
          as: 'author',
          attributes: ['id', 'full_name', 'email']
        }
      ]
    });

    logger.info(`News updated: ${news.slug} by ${req.user.email}`);

    res.json({
      success: true,
      data: updatedNews,
      message: 'News article updated successfully'
    });
  } catch (error) {
    logger.error('Update news error:', error);
    next(error);
  }
};

/**
 * Delete news article (Admin only)
 * DELETE /api/news/:id
 */
const deleteNews = async (req, res, next) => {
  try {
    const { id } = req.params;

    const news = await News.findByPk(id);

    if (!news) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'NEWS_NOT_FOUND',
          message: 'News article not found'
        }
      });
    }

    const newsSlug = news.slug;
    await news.destroy();

    logger.info(`News deleted: ${newsSlug} by ${req.user.email}`);

    res.json({
      success: true,
      message: 'News article deleted successfully'
    });
  } catch (error) {
    logger.error('Delete news error:', error);
    next(error);
  }
};

/**
 * Get news statistics (Admin only)
 * GET /api/news/stats
 */
const getNewsStats = async (req, res, next) => {
  try {
    // Total news count
    const totalNews = await News.count();

    // News by status
    const newsByStatus = await News.findAll({
      attributes: [
        'status',
        [News.sequelize.fn('COUNT', News.sequelize.col('id')), 'count']
      ],
      group: ['status']
    });

    const statusCounts = newsByStatus.reduce((acc, item) => {
      acc[item.status] = parseInt(item.dataValues.count);
      return acc;
    }, {});

    // News by category
    const newsByCategory = await News.findAll({
      attributes: [
        'category',
        [News.sequelize.fn('COUNT', News.sequelize.col('id')), 'count']
      ],
      group: ['category']
    });

    const categoryCounts = newsByCategory.reduce((acc, item) => {
      acc[item.category] = parseInt(item.dataValues.count);
      return acc;
    }, {});

    // Total views
    const totalViews = await News.sum('views');

    // Most viewed news (top 5)
    const mostViewedNews = await News.findAll({
      attributes: ['id', 'title', 'slug', 'views', 'published_at'],
      where: { status: 'published' },
      order: [['views', 'DESC']],
      limit: 5
    });

    // Recent news (last 5)
    const recentNews = await News.findAll({
      attributes: ['id', 'title', 'slug', 'status', 'created_at'],
      order: [['created_at', 'DESC']],
      limit: 5
    });

    logger.info('Fetched news statistics');

    res.json({
      success: true,
      data: {
        total_news: totalNews,
        news_by_status: statusCounts,
        news_by_category: categoryCounts,
        total_views: totalViews || 0,
        most_viewed_news: mostViewedNews,
        recent_news: recentNews
      }
    });
  } catch (error) {
    logger.error('Get news stats error:', error);
    next(error);
  }
};

module.exports = {
  getAllNews,
  getNewsById,
  createNews,
  updateNews,
  deleteNews,
  getNewsStats
};
