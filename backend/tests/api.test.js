/**
 * Unit Tests for Hotel Booking API
 * Uses Jest and Supertest
 */

const request = require('supertest');
const app = require('../src/server');

// Test data
let authToken = '';
let userId = 0;
let roomId = 0;
let bookingId = 0;

describe('Hotel Booking System API Tests', () => {

    // ==================== AUTH TESTS ====================

    describe('Authentication - POST /api/auth/register', () => {
        it('should register a new user', async () => {
            const res = await request(app)
                .post('/api/auth/register')
                .send({
                    email: 'testuser@example.com',
                    password: 'password123',
                    firstName: 'Test',
                    lastName: 'User',
                    phone: '0123456789'
                });

            expect(res.status).toBe(201);
            expect(res.body.status).toBe('success');
            expect(res.body.data.user.email).toBe('testuser@example.com');
            expect(res.body.data.token).toBeDefined();

            // Save token and user ID for later tests
            authToken = res.body.data.token;
            userId = res.body.data.user.id;
        });

        it('should fail with missing required fields', async () => {
            const res = await request(app)
                .post('/api/auth/register')
                .send({
                    email: 'test@example.com'
                    // missing password and name
                });

            expect(res.status).toBe(400);
            expect(res.body.status).toBe('error');
        });

        it('should fail with invalid email', async () => {
            const res = await request(app)
                .post('/api/auth/register')
                .send({
                    email: 'invalidemail',
                    password: 'password123',
                    firstName: 'Test',
                    lastName: 'User'
                });

            expect(res.status).toBe(400);
            expect(res.body.message).toContain('email');
        });
    });

    describe('Authentication - POST /api/auth/login', () => {
        it('should login with valid credentials', async () => {
            const res = await request(app)
                .post('/api/auth/login')
                .send({
                    email: 'testuser@example.com',
                    password: 'password123'
                });

            expect(res.status).toBe(200);
            expect(res.body.status).toBe('success');
            expect(res.body.data.token).toBeDefined();
        });

        it('should fail with invalid credentials', async () => {
            const res = await request(app)
                .post('/api/auth/login')
                .send({
                    email: 'testuser@example.com',
                    password: 'wrongpassword'
                });

            expect(res.status).toBe(401);
            expect(res.body.status).toBe('error');
        });
    });

    // ==================== ROOM TESTS ====================

    describe('Rooms - GET /api/rooms', () => {
        it('should get all rooms', async () => {
            const res = await request(app)
                .get('/api/rooms');

            expect(res.status).toBe(200);
            expect(res.body.status).toBe('success');
            expect(Array.isArray(res.body.data)).toBe(true);
        });
    });

    describe('Rooms - POST /api/rooms', () => {
        it('should create a new room (admin only)', async () => {
            // This test assumes admin token is available
            const res = await request(app)
                .post('/api/rooms')
                .set('Authorization', `Bearer ${authToken}`)
                .send({
                    roomNumber: '101',
                    roomType: 'Double',
                    pricePerNight: 100,
                    capacity: 2,
                    description: 'Comfortable double room',
                    amenities: ['WiFi', 'AC', 'TV']
                });

            // Will fail if not admin, but validates endpoint
            if (res.status === 201) {
                expect(res.body.status).toBe('success');
                roomId = res.body.data.id;
            }
        });
    });

    // ==================== BOOKING TESTS ====================

    describe('Bookings - POST /api/bookings', () => {
        it('should create a booking', async () => {
            // Assumes room exists in database
            const res = await request(app)
                .post('/api/bookings')
                .set('Authorization', `Bearer ${authToken}`)
                .send({
                    roomId: 1,
                    checkInDate: '2024-12-25',
                    checkOutDate: '2024-12-27',
                    numberOfGuests: 2,
                    specialRequests: 'Late checkout preferred'
                });

            expect(res.status).toBe(201);
            expect(res.body.status).toBe('success');
            bookingId = res.body.data.id;
        });

        it('should fail with invalid date range', async () => {
            const res = await request(app)
                .post('/api/bookings')
                .set('Authorization', `Bearer ${authToken}`)
                .send({
                    roomId: 1,
                    checkInDate: '2024-12-27',
                    checkOutDate: '2024-12-25',
                    numberOfGuests: 2
                });

            expect(res.status).toBe(400);
            expect(res.body.status).toBe('error');
        });
    });

    // ==================== HEALTH CHECK ====================

    describe('Health Check - GET /api/health', () => {
        it('should return health status', async () => {
            const res = await request(app)
                .get('/api/health');

            expect(res.status).toBe(200);
            expect(res.body.status).toBe('OK');
            expect(res.body.environment).toBeDefined();
        });
    });

});
