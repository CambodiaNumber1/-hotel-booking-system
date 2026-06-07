/**
 * Room Controller
 * Handles hotel room management (CRUD operations)
 */

const { query } = require('../config/database');
const { isValidPrice } = require('../utils/validators');

/**
 * Get all rooms
 * GET /api/rooms
 */
const getAllRooms = async (req, res) => {
    try {
        const { available } = req.query;

        let sql = 'SELECT * FROM rooms';
        let params = [];

        if (available !== undefined) {
            sql += ' WHERE is_available = $1';
            params.push(available === 'true');
        }

        sql += ' ORDER BY room_number ASC';

        const result = await query(sql, params);

        res.status(200).json({
            status: 'success',
            data: result.rows.map(room => ({
                id: room.id,
                roomNumber: room.room_number,
                roomType: room.room_type,
                pricePerNight: room.price_per_night,
                capacity: room.capacity,
                description: room.description,
                amenities: room.amenities ? room.amenities.split(',') : [],
                isAvailable: room.is_available,
                createdAt: room.created_at
            }))
        });
    } catch (error) {
        console.error('Get rooms error:', error);
        res.status(500).json({
            status: 'error',
            message: 'Failed to fetch rooms'
        });
    }
};

/**
 * Get room by ID
 * GET /api/rooms/:id
 */
const getRoomById = async (req, res) => {
    try {
        const { id } = req.params;

        const result = await query(
            'SELECT * FROM rooms WHERE id = $1',
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                status: 'error',
                message: 'Room not found'
            });
        }

        const room = result.rows[0];

        res.status(200).json({
            status: 'success',
            data: {
                id: room.id,
                roomNumber: room.room_number,
                roomType: room.room_type,
                pricePerNight: room.price_per_night,
                capacity: room.capacity,
                description: room.description,
                amenities: room.amenities ? room.amenities.split(',') : [],
                isAvailable: room.is_available,
                createdAt: room.created_at
            }
        });
    } catch (error) {
        console.error('Get room error:', error);
        res.status(500).json({
            status: 'error',
            message: 'Failed to fetch room'
        });
    }
};

/**
 * Create new room (Admin only)
 * POST /api/rooms
 */
const createRoom = async (req, res) => {
    try {
        const { roomNumber, roomType, pricePerNight, capacity, description, amenities } = req.body;

        // Validation
        if (!roomNumber || !roomType || !pricePerNight || !capacity) {
            return res.status(400).json({
                status: 'error',
                message: 'Room number, type, price, and capacity are required'
            });
        }

        if (!isValidPrice(pricePerNight)) {
            return res.status(400).json({
                status: 'error',
                message: 'Price must be a positive number'
            });
        }

        if (capacity < 1) {
            return res.status(400).json({
                status: 'error',
                message: 'Capacity must be at least 1'
            });
        }

        // Check if room number already exists
        const existingRoom = await query(
            'SELECT id FROM rooms WHERE room_number = $1',
            [roomNumber]
        );

        if (existingRoom.rows.length > 0) {
            return res.status(409).json({
                status: 'error',
                message: 'Room number already exists'
            });
        }

        const result = await query(
            `INSERT INTO rooms (room_number, room_type, price_per_night, capacity, description, amenities, is_available)
       VALUES ($1, $2, $3, $4, $5, $6, true)
       RETURNING *`,
            [roomNumber, roomType, pricePerNight, capacity, description || null, amenities?.join(',') || null]
        );

        const room = result.rows[0];

        res.status(201).json({
            status: 'success',
            message: 'Room created successfully',
            data: {
                id: room.id,
                roomNumber: room.room_number,
                roomType: room.room_type,
                pricePerNight: room.price_per_night,
                capacity: room.capacity,
                description: room.description,
                amenities: room.amenities ? room.amenities.split(',') : [],
                isAvailable: room.is_available
            }
        });
    } catch (error) {
        console.error('Create room error:', error);
        res.status(500).json({
            status: 'error',
            message: 'Failed to create room'
        });
    }
};

/**
 * Update room (Admin only)
 * PUT /api/rooms/:id
 */
const updateRoom = async (req, res) => {
    try {
        const { id } = req.params;
        const { roomType, pricePerNight, capacity, description, amenities, isAvailable } = req.body;

        // Validation
        if (pricePerNight && !isValidPrice(pricePerNight)) {
            return res.status(400).json({
                status: 'error',
                message: 'Price must be a positive number'
            });
        }

        // Build update query
        let updateFields = [];
        let params = [];
        let paramCount = 1;

        if (roomType) {
            updateFields.push(`room_type = $${paramCount}`);
            params.push(roomType);
            paramCount++;
        }
        if (pricePerNight) {
            updateFields.push(`price_per_night = $${paramCount}`);
            params.push(pricePerNight);
            paramCount++;
        }
        if (capacity) {
            updateFields.push(`capacity = $${paramCount}`);
            params.push(capacity);
            paramCount++;
        }
        if (description) {
            updateFields.push(`description = $${paramCount}`);
            params.push(description);
            paramCount++;
        }
        if (amenities) {
            updateFields.push(`amenities = $${paramCount}`);
            params.push(amenities.join(','));
            paramCount++;
        }
        if (isAvailable !== undefined) {
            updateFields.push(`is_available = $${paramCount}`);
            params.push(isAvailable);
            paramCount++;
        }

        if (updateFields.length === 0) {
            return res.status(400).json({
                status: 'error',
                message: 'No fields to update'
            });
        }

        updateFields.push(`updated_at = CURRENT_TIMESTAMP`);
        params.push(id);

        const result = await query(
            `UPDATE rooms SET ${updateFields.join(', ')} WHERE id = $${paramCount} RETURNING *`,
            params
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                status: 'error',
                message: 'Room not found'
            });
        }

        const room = result.rows[0];

        res.status(200).json({
            status: 'success',
            message: 'Room updated successfully',
            data: {
                id: room.id,
                roomNumber: room.room_number,
                roomType: room.room_type,
                pricePerNight: room.price_per_night,
                capacity: room.capacity,
                description: room.description,
                amenities: room.amenities ? room.amenities.split(',') : [],
                isAvailable: room.is_available
            }
        });
    } catch (error) {
        console.error('Update room error:', error);
        res.status(500).json({
            status: 'error',
            message: 'Failed to update room'
        });
    }
};

/**
 * Delete room (Admin only)
 * DELETE /api/rooms/:id
 */
const deleteRoom = async (req, res) => {
    try {
        const { id } = req.params;

        const result = await query(
            'DELETE FROM rooms WHERE id = $1 RETURNING id',
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                status: 'error',
                message: 'Room not found'
            });
        }

        res.status(200).json({
            status: 'success',
            message: 'Room deleted successfully'
        });
    } catch (error) {
        console.error('Delete room error:', error);
        res.status(500).json({
            status: 'error',
            message: 'Failed to delete room'
        });
    }
};

module.exports = {
    getAllRooms,
    getRoomById,
    createRoom,
    updateRoom,
    deleteRoom
};
