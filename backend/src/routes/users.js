/**
 * User Routes
 */

const express = require('express');
const { getAllUsers, getUserById, updateUser, deleteUser } = require('../controllers/userController');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');

const router = express.Router();

/**
 * GET /api/users
 * Get all users (Admin only)
 */
router.get('/', authMiddleware, adminMiddleware, getAllUsers);

/**
 * GET /api/users/:id
 * Get user by ID
 */
router.get('/:id', authMiddleware, getUserById);

/**
 * PUT /api/users/:id
 * Update user (self or admin)
 */
router.put('/:id', authMiddleware, updateUser);

/**
 * DELETE /api/users/:id
 * Delete user (Admin only)
 */
router.delete('/:id', authMiddleware, adminMiddleware, deleteUser);

module.exports = router;
