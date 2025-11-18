const { Op } = require('sequelize');
const { FAQ } = require('../../models');
const logger = require('../../config/logger');

/**
 * Create FAQ
 * POST /api/admin/faqs
 */
const createFAQ = async (req, res, next) => {
  try {
    const { question, answer, category, order, status } = req.body;

    const faq = await FAQ.create({
      question,
      answer,
      category: category || 'general',
      order: order || 0,
      status: status || 'active'
    });

    logger.info(`FAQ created by admin ${req.user.id}`);

    res.status(201).json({
      success: true,
      data: faq,
      message: 'FAQ created successfully'
    });
  } catch (error) {
    logger.error('Create FAQ error:', error);
    next(error);
  }
};

/**
 * Update FAQ
 * PUT /api/admin/faqs/:id
 */
const updateFAQ = async (req, res, next) => {
  try {
    const faqId = req.params.id;
    const { question, answer, category, order, status } = req.body;

    const faq = await FAQ.findByPk(faqId);
    if (!faq) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'FAQ_NOT_FOUND',
          message: 'FAQ not found'
        }
      });
    }

    await faq.update({
      question: question || faq.question,
      answer: answer !== undefined ? answer : faq.answer,
      category: category || faq.category,
      order: order !== undefined ? order : faq.order,
      status: status || faq.status
    });

    logger.info(`FAQ updated by admin ${req.user.id}`);

    res.json({
      success: true,
      data: faq,
      message: 'FAQ updated successfully'
    });
  } catch (error) {
    logger.error('Update FAQ error:', error);
    next(error);
  }
};

/**
 * Delete FAQ
 * DELETE /api/admin/faqs/:id
 */
const deleteFAQ = async (req, res, next) => {
  try {
    const faqId = req.params.id;

    const faq = await FAQ.findByPk(faqId);
    if (!faq) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'FAQ_NOT_FOUND',
          message: 'FAQ not found'
        }
      });
    }

    await faq.destroy();

    logger.info(`FAQ deleted by admin ${req.user.id}`);

    res.json({
      success: true,
      message: 'FAQ deleted successfully'
    });
  } catch (error) {
    logger.error('Delete FAQ error:', error);
    next(error);
  }
};

/**
 * Batch delete FAQs
 * DELETE /api/admin/faqs/batch
 */
const batchDeleteFAQs = async (req, res, next) => {
  try {
    const { faq_ids } = req.body;

    if (!Array.isArray(faq_ids) || faq_ids.length === 0) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_INPUT',
          message: 'faq_ids must be a non-empty array'
        }
      });
    }

    const deletedCount = await FAQ.destroy({
      where: {
        id: {
          [Op.in]: faq_ids
        }
      }
    });

    logger.info(`Batch deleted ${deletedCount} FAQs by admin ${req.user.id}`);

    res.json({
      success: true,
      data: {
        deleted_count: deletedCount
      },
      message: `${deletedCount} FAQs deleted successfully`
    });
  } catch (error) {
    logger.error('Batch delete FAQs error:', error);
    next(error);
  }
};

module.exports = {
  createFAQ,
  updateFAQ,
  deleteFAQ,
  batchDeleteFAQs
};
