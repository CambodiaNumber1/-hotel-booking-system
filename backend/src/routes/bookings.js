/**
 * Booking Routes
 */

const express = require('express');
const { getAllBookings, getBookingById, createBooking, updateBooking, cancelBooking } = require('../controllers/bookingController');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');

const router = express.Router();

/**
 * GET /api/bookings
 * Get all bookings (admin) or user's bookings
 */
router.get('/', authMiddleware, getAllBookings);

/**
 * GET /api/bookings/:id
 * Get booking by ID
 */
router.get('/:id', authMiddleware, getBookingById);

/**
 * POST /api/bookings
 * Create new booking (authenticated users)
 */
router.post('/', authMiddleware, createBooking);

/**
 * PUT /api/bookings/:id
 * Update booking (Admin or owner)
 */
router.put('/:id', authMiddleware, updateBooking);

/**
 * DELETE /api/bookings/:id
 * Cancel booking
 */
router.delete('/:id', authMiddleware, cancelBooking);

module.exports = router;
