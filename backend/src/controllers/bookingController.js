/**
 * Booking Controller
 * Handles booking management (CRUD operations)
 */

const { query } = require('../config/database');
const { isValidDate, isDateBefore } = require('../utils/validators');

/**
 * Get all bookings (Admin) or user's bookings
 * GET /api/bookings
 */
const getAllBookings = async (req, res) => {
    try {
        let sql = 'SELECT b.*, u.email, u.first_name, u.last_name, r.room_number FROM bookings b JOIN users u ON b.user_id = u.id JOIN rooms r ON b.room_id = r.id';
        let params = [];

        // Non-admin users can only see their own bookings
        if (req.user.role !== 'admin') {
            sql += ' WHERE b.user_id = $1';
            params.push(req.user.id);
        }

        sql += ' ORDER BY b.created_at DESC';

        const result = await query(sql, params);

        res.status(200).json({
            status: 'success',
            data: result.rows.map(booking => ({
                id: booking.id,
                userId: booking.user_id,
                userEmail: booking.email,
                userName: `${booking.first_name} ${booking.last_name}`,
                roomId: booking.room_id,
                roomNumber: booking.room_number,
                checkInDate: booking.check_in_date,
                checkOutDate: booking.check_out_date,
                numberOfGuests: booking.number_of_guests,
                totalPrice: booking.total_price,
                bookingStatus: booking.booking_status,
                specialRequests: booking.special_requests,
                createdAt: booking.created_at
            }))
        });
    } catch (error) {
        console.error('Get bookings error:', error);
        res.status(500).json({
            status: 'error',
            message: 'Failed to fetch bookings'
        });
    }
};

/**
 * Get booking by ID
 * GET /api/bookings/:id
 */
const getBookingById = async (req, res) => {
    try {
        const { id } = req.params;

        const result = await query(
            `SELECT b.*, u.email, u.first_name, u.last_name, r.room_number 
       FROM bookings b 
       JOIN users u ON b.user_id = u.id 
       JOIN rooms r ON b.room_id = r.id 
       WHERE b.id = $1`,
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                status: 'error',
                message: 'Booking not found'
            });
        }

        const booking = result.rows[0];

        // Check authorization
        if (req.user.role !== 'admin' && req.user.id !== booking.user_id) {
            return res.status(403).json({
                status: 'error',
                message: 'Not authorized to view this booking'
            });
        }

        res.status(200).json({
            status: 'success',
            data: {
                id: booking.id,
                userId: booking.user_id,
                userEmail: booking.email,
                userName: `${booking.first_name} ${booking.last_name}`,
                roomId: booking.room_id,
                roomNumber: booking.room_number,
                checkInDate: booking.check_in_date,
                checkOutDate: booking.check_out_date,
                numberOfGuests: booking.number_of_guests,
                totalPrice: booking.total_price,
                bookingStatus: booking.booking_status,
                specialRequests: booking.special_requests,
                createdAt: booking.created_at
            }
        });
    } catch (error) {
        console.error('Get booking error:', error);
        res.status(500).json({
            status: 'error',
            message: 'Failed to fetch booking'
        });
    }
};

/**
 * Create new booking
 * POST /api/bookings
 */
const createBooking = async (req, res) => {
    try {
        const { roomId, checkInDate, checkOutDate, numberOfGuests, specialRequests } = req.body;
        const userId = req.user.id;

        // Validation
        if (!roomId || !checkInDate || !checkOutDate || !numberOfGuests) {
            return res.status(400).json({
                status: 'error',
                message: 'Room ID, check-in date, check-out date, and number of guests are required'
            });
        }

        if (!isValidDate(checkInDate) || !isValidDate(checkOutDate)) {
            return res.status(400).json({
                status: 'error',
                message: 'Invalid date format. Use YYYY-MM-DD'
            });
        }

        if (!isDateBefore(checkInDate, checkOutDate)) {
            return res.status(400).json({
                status: 'error',
                message: 'Check-out date must be after check-in date'
            });
        }

        if (numberOfGuests < 1) {
            return res.status(400).json({
                status: 'error',
                message: 'Number of guests must be at least 1'
            });
        }

        // Get room details
        const roomResult = await query(
            'SELECT price_per_night, capacity FROM rooms WHERE id = $1',
            [roomId]
        );

        if (roomResult.rows.length === 0) {
            return res.status(404).json({
                status: 'error',
                message: 'Room not found'
            });
        }

        const room = roomResult.rows[0];

        // Check room capacity
        if (numberOfGuests > room.capacity) {
            return res.status(400).json({
                status: 'error',
                message: `Room capacity is ${room.capacity} guests`
            });
        }

        // Check for conflicting bookings
        const conflictResult = await query(
            `SELECT id FROM bookings 
       WHERE room_id = $1 
       AND booking_status != 'cancelled'
       AND check_in_date < $3 
       AND check_out_date > $2`,
            [roomId, checkInDate, checkOutDate]
        );

        if (conflictResult.rows.length > 0) {
            return res.status(409).json({
                status: 'error',
                message: 'Room is already booked for the selected dates'
            });
        }

        // Calculate total price
        const checkIn = new Date(checkInDate);
        const checkOut = new Date(checkOutDate);
        const nights = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24));
        const totalPrice = nights * room.price_per_night;

        // Create booking
        const result = await query(
            `INSERT INTO bookings (user_id, room_id, check_in_date, check_out_date, number_of_guests, total_price, special_requests, booking_status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, 'confirmed')
       RETURNING *`,
            [userId, roomId, checkInDate, checkOutDate, numberOfGuests, totalPrice, specialRequests || null]
        );

        const booking = result.rows[0];

        res.status(201).json({
            status: 'success',
            message: 'Booking created successfully',
            data: {
                id: booking.id,
                roomId: booking.room_id,
                checkInDate: booking.check_in_date,
                checkOutDate: booking.check_out_date,
                numberOfGuests: booking.number_of_guests,
                totalPrice: booking.total_price,
                bookingStatus: booking.booking_status,
                specialRequests: booking.special_requests
            }
        });
    } catch (error) {
        console.error('Create booking error:', error);
        res.status(500).json({
            status: 'error',
            message: 'Failed to create booking'
        });
    }
};

