/**
 * Rental API Routes
 * Endpoints for rental listing search and management
 */

const express = require('express');

const router = express.Router();
const rentalController = require('../controllers/rental.controller');
const { authenticate, isAdmin } = require('../middlewares/auth.middleware');

/**
 * @route   GET /api/rentals
 * @desc    Get all rentals with filters
 * @access  Public
 * @query   district, min_price, max_price, min_area, max_area, verified, page, limit
 */
router.get('/', rentalController.getRentals);

/**
 * @route   GET /api/rentals/:id
 * @desc    Get single rental by ID
 * @access  Public
 */
router.get('/:id', rentalController.getRentalById);

/**
 * @route   GET /api/rentals/stats
 * @desc    Get rental statistics
 * @access  Public
 */
router.get('/stats/summary', rentalController.getStats);

/**
 * @route   POST /api/rentals
 * @desc    Create new rental (manual entry)
 * @access  Admin only
 */
router.post('/', authenticate, isAdmin, rentalController.createRental);

/**
 * @route   PUT /api/rentals/:id
 * @desc    Update rental
 * @access  Admin only
 */
router.put('/:id', authenticate, isAdmin, rentalController.updateRental);

/**
 * @route   DELETE /api/rentals/:id
 * @desc    Delete rental (soft delete - set is_active=false)
 * @access  Admin only
 */
router.delete('/:id', authenticate, isAdmin, rentalController.deleteRental);

/**
 * @route   PATCH /api/rentals/:id/verify
 * @desc    Mark rental as verified
 * @access  Admin only
 */
router.patch('/:id/verify', authenticate, isAdmin, rentalController.verifyRental);

module.exports = router;
