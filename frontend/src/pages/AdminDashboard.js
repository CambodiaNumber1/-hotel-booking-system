/**
 * Admin Dashboard
 * Manage rooms and bookings
 */

import React, { useState, useEffect } from 'react';
import { roomService, bookingService } from '../services/api';
import Alert from '../components/Alert';
import '../styles/admin-dashboard.css';

const AdminDashboard = () => {
    const [activeTab, setActiveTab] = useState('rooms');
    const [rooms, setRooms] = useState([]);
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [showCreateRoom, setShowCreateRoom] = useState(false);
    const [editingRoom, setEditingRoom] = useState(null);

    const [roomFormData, setRoomFormData] = useState({
        roomNumber: '',
        roomType: '',
        pricePerNight: '',
        capacity: '',
        description: '',
        amenities: ''
    });

    useEffect(() => {
        if (activeTab === 'rooms') {
            fetchRooms();
        } else {
            fetchBookings();
        }
    }, [activeTab]);

    const fetchRooms = async () => {
        try {
            setLoading(true);
            const response = await roomService.getAllRooms();
            setRooms(response.data.data);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to load rooms');
        } finally {
            setLoading(false);
        }
    };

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

    const handleRoomFormChange = (e) => {
        const { name, value } = e.target;
        setRoomFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleCreateOrUpdateRoom = async (e) => {
        e.preventDefault();
        setError('');

        const amenities = roomFormData.amenities.split(',').map(a => a.trim()).filter(a => a);

        try {
            if (editingRoom) {
                await roomService.updateRoom(
                    editingRoom.id,
                    roomFormData.roomType,
                    parseFloat(roomFormData.pricePerNight),
                    parseInt(roomFormData.capacity),
                    roomFormData.description,
                    amenities
                );
                setSuccess('Room updated successfully');
            } else {
                await roomService.createRoom(
                    roomFormData.roomNumber,
                    roomFormData.roomType,
                    parseFloat(roomFormData.pricePerNight),
                    parseInt(roomFormData.capacity),
                    roomFormData.description,
                    amenities
                );
                setSuccess('Room created successfully');
            }

            setShowCreateRoom(false);
            setEditingRoom(null);
            setRoomFormData({
                roomNumber: '',
                roomType: '',
                pricePerNight: '',
                capacity: '',
                description: '',
                amenities: ''
            });
            fetchRooms();
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to save room');
        }
    };

    const handleEditRoom = (room) => {
        setEditingRoom(room);
        setRoomFormData({
            roomNumber: room.roomNumber,
            roomType: room.roomType,
            pricePerNight: room.pricePerNight,
            capacity: room.capacity,
            description: room.description,
            amenities: room.amenities.join(', ')
        });
        setShowCreateRoom(true);
    };

    const handleDeleteRoom = async (roomId) => {
        if (!window.confirm('Are you sure you want to delete this room?')) {
            return;
        }

        try {
            await roomService.deleteRoom(roomId);
            setSuccess('Room deleted successfully');
            fetchRooms();
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to delete room');
        }
    };

    const handleUpdateBookingStatus = async (bookingId, newStatus) => {
        try {
            await bookingService.updateBooking(bookingId, null, null, null, newStatus, null);
            setSuccess('Booking status updated');
            fetchBookings();
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to update booking');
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
        <div className="admin-dashboard">
            <h1>⚙️ Admin Dashboard</h1>

            {error && <Alert message={error} type="error" onClose={() => setError('')} />}
            {success && <Alert message={success} type="success" onClose={() => setSuccess('')} />}

            <div className="admin-tabs">
                <button
                    className={`tab-button ${activeTab === 'rooms' ? 'active' : ''}`}
                    onClick={() => setActiveTab('rooms')}
                >
                    🏨 Manage Rooms
                </button>
                <button
                    className={`tab-button ${activeTab === 'bookings' ? 'active' : ''}`}
                    onClick={() => setActiveTab('bookings')}
                >
                    📋 All Bookings
                </button>
            </div>

            {/* ROOMS TAB */}
            {activeTab === 'rooms' && (
                <div className="tab-content">
                    <button
                        className="btn btn-primary btn-lg"
                        onClick={() => {
                            setEditingRoom(null);
                            setRoomFormData({
                                roomNumber: '',
                                roomType: '',
                                pricePerNight: '',
                                capacity: '',
                                description: '',
                                amenities: ''
                            });
                            setShowCreateRoom(!showCreateRoom);
                        }}
                    >
                        {showCreateRoom ? '✕ Cancel' : '+ Add New Room'}
                    </button>

                    {showCreateRoom && (
                        <form onSubmit={handleCreateOrUpdateRoom} className="room-form">
                            <h3>{editingRoom ? 'Edit Room' : 'Create New Room'}</h3>

                            <div className="form-group">
                                <label>Room Number</label>
                                <input
                                    type="text"
                                    name="roomNumber"
                                    value={roomFormData.roomNumber}
                                    onChange={handleRoomFormChange}
                                    placeholder="101"
                                    disabled={editingRoom !== null}
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label>Room Type</label>
                                <input
                                    type="text"
                                    name="roomType"
                                    value={roomFormData.roomType}
                                    onChange={handleRoomFormChange}
                                    placeholder="Double"
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label>Price per Night</label>
                                <input
                                    type="number"
                                    name="pricePerNight"
                                    value={roomFormData.pricePerNight}
                                    onChange={handleRoomFormChange}
                                    placeholder="100"
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label>Capacity</label>
                                <input
                                    type="number"
                                    name="capacity"
                                    value={roomFormData.capacity}
                                    onChange={handleRoomFormChange}
                                    placeholder="2"
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label>Description</label>
                                <textarea
                                    name="description"
                                    value={roomFormData.description}
                                    onChange={handleRoomFormChange}
                                    placeholder="Room description"
                                    rows="3"
                                />
                            </div>

                            <div className="form-group">
                                <label>Amenities (comma-separated)</label>
                                <input
                                    type="text"
                                    name="amenities"
                                    value={roomFormData.amenities}
                                    onChange={handleRoomFormChange}
                                    placeholder="WiFi, AC, TV, Mini Bar"
                                />
                            </div>

                            <button type="submit" className="btn btn-primary">
                                {editingRoom ? 'Update Room' : 'Create Room'}
                            </button>
                        </form>
                    )}

                    {loading ? (
                        <div className="loading">Loading rooms...</div>
                    ) : (
                        <div className="rooms-table-wrapper">
                            <table className="admin-table">
                                <thead>
                                    <tr>
                                        <th>Room #</th>
                                        <th>Type</th>
                                        <th>Price/Night</th>
                                        <th>Capacity</th>
                                        <th>Status</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {rooms.map(room => (
                                        <tr key={room.id}>
                                            <td>{room.roomNumber}</td>
                                            <td>{room.roomType}</td>
                                            <td>${room.pricePerNight}</td>
                                            <td>{room.capacity} guests</td>
                                            <td>
                                                <span className={`badge ${room.isAvailable ? 'badge-success' : 'badge-danger'}`}>
                                                    {room.isAvailable ? 'Available' : 'Unavailable'}
                                                </span>
                                            </td>
                                            <td>
                                                <button
                                                    onClick={() => handleEditRoom(room)}
                                                    className="btn btn-info btn-small"
                                                >
                                                    Edit
                                                </button>
                                                <button
                                                    onClick={() => handleDeleteRoom(room.id)}
                                                    className="btn btn-danger btn-small"
                                                >
                                                    Delete
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            )}

            {/* BOOKINGS TAB */}
            {activeTab === 'bookings' && (
                <div className="tab-content">
                    {loading ? (
                        <div className="loading">Loading bookings...</div>
                    ) : bookings.length === 0 ? (
                        <div className="no-results">No bookings found</div>
                    ) : (
                        <div className="bookings-table-wrapper">
                            <table className="admin-table">
                                <thead>
                                    <tr>
                                        <th>Guest</th>
                                        <th>Room</th>
                                        <th>Check-In</th>
                                        <th>Check-Out</th>
                                        <th>Guests</th>
                                        <th>Total</th>
                                        <th>Status</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {bookings.map(booking => (
                                        <tr key={booking.id}>
                                            <td>{booking.userName}</td>
                                            <td>Room {booking.roomNumber}</td>
                                            <td>{new Date(booking.checkInDate).toLocaleDateString()}</td>
                                            <td>{new Date(booking.checkOutDate).toLocaleDateString()}</td>
                                            <td>{booking.numberOfGuests}</td>
                                            <td>${booking.totalPrice.toFixed(2)}</td>
                                            <td>
                                                <span className={`badge ${getStatusBadge(booking.bookingStatus)}`}>
                                                    {booking.bookingStatus}
                                                </span>
                                            </td>
                                            <td>
                                                {booking.bookingStatus !== 'cancelled' && (
                                                    <select
                                                        value={booking.bookingStatus}
                                                        onChange={(e) => handleUpdateBookingStatus(booking.id, e.target.value)}
                                                        className="status-select"
                                                    >
                                                        <option value="pending">Pending</option>
                                                        <option value="confirmed">Confirmed</option>
                                                        <option value="cancelled">Cancelled</option>
                                                    </select>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default AdminDashboard;
