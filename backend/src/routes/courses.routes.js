/**
 * Public/Authenticated Courses Routes
 * Provides course data for dropdowns and lookups
 */
const express = require('express');
const router = express.Router();
const Course = require('../models/course.model');
const { authenticate } = require('../middlewares/auth.middleware');

/**
 * GET /api/courses - Get all active courses
 * Used for dropdown population in schedule creation
 */
router.get('/', authenticate, async (req, res) => {
  try {
    const courses = await Course.findAll({
      attributes: ['id', 'code', 'name', 'credits'],
      where: { status: 'active' },
      order: [['code', 'ASC']]
    });

    res.json({
      success: true,
      data: courses,
      message: 'Courses retrieved successfully'
    });
  } catch (error) {
    console.error('Get courses error:', error);
    res.status(500).json({
      success: false,
      data: null,
      message: 'Failed to retrieve courses',
      error: {
        code: 'FETCH_ERROR',
        details: [error.message]
      }
    });
  }
});

module.exports = router;