/**
 * Update booking (Admin or owner)
 * PUT /api/bookings/:id
 */
const updateBooking = async (req, res) => {
    try {
        const { id } = req.params;
        const { checkInDate, checkOutDate, numberOfGuests, bookingStatus, specialRequests } = req.body;

        // Get current booking
        const bookingResult = await query(
            'SELECT * FROM bookings WHERE id = $1',
            [id]
        );

        if (bookingResult.rows.length === 0) {
            return res.status(404).json({
                status: 'error',
                message: 'Booking not found'
            });
        }

        const booking = bookingResult.rows[0];

        // Check authorization
        if (req.user.role !== 'admin' && req.user.id !== booking.user_id) {
            return res.status(403).json({
                status: 'error',
                message: 'Not authorized to update this booking'
            });
        }

        // Build update query
        let updateFields = [];
        let params = [];
        let paramCount = 1;

        if (checkInDate) {
            if (!isValidDate(checkInDate)) {
                return res.status(400).json({
                    status: 'error',
                    message: 'Invalid date format'
                });
            }
            updateFields.push(`check_in_date = $${paramCount}`);
            params.push(checkInDate);
            paramCount++;
        }

        if (checkOutDate) {
            if (!isValidDate(checkOutDate)) {
                return res.status(400).json({
                    status: 'error',
                    message: 'Invalid date format'
                });
            }
            updateFields.push(`check_out_date = $${paramCount}`);
            params.push(checkOutDate);
            paramCount++;
        }

        if (numberOfGuests) {
            updateFields.push(`number_of_guests = $${paramCount}`);
            params.push(numberOfGuests);
            paramCount++;
        }

        if (bookingStatus) {
            updateFields.push(`booking_status = $${paramCount}`);
            params.push(bookingStatus);
            paramCount++;
        }

        if (specialRequests !== undefined) {
            updateFields.push(`special_requests = $${paramCount}`);
            params.push(specialRequests || null);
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
            `UPDATE bookings SET ${updateFields.join(', ')} WHERE id = $${paramCount} RETURNING *`,
            params
        );

        const updatedBooking = result.rows[0];

        res.status(200).json({
            status: 'success',
            message: 'Booking updated successfully',
            data: {
                id: updatedBooking.id,
                roomId: updatedBooking.room_id,
                checkInDate: updatedBooking.check_in_date,
                checkOutDate: updatedBooking.check_out_date,
                numberOfGuests: updatedBooking.number_of_guests,
                totalPrice: updatedBooking.total_price,
                bookingStatus: updatedBooking.booking_status
            }
        });
    } catch (error) {
        console.error('Update booking error:', error);
        res.status(500).json({
            status: 'error',
            message: 'Failed to update booking'
        });
    }
};

/**
 * Cancel booking
 * DELETE /api/bookings/:id
 */
const cancelBooking = async (req, res) => {
    try {
        const { id } = req.params;

        // Get booking
        const bookingResult = await query(
            'SELECT * FROM bookings WHERE id = $1',
            [id]
        );

        if (bookingResult.rows.length === 0) {
            return res.status(404).json({
                status: 'error',
                message: 'Booking not found'
            });
        }

        const booking = bookingResult.rows[0];

        // Check authorization
        if (req.user.role !== 'admin' && req.user.id !== booking.user_id) {
            return res.status(403).json({
                status: 'error',
                message: 'Not authorized to cancel this booking'
            });
        }

        // Update status to cancelled
        await query(
            'UPDATE bookings SET booking_status = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2',
            ['cancelled', id]
        );

        res.status(200).json({
            status: 'success',
            message: 'Booking cancelled successfully'
        });
    } catch (error) {
        console.error('Cancel booking error:', error);
        res.status(500).json({
            status: 'error',
            message: 'Failed to cancel booking'
        });
    }
};

module.exports = {
    getAllBookings,
    getBookingById,
    createBooking,
    updateBooking,
    cancelBooking
};
