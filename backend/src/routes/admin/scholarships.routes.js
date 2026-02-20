/**
 * Admin scholarship management routes
 */
const express = require('express');
const router = express.Router();
const controller = require('../../controllers/admin/scholarship-admin.controller');
const { authenticate, isAdmin } = require('../../middlewares/auth.middleware');

// CRUD học bổng
router.get(
  '/',
  authenticate,
  isAdmin,
  controller.listScholarships
);

router.post(
  '/',
  authenticate,
  isAdmin,
  controller.createScholarship
);

// Applications (đặt trước route /:id để tránh conflict)
// List applications
router.get(
  '/applications',
  authenticate,
  isAdmin,
  controller.listApplications
);

// Update application status/notes
router.patch(
  '/applications/:id',
  authenticate,
  isAdmin,
  controller.updateApplication
);

// Detail / Update / Delete học bổng
router.get(
  '/:id',
  authenticate,
  isAdmin,
  controller.getScholarshipDetail
);

router.put(
  '/:id',
  authenticate,
  isAdmin,
  controller.updateScholarship
);

router.delete(
  '/:id',
  authenticate,
  isAdmin,
  controller.deleteScholarship
);

module.exports = router;












