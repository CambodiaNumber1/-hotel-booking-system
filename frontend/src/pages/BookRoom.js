/**
 * Booking Form Page
 * Book a selected room
 */

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { roomService, bookingService } from '../services/api';
import Alert from '../components/Alert';
import '../styles/booking.css';

const BookRoom = () => {
    const { roomId } = useParams();
    const navigate = useNavigate();
    const [room, setRoom] = useState(null);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const [formData, setFormData] = useState({
        checkInDate: '',
        checkOutDate: '',
        numberOfGuests: 1,
        specialRequests: ''
    });

    useEffect(() => {
        fetchRoom();
    }, [roomId]);

    const fetchRoom = async () => {
        try {
            const response = await roomService.getRoomById(roomId);
            setRoom(response.data.data);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to load room');
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const calculateNights = () => {
        if (!formData.checkInDate || !formData.checkOutDate) return 0;
        const checkIn = new Date(formData.checkInDate);
        const checkOut = new Date(formData.checkOutDate);
        const nights = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24));
        return nights > 0 ? nights : 0;
    };

    const calculateTotal = () => {
        if (!room) return 0;
        return calculateNights() * room.pricePerNight;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        // Validation
        if (!formData.checkInDate || !formData.checkOutDate) {
            setError('Please select check-in and check-out dates');
            return;
        }

        if (new Date(formData.checkInDate) >= new Date(formData.checkOutDate)) {
            setError('Check-out date must be after check-in date');
            return;
        }

        if (formData.numberOfGuests < 1 || formData.numberOfGuests > room.capacity) {
            setError(`Number of guests must be between 1 and ${room.capacity}`);
            return;
        }

        setSubmitting(true);

        try {
            await bookingService.createBooking(
                parseInt(roomId),
                formData.checkInDate,
                formData.checkOutDate,
                parseInt(formData.numberOfGuests),
                formData.specialRequests || null
            );

            setSuccess('Room booked successfully! Redirecting...');
            setTimeout(() => {
                navigate('/my-bookings');
            }, 2000);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to create booking');
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) return <div className="loading">Loading room details...</div>;
    if (!room) return <div className="error">Room not found</div>;

    const nights = calculateNights();
    const total = calculateTotal();

    return (
        <div className="booking-container">
            <div className="booking-content">
                <h1>📅 Book Room {room.roomNumber}</h1>

                {error && <Alert message={error} type="error" onClose={() => setError('')} />}
                {success && <Alert message={success} type="success" onClose={() => setSuccess('')} />}

                <div className="booking-grid">
                    <div className="room-summary">
                        <h3>Room Details</h3>
                        <div className="summary-item">
                            <span className="label">Room Type:</span>
                            <span className="value">{room.roomType}</span>
                        </div>
                        <div className="summary-item">
                            <span className="label">Capacity:</span>
                            <span className="value">👥 {room.capacity} guests</span>
                        </div>
                        <div className="summary-item">
                            <span className="label">Price per Night:</span>
                            <span className="value price">${room.pricePerNight}</span>
                        </div>
                        <div className="summary-item">
                            <span className="label">Description:</span>
                            <span className="value">{room.description}</span>
                        </div>
                        {room.amenities && room.amenities.length > 0 && (
                            <div className="summary-item">
                                <span className="label">Amenities:</span>
                                <div className="value amenities-list">
                                    {room.amenities.map((amenity, idx) => (
                                        <span key={idx} className="amenity-tag">{amenity}</span>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    <form onSubmit={handleSubmit} className="booking-form">
                        <h3>Booking Details</h3>

                        <div className="form-group">
                            <label htmlFor="checkInDate">Check-In Date</label>
                            <input
                                id="checkInDate"
                                type="date"
                                name="checkInDate"
                                value={formData.checkInDate}
                                onChange={handleChange}
                                min={new Date().toISOString().split('T')[0]}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="checkOutDate">Check-Out Date</label>
                            <input
                                id="checkOutDate"
                                type="date"
                                name="checkOutDate"
                                value={formData.checkOutDate}
                                onChange={handleChange}
                                min={formData.checkInDate || new Date().toISOString().split('T')[0]}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="numberOfGuests">Number of Guests</label>
                            <input
                                id="numberOfGuests"
                                type="number"
                                name="numberOfGuests"
                                value={formData.numberOfGuests}
                                onChange={handleChange}
                                min="1"
                                max={room.capacity}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="specialRequests">Special Requests</label>
                            <textarea
                                id="specialRequests"
                                name="specialRequests"
                                value={formData.specialRequests}
                                onChange={handleChange}
                                placeholder="Any special requests? (optional)"
                                rows="3"
                            />
                        </div>

                        <div className="price-summary">
                            <div className="summary-row">
                                <span>Nights:</span>
                                <span className="value">{nights}</span>
                            </div>
                            <div className="summary-row">
                                <span>Price per Night:</span>
                                <span className="value">${room.pricePerNight}</span>
                            </div>
                            <div className="summary-row total">
                                <span>Total Price:</span>
                                <span className="value">${total.toFixed(2)}</span>
                            </div>
                        </div>

                        <button
                            type="submit"
                            className="btn btn-primary btn-block"
                            disabled={submitting}
                        >
                            {submitting ? 'Processing...' : 'Confirm Booking'}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default BookRoom;
