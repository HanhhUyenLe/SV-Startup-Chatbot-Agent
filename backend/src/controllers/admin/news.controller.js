const path = require('path');
const { News } = require('../../models');
const logger = require('../../config/logger');
const fs = require('fs').promises;

/**
 * Create news article
 * POST /api/admin/news
 */
const createNews = async (req, res, next) => {
  try {
    const { title, content, category, author, image_url, status } = req.body;

    const news = await News.create({
      title,
      content,
      category: category || 'general',
      author: author || req.user.full_name,
      image_url,
      status: status || 'draft',
      published_at: status === 'published' ? new Date() : null
    });

    logger.info(`News created: "${title}" by admin ${req.user.id}`);

    res.status(201).json({
      success: true,
      data: news,
      message: 'News article created successfully'
    });
  } catch (error) {
    logger.error('Create news error:', error);
    next(error);
  }
};

/**
 * Update news article
 * PUT /api/admin/news/:id
 */
const updateNews = async (req, res, next) => {
  try {
    const newsId = req.params.id;
    const { title, content, category, author, image_url, status } = req.body;

    const news = await News.findByPk(newsId);
    if (!news) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'NEWS_NOT_FOUND',
          message: 'News article not found'
        }
      });
    }

    // Update published_at if status changes to published
    const updateData = {
      title: title || news.title,
      content: content !== undefined ? content : news.content,
      category: category || news.category,
      author: author || news.author,
      image_url: image_url !== undefined ? image_url : news.image_url,
      status: status || news.status
    };

    if (status === 'published' && news.status !== 'published') {
      updateData.published_at = new Date();
    }

    await news.update(updateData);

    logger.info(`News updated: "${news.title}" by admin ${req.user.id}`);

    res.json({
      success: true,
      data: news,
      message: 'News article updated successfully'
    });
  } catch (error) {
    logger.error('Update news error:', error);
    next(error);
  }
};

/**
 * Delete news article
 * DELETE /api/admin/news/:id
 */
const deleteNews = async (req, res, next) => {
  try {
    const newsId = req.params.id;

    const news = await News.findByPk(newsId);
    if (!news) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'NEWS_NOT_FOUND',
          message: 'News article not found'
        }
      });
    }

    await news.destroy();

    logger.info(`News deleted: "${news.title}" by admin ${req.user.id}`);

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
 * Batch delete news articles
 * DELETE /api/admin/news/batch
 */
const batchDeleteNews = async (req, res, next) => {
  try {
    const { news_ids } = req.body;

    if (!Array.isArray(news_ids) || news_ids.length === 0) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_INPUT',
          message: 'news_ids must be a non-empty array'
        }
      });
    }

    const deletedCount = await News.destroy({
      where: {
        id: {
          [Op.in]: news_ids
        }
      }
    });

    logger.info(`Batch deleted ${deletedCount} news articles by admin ${req.user.id}`);

    res.json({
      success: true,
      data: {
        deleted_count: deletedCount
      },
      message: `${deletedCount} news articles deleted successfully`
    });
  } catch (error) {
    logger.error('Batch delete news error:', error);
    next(error);
  }
};

module.exports = {
  createNews,
  updateNews,
  deleteNews,
  batchDeleteNews
};
