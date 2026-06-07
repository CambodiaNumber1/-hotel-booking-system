/**
 * Room Routes
 */

const express = require('express');
const { getAllRooms, getRoomById, createRoom, updateRoom, deleteRoom } = require('../controllers/roomController');
const { authMiddleware, adminMiddleware, optionalAuth } = require('../middleware/auth');

const router = express.Router();

/**
 * GET /api/rooms
 * Get all rooms (public)
 */
router.get('/', optionalAuth, getAllRooms);

/**
 * GET /api/rooms/:id
 * Get room by ID (public)
 */
router.get('/:id', getRoomById);

/**
 * POST /api/rooms
 * Create new room (Admin only)
 */
router.post('/', authMiddleware, adminMiddleware, createRoom);

/**
 * PUT /api/rooms/:id
 * Update room (Admin only)
 */
router.put('/:id', authMiddleware, adminMiddleware, updateRoom);

/**
 * DELETE /api/rooms/:id
 * Delete room (Admin only)
 */
router.delete('/:id', authMiddleware, adminMiddleware, deleteRoom);

module.exports = router;
