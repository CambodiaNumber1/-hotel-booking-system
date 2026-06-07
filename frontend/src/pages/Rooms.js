/**
 * Rooms Listing Page
 * Display all available rooms with filtering
 */

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { roomService } from '../services/api';
import Alert from '../components/Alert';
import '../styles/rooms.css';

const Rooms = () => {
    const [rooms, setRooms] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [filterType, setFilterType] = useState('');
    const [sortBy, setSortBy] = useState('price-asc');

    useEffect(() => {
        fetchRooms();
    }, []);

    const fetchRooms = async () => {
        try {
            setLoading(true);
            const response = await roomService.getAllRooms(true);
            setRooms(response.data.data);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to load rooms');
        } finally {
            setLoading(false);
        }
    };

    const filteredRooms = rooms.filter(room => {
        if (filterType && room.roomType !== filterType) {
            return false;
        }
        return true;
    });

    const sortedRooms = [...filteredRooms].sort((a, b) => {
        if (sortBy === 'price-asc') {
            return a.pricePerNight - b.pricePerNight;
        } else if (sortBy === 'price-desc') {
            return b.pricePerNight - a.pricePerNight;
        } else if (sortBy === 'capacity') {
            return b.capacity - a.capacity;
        }
        return 0;
    });

    const roomTypes = [...new Set(rooms.map(r => r.roomType))];

    return (
        <div className="rooms-container">
            <div className="rooms-header">
                <h1>🏨 Available Rooms</h1>
                <p>Find your perfect room for your stay</p>
            </div>

            {error && <Alert message={error} type="error" onClose={() => setError('')} />}

            <div className="filters-section">
                <div className="filter-group">
                    <label htmlFor="room-type">Room Type</label>
                    <select
                        id="room-type"
                        value={filterType}
                        onChange={(e) => setFilterType(e.target.value)}
                    >
                        <option value="">All Types</option>
                        {roomTypes.map(type => (
                            <option key={type} value={type}>{type}</option>
                        ))}
                    </select>
                </div>

                <div className="filter-group">
                    <label htmlFor="sort">Sort By</label>
                    <select
                        id="sort"
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value)}
                    >
                        <option value="price-asc">Price (Low to High)</option>
                        <option value="price-desc">Price (High to Low)</option>
                        <option value="capacity">Capacity (Most Guests)</option>
                    </select>
                </div>

                <button onClick={fetchRooms} className="btn btn-secondary">
                    🔄 Refresh
                </button>
            </div>

            {loading ? (
                <div className="loading">Loading rooms...</div>
            ) : sortedRooms.length === 0 ? (
                <div className="no-results">No rooms available</div>
            ) : (
                <div className="rooms-grid">
                    {sortedRooms.map(room => (
                        <div key={room.id} className="room-card">
                            <div className="room-header">
                                <h3>{room.roomNumber}</h3>
                                <span className="room-type">{room.roomType}</span>
                            </div>

                            <p className="room-description">{room.description}</p>

                            <div className="room-details">
                                <div className="detail">
                                    <span className="label">Capacity:</span>
                                    <span className="value">👥 {room.capacity} guests</span>
                                </div>
                                <div className="detail">
                                    <span className="label">Price:</span>
                                    <span className="value price">${room.pricePerNight}/night</span>
                                </div>
                            </div>

                            {room.amenities && room.amenities.length > 0 && (
                                <div className="amenities">
                                    <strong>Amenities:</strong>
                                    <div className="amenities-list">
                                        {room.amenities.map((amenity, idx) => (
                                            <span key={idx} className="amenity-tag">{amenity}</span>
                                        ))}
                                    </div>
                                </div>
                            )}

                            <Link
                                to={`/book-room/${room.id}`}
                                className="btn btn-primary btn-block"
                            >
                                Book Now
                            </Link>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default Rooms;
