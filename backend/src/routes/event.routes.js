/**
 * ========================================
 * EVENT ROUTES
 * Student event viewing and registration endpoints
 * ========================================
 */

const express = require('express');
const router = express.Router();
const eventController = require('../controllers/event.controller');
const { authenticate, isStudent } = require('../middlewares/auth.middleware');

/**
 * @route   GET /api/students/events
 * @desc    Get all events
 * @query   category, status, month, year
 * @access  Private (Student)
 */
router.get(
  '/',
  authenticate,
  isStudent,
  eventController.getEvents
);

/**
 * @route   GET /api/students/events/calendar
 * @desc    Get events calendar
 * @query   year
 * @access  Private (Student)
 */
router.get(
  '/calendar',
  authenticate,
  isStudent,
  eventController.getEventCalendar
);

/**
 * @route   GET /api/students/events/my-registrations
 * @desc    Get student's event registrations
 * @access  Private (Student)
 */
router.get(
  '/my-registrations',
  authenticate,
  isStudent,
  eventController.getMyRegistrations
);

/**
 * @route   GET /api/students/events/:id
 * @desc    Get event details
 * @access  Private (Student)
 */
router.get(
  '/:id',
  authenticate,
  isStudent,
  eventController.getEventById
);

/**
 * @route   POST /api/students/events/:id/register
 * @desc    Register for event
 * @access  Private (Student)
 */
router.post(
  '/:id/register',
  authenticate,
  isStudent,
  eventController.registerForEvent
);

/**
 * @route   DELETE /api/students/events/registrations/:id
 * @desc    Cancel event registration
 * @access  Private (Student)
 */
router.delete(
  '/registrations/:id',
  authenticate,
  isStudent,
  eventController.cancelRegistration
);

module.exports = router;
