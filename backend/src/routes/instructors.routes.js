/**
 * Public/Authenticated Instructors Routes
 * Provides instructor data for dropdowns and lookups
 */
const express = require('express');
const router = express.Router();
const Instructor = require('../models/instructor.model');
const User = require('../models/user.model');
const { authenticate } = require('../middlewares/auth.middleware');

/**
 * GET /api/instructors - Get all active instructors
 * Used for dropdown population in schedule creation
 */
router.get('/', authenticate, async (req, res) => {
  try {
    const instructors = await Instructor.findAll({
      attributes: ['id', 'instructor_code', 'department', 'specialization'],
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'full_name', 'email'],
          required: false
        }
      ],
      where: { status: 'active' },
      order: [[{ model: User, as: 'user' }, 'full_name', 'ASC']]
    });

    res.json({
      success: true,
      data: instructors,
      message: 'Instructors retrieved successfully'
    });
  } catch (error) {
    console.error('Get instructors error:', error);
    res.status(500).json({
      success: false,
      data: null,
      message: 'Failed to retrieve instructors',
      error: {
        code: 'FETCH_ERROR',
        details: [error.message]
      }
    });
  }
});

module.exports = router;
