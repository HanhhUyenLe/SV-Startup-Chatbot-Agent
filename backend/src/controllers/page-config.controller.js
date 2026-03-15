const PageConfig = require('../models/page-config.model');
const { Op } = require('sequelize');

/**
 * Page Config Controller
 * Quản lý cấu hình trạng thái bật/tắt các trang
 */

/**
 * Get all page configurations
 * @route GET /api/page-configs
 */
exports.getAllPageConfigs = async (req, res) => {
  try {
    const { category, enabled } = req.query;

    const where = {};
    
    if (category) {
      where.page_category = category;
    }
    
    if (enabled !== undefined) {
      where.is_enabled = enabled === 'true';
    }

    const pageConfigs = await PageConfig.findAll({
      where,
      order: [
        ['page_category', 'ASC'],
        ['display_order', 'ASC'],
        ['page_name', 'ASC']
      ]
    });

    res.json({
      success: true,
      data: pageConfigs,
      count: pageConfigs.length
    });
  } catch (error) {
    console.error('Error fetching page configs:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch page configurations',
      error: error.message
    });
  }
};

/**
 * Get page config by key
 * @route GET /api/page-configs/:pageKey
 */
exports.getPageConfigByKey = async (req, res) => {
  try {
    const { pageKey } = req.params;

    const pageConfig = await PageConfig.findOne({
      where: { page_key: pageKey }
    });

    if (!pageConfig) {
      return res.status(404).json({
        success: false,
        message: 'Page configuration not found'
      });
    }

    res.json({
      success: true,
      data: pageConfig
    });
  } catch (error) {
    console.error('Error fetching page config:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch page configuration',
      error: error.message
    });
  }
};

/**
 * Check if page is enabled
 * @route GET /api/page-configs/:pageKey/enabled
 */
exports.checkPageEnabled = async (req, res) => {
  try {
    const { pageKey } = req.params;

    const pageConfig = await PageConfig.findOne({
      where: { page_key: pageKey },
      attributes: ['page_key', 'is_enabled']
    });

    // If config not found, assume page is enabled (default behavior)
    const isEnabled = pageConfig ? pageConfig.is_enabled : true;

    res.json({
      success: true,
      data: {
        page_key: pageKey,
        is_enabled: isEnabled
      }
    });
  } catch (error) {
    console.error('Error checking page enabled status:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to check page status',
      error: error.message
    });
  }
};

/**
 * Create new page configuration
 * @route POST /api/page-configs
 */
exports.createPageConfig = async (req, res) => {
  try {
    const {
      page_key,
      page_name,
      page_route,
      page_category,
      is_enabled,
      description,
      icon,
      display_order
    } = req.body;

    // Check if page_key already exists
    const existing = await PageConfig.findOne({
      where: { page_key }
    });

    if (existing) {
      return res.status(400).json({
        success: false,
        message: 'Page configuration with this key already exists'
      });
    }

    const pageConfig = await PageConfig.create({
      page_key,
      page_name,
      page_route,
      page_category,
      is_enabled: is_enabled !== undefined ? is_enabled : true,
      description,
      icon,
      display_order: display_order || 0
    });

    res.status(201).json({
      success: true,
      message: 'Page configuration created successfully',
      data: pageConfig
    });
  } catch (error) {
    console.error('Error creating page config:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create page configuration',
      error: error.message
    });
  }
};

/**
 * Update page configuration
 * @route PUT /api/page-configs/:pageKey
 */
exports.updatePageConfig = async (req, res) => {
  try {
    const { pageKey } = req.params;
    const {
      page_name,
      page_route,
      page_category,
      is_enabled,
      description,
      icon,
      display_order
    } = req.body;

    const pageConfig = await PageConfig.findOne({
      where: { page_key: pageKey }
    });

    if (!pageConfig) {
      return res.status(404).json({
        success: false,
        message: 'Page configuration not found'
      });
    }

    // Update fields
    if (page_name !== undefined) pageConfig.page_name = page_name;
    if (page_route !== undefined) pageConfig.page_route = page_route;
    if (page_category !== undefined) pageConfig.page_category = page_category;
    if (is_enabled !== undefined) pageConfig.is_enabled = is_enabled;
    if (description !== undefined) pageConfig.description = description;
    if (icon !== undefined) pageConfig.icon = icon;
    if (display_order !== undefined) pageConfig.display_order = display_order;

    await pageConfig.save();

    res.json({
      success: true,
      message: 'Page configuration updated successfully',
      data: pageConfig
    });
  } catch (error) {
    console.error('Error updating page config:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update page configuration',
      error: error.message
    });
  }
};

/**
 * Toggle page enabled/disabled status
 * @route PATCH /api/page-configs/:pageKey/toggle
 */
exports.togglePageStatus = async (req, res) => {
  try {
    const { pageKey } = req.params;

    const pageConfig = await PageConfig.findOne({
      where: { page_key: pageKey }
    });

    if (!pageConfig) {
      return res.status(404).json({
        success: false,
        message: 'Page configuration not found'
      });
    }

    // Toggle the status
    pageConfig.is_enabled = !pageConfig.is_enabled;
    await pageConfig.save();

    res.json({
      success: true,
      message: `Page ${pageConfig.is_enabled ? 'enabled' : 'disabled'} successfully`,
      data: pageConfig
    });
  } catch (error) {
    console.error('Error toggling page status:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to toggle page status',
      error: error.message
    });
  }
};

/**
 * Delete page configuration
 * @route DELETE /api/page-configs/:pageKey
 */
exports.deletePageConfig = async (req, res) => {
  try {
    const { pageKey } = req.params;

    const pageConfig = await PageConfig.findOne({
      where: { page_key: pageKey }
    });

    if (!pageConfig) {
      return res.status(404).json({
        success: false,
        message: 'Page configuration not found'
      });
    }

    await pageConfig.destroy();

    res.json({
      success: true,
      message: 'Page configuration deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting page config:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete page configuration',
      error: error.message
    });
  }
};

/**
 * Bulk update page configurations (useful for initialization)
 * @route POST /api/page-configs/bulk
 */
exports.bulkUpsertPageConfigs = async (req, res) => {
  try {
    const { configs } = req.body;

    if (!Array.isArray(configs) || configs.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Configs must be a non-empty array'
      });
    }

    const results = [];
    
    for (const config of configs) {
      const [pageConfig, created] = await PageConfig.upsert({
        page_key: config.page_key,
        page_name: config.page_name,
        page_route: config.page_route,
        page_category: config.page_category,
        is_enabled: config.is_enabled !== undefined ? config.is_enabled : true,
        description: config.description,
        icon: config.icon,
        display_order: config.display_order || 0
      });

      results.push({
        page_key: config.page_key,
        created,
        updated: !created
      });
    }

    res.json({
      success: true,
      message: 'Page configurations processed successfully',
      data: results
    });
  } catch (error) {
    console.error('Error bulk upserting page configs:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to bulk update page configurations',
      error: error.message
    });
  }
};
