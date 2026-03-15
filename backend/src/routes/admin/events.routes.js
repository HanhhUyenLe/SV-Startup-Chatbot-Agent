/**
 * Admin event management routes
 */
const express = require('express');
const router = express.Router();
const controller = require('../../controllers/admin/event-admin.controller');
const { authenticate, isAdmin } = require('../../middlewares/auth.middleware');

// Registrations list/update (đặt trước để tránh conflict)
router.get(
  '/registrations',
  authenticate,
  isAdmin,
  controller.listRegistrations
);

router.patch(
  '/registrations/:id',
  authenticate,
  isAdmin,
  controller.updateRegistration
);

// Events CRUD
router.get(
  '/',
  authenticate,
  isAdmin,
  controller.listEvents
);

router.post(
  '/',
  authenticate,
  isAdmin,
  controller.createEvent
);

router.get(
  '/:id',
  authenticate,
  isAdmin,
  controller.getEventDetail
);

router.put(
  '/:id',
  authenticate,
  isAdmin,
  controller.updateEvent
);

router.delete(
  '/:id',
  authenticate,
  isAdmin,
  controller.deleteEvent
);

module.exports = router;

