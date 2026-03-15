/**
 * Public Controllers Index
 * Export tất cả controllers cho public pages
 */

const landingController = require('./landing.controller');
const admissionController = require('./admission.controller');
const aboutController = require('./about.controller');
const contactController = require('./contact.controller');
const resourcesController = require('./resources.controller');
const featuresController = require('./features.controller');

module.exports = {
  landingController,
  admissionController,
  aboutController,
  contactController,
  resourcesController,
  featuresController
};
