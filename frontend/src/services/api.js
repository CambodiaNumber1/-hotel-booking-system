/**
 * API Service - Axios configuration and API calls
 */

import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json'
    }
});

// Add token to requests
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Handle errors
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

// ============= AUTH API =============

export const authService = {
    register: (email, password, firstName, lastName, phone) =>
        api.post('/auth/register', { email, password, firstName, lastName, phone }),

    login: (email, password) =>
        api.post('/auth/login', { email, password }),

    getProfile: () =>
        api.get('/auth/me')
};

// ============= USERS API =============

export const userService = {
    getAllUsers: () =>
        api.get('/users'),

    getUserById: (id) =>
        api.get(`/users/${id}`),

    updateUser: (id, firstName, lastName, phone) =>
        api.put(`/users/${id}`, { firstName, lastName, phone }),

    deleteUser: (id) =>
        api.delete(`/users/${id}`)
};

// ============= ROOMS API =============

export const roomService = {
    getAllRooms: (available) => {
        const params = available !== undefined ? { available } : {};
        return api.get('/rooms', { params });
    },

    getRoomById: (id) =>
        api.get(`/rooms/${id}`),

    createRoom: (roomNumber, roomType, pricePerNight, capacity, description, amenities) =>
        api.post('/rooms', { roomNumber, roomType, pricePerNight, capacity, description, amenities }),

    updateRoom: (id, roomType, pricePerNight, capacity, description, amenities, isAvailable) =>
        api.put(`/rooms/${id}`, { roomType, pricePerNight, capacity, description, amenities, isAvailable }),

    deleteRoom: (id) =>
        api.delete(`/rooms/${id}`)
};

// ============= BOOKINGS API =============

export const bookingService = {
    getAllBookings: () =>
        api.get('/bookings'),

    getBookingById: (id) =>
        api.get(`/bookings/${id}`),

    createBooking: (roomId, checkInDate, checkOutDate, numberOfGuests, specialRequests) =>
        api.post('/bookings', { roomId, checkInDate, checkOutDate, numberOfGuests, specialRequests }),

    updateBooking: (id, checkInDate, checkOutDate, numberOfGuests, bookingStatus, specialRequests) =>
        api.put(`/bookings/${id}`, { checkInDate, checkOutDate, numberOfGuests, bookingStatus, specialRequests }),

    cancelBooking: (id) =>
        api.delete(`/bookings/${id}`)
};

// ============= HEALTH CHECK =============

export const healthService = {
    check: () =>
        api.get('/health')
};

export default api;
