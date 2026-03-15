/**
 * Public Routes Index
 * Tổng hợp tất cả routes cho public pages
 */

const express = require('express');

const router = express.Router();

// Import các routes
const landingRoutes = require('./landing.routes');
const admissionRoutes = require('./admission.routes');
const aboutRoutes = require('./about.routes');
const contactRoutes = require('./contact.routes');
const resourcesRoutes = require('./resources.routes');
const featuresRoutes = require('./features.routes');

// Mount routes
router.use('/landing', landingRoutes);
router.use('/admission', admissionRoutes);
router.use('/about', aboutRoutes);
router.use('/contact', contactRoutes);
router.use('/resources', resourcesRoutes);
router.use('/features', featuresRoutes);

// Health check endpoint
router.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'Public API is running',
    timestamp: new Date().toISOString(),
    endpoints: {
      landing: '/api/public/landing',
      admission: '/api/public/admission',
      about: '/api/public/about',
      contact: '/api/public/contact',
      resources: '/api/public/resources',
      features: '/api/public/features'
    }
  });
});

module.exports = router;
