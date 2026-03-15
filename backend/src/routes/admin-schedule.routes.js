// ========================================
// ADMIN SCHEDULE ROUTES
// Admin endpoints for schedule management (CRUD + batch operations)
// ========================================

const express = require('express');
const router = express.Router();
const adminScheduleController = require('../controllers/admin-schedule.controller');
const { authenticate, isAdmin } = require('../middlewares/auth.middleware');

/**
 * @route   GET /api/admin/schedules
 * @desc    Get all schedules with filters and pagination
 * @query   page, limit, course_id, day, room, instructor, semester, year, student_code, sort_by, sort_order
 * @access  Private (Admin only)
 * @example /api/admin/schedules?page=1&limit=20&day=monday&semester=1&year=2024
 */
router.get(
  '/',
  authenticate,
  isAdmin,
  adminScheduleController.getAllSchedules
);

/**
 * @route   GET /api/admin/schedules/statistics
 * @desc    Get schedule statistics (must be before /:id route)
 * @query   semester, year
 * @access  Private (Admin only)
 * @example /api/admin/schedules/statistics?semester=1&year=2024
 */
router.get(
  '/statistics',
  authenticate,
  isAdmin,
  adminScheduleController.getStatistics
);

/**
 * @route   GET /api/admin/schedules/:id
 * @desc    Get schedule by ID
 * @param   id - Schedule ID
 * @access  Private (Admin only)
 * @example /api/admin/schedules/123
 */
router.get(
  '/:id',
  authenticate,
  isAdmin,
  adminScheduleController.getScheduleById
);

/**
 * @route   POST /api/admin/schedules
 * @desc    Create new schedule
 * @body    student_id, course_id, day, start_time, end_time, room, instructor, semester, year, notes
 * @access  Private (Admin only)
 * @example POST /api/admin/schedules
 *          Body: {
 *            "student_id": 12,
 *            "course_id": 1,
 *            "day": "monday",
 *            "start_time": "07:00",
 *            "end_time": "09:30",
 *            "room": "A101",
 *            "instructor": "TS. Nguyễn Văn A",
 *            "semester": 1,
 *            "year": 2024
 *          }
 */
router.post(
  '/',
  authenticate,
  isAdmin,
  adminScheduleController.createSchedule
);

/**
 * @route   PUT /api/admin/schedules/:id
 * @desc    Update schedule
 * @param   id - Schedule ID
 * @body    course_id, day, start_time, end_time, room, instructor, semester, year, notes
 * @access  Private (Admin only)
 * @example PUT /api/admin/schedules/123
 *          Body: {
 *            "room": "B202",
 *            "instructor": "TS. Trần Thị B"
 *          }
 */
router.put(
  '/:id',
  authenticate,
  isAdmin,
  adminScheduleController.updateSchedule
);

/**
 * @route   DELETE /api/admin/schedules/:id
 * @desc    Delete schedule
 * @param   id - Schedule ID
 * @access  Private (Admin only)
 * @example DELETE /api/admin/schedules/123
 */
router.delete(
  '/:id',
  authenticate,
  isAdmin,
  adminScheduleController.deleteSchedule
);

/**
 * @route   POST /api/admin/schedules/batch-delete
 * @desc    Batch delete schedules
 * @body    schedule_ids (array of schedule IDs)
 * @access  Private (Admin only)
 * @example POST /api/admin/schedules/batch-delete
 *          Body: {
 *            "schedule_ids": [123, 124, 125]
 *          }
 */
router.post(
  '/batch-delete',
  authenticate,
  isAdmin,
  adminScheduleController.batchDeleteSchedules
);

/**
 * @route   POST /api/admin/schedules/batch-update
 * @desc    Batch update schedules (allowed fields: room, instructor, semester, year, notes)
 * @body    schedule_ids (array), updates (object with fields to update)
 * @access  Private (Admin only)
 * @example POST /api/admin/schedules/batch-update
 *          Body: {
 *            "schedule_ids": [123, 124, 125],
 *            "updates": {
 *              "room": "C301",
 *              "semester": 2
 *            }
 *          }
 */
router.post(
  '/batch-update',
  authenticate,
  isAdmin,
  adminScheduleController.batchUpdateSchedules
);

/**
 * @route   POST /api/admin/schedules/detect-conflicts
 * @desc    Detect schedule conflicts
 * @body    student_id (optional), day (optional), semester (optional), year (optional)
 * @access  Private (Admin only)
 * @example POST /api/admin/schedules/detect-conflicts
 *          Body: {
 *            "student_id": 12,
 *            "semester": 1,
 *            "year": 2024
 *          }
 */
router.post(
  '/detect-conflicts',
  authenticate,
  isAdmin,
  adminScheduleController.detectConflicts
);

module.exports = router;
