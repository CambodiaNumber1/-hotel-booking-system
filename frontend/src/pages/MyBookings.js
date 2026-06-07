/**
 * Customer Bookings Dashboard
 * View own bookings
 */

import React, { useState, useEffect } from 'react';
import { bookingService } from '../services/api';
import Alert from '../components/Alert';
import '../styles/dashboard.css';

const MyBookings = () => {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    useEffect(() => {
        fetchBookings();
    }, []);

    const fetchBookings = async () => {
        try {
            setLoading(true);
            const response = await bookingService.getAllBookings();
            setBookings(response.data.data);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to load bookings');
        } finally {
            setLoading(false);
        }
    };

    const handleCancelBooking = async (bookingId) => {
        if (!window.confirm('Are you sure you want to cancel this booking?')) {
            return;
        }

        try {
            await bookingService.cancelBooking(bookingId);
            setSuccess('Booking cancelled successfully');
            fetchBookings();
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to cancel booking');
        }
    };

    const getStatusBadge = (status) => {
        const statusMap = {
            'confirmed': 'badge-success',
            'pending': 'badge-warning',
            'cancelled': 'badge-danger'
        };
        return statusMap[status] || 'badge-info';
    };

    return (
        <div className="dashboard-container">
            <h1>📋 My Bookings</h1>

            {error && <Alert message={error} type="error" onClose={() => setError('')} />}
            {success && <Alert message={success} type="success" onClose={() => setSuccess('')} />}

            {loading ? (
                <div className="loading">Loading your bookings...</div>
            ) : bookings.length === 0 ? (
                <div className="no-results">
                    <p>You haven't made any bookings yet.</p>
                    <a href="/rooms" className="btn btn-primary">Browse Rooms</a>
                </div>
            ) : (
                <div className="bookings-table-wrapper">
                    <table className="bookings-table">
                        <thead>
                            <tr>
                                <th>Room</th>
                                <th>Check-In</th>
                                <th>Check-Out</th>
                                <th>Guests</th>
                                <th>Total Price</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {bookings.map(booking => (
                                <tr key={booking.id}>
                                    <td className="room-name">Room {booking.roomNumber}</td>
                                    <td>{new Date(booking.checkInDate).toLocaleDateString()}</td>
                                    <td>{new Date(booking.checkOutDate).toLocaleDateString()}</td>
                                    <td>{booking.numberOfGuests}</td>
                                    <td className="price">${booking.totalPrice.toFixed(2)}</td>
                                    <td>
                                        <span className={`badge ${getStatusBadge(booking.bookingStatus)}`}>
                                            {booking.bookingStatus}
                                        </span>
                                    </td>
                                    <td>
                                        {booking.bookingStatus !== 'cancelled' && (
                                            <button
                                                onClick={() => handleCancelBooking(booking.id)}
                                                className="btn btn-danger btn-small"
                                            >
                                                Cancel
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

export default MyBookings;
