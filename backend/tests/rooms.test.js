/**
 * Rooms Tests
 * Tests for room management endpoints
 */

const request = require('supertest');
const app = require('../src/server');
const { testDb } = require('./setup');
const jwt = require('jsonwebtoken');

describe('Rooms Endpoints', () => {
    let adminToken;
    let customerToken;
    let adminId;
    let customerId;
    let roomId;

    beforeAll(async () => {
        // Create admin user
        const adminResult = await testDb.query(
            'INSERT INTO users (email, password, firstName, lastName, role) VALUES ($1, $2, $3, $4, $5) RETURNING id, email',
            ['admin@test.com', 'hashed_password', 'Admin', 'User', 'admin']
        );
        adminId = adminResult.rows[0].id;

        adminToken = jwt.sign(
            { id: adminId, email: 'admin@test.com', role: 'admin' },
            process.env.JWT_SECRET || 'test-secret-key',
            { expiresIn: '24h' }
        );

        // Create customer user
        const customerResult = await testDb.query(
            'INSERT INTO users (email, password, firstName, lastName, role) VALUES ($1, $2, $3, $4, $5) RETURNING id, email',
            ['customer@test.com', 'hashed_password', 'Cust', 'Omer', 'customer']
        );
        customerId = customerResult.rows[0].id;

        customerToken = jwt.sign(
            { id: customerId, email: 'customer@test.com', role: 'customer' },
            process.env.JWT_SECRET || 'test-secret-key',
            { expiresIn: '24h' }
        );
    });

    describe('GET /api/rooms', () => {
        beforeEach(async () => {
            // Insert test rooms
            await testDb.query(
                'INSERT INTO rooms (room_number, roomType, capacity, price_per_night, amenities) VALUES ($1, $2, $3, $4, $5)',
                ['101', 'Single', 1, 100, 'WiFi, AC']
            );
            await testDb.query(
                'INSERT INTO rooms (room_number, roomType, capacity, price_per_night, amenities) VALUES ($1, $2, $3, $4, $5)',
                ['102', 'Double', 2, 150, 'WiFi, AC, TV']
            );
            await testDb.query(
                'INSERT INTO rooms (room_number, roomType, capacity, price_per_night, amenities) VALUES ($1, $2, $3, $4, $5)',
                ['103', 'Suite', 4, 250, 'WiFi, AC, TV, Jacuzzi']
            );
        });

        it('should return all rooms with status 200', async () => {
            const response = await request(app)
                .get('/api/rooms')
                .expect(200);

            expect(Array.isArray(response.body)).toBe(true);
            expect(response.body.length).toBe(3);
            expect(response.body[0]).toHaveProperty('room_number');
            expect(response.body[0]).toHaveProperty('capacity');
            expect(response.body[0]).toHaveProperty('price_per_night');
        });

        it('should filter rooms by type and return 200', async () => {
            const response = await request(app)
                .get('/api/rooms?roomType=Double')
                .expect(200);

            expect(Array.isArray(response.body)).toBe(true);
            expect(response.body.length).toBe(1);
            expect(response.body[0]).toHaveProperty('roomType', 'Double');
        });

        it('should filter rooms by capacity and return 200', async () => {
            const response = await request(app)
                .get('/api/rooms?minCapacity=2')
                .expect(200);

            expect(Array.isArray(response.body)).toBe(true);
            expect(response.body.length).toBeGreaterThanOrEqual(1);
            response.body.forEach(room => {
                expect(room.capacity).toBeGreaterThanOrEqual(2);
            });
        });

        it('should return empty array for non-matching filter', async () => {
            const response = await request(app)
                .get('/api/rooms?roomType=NonExistent')
                .expect(200);

            expect(Array.isArray(response.body)).toBe(true);
            expect(response.body.length).toBe(0);
        });
    });

    describe('POST /api/rooms', () => {
        it('should create room as admin and return 201', async () => {
            const response = await request(app)
                .post('/api/rooms')
                .set('Authorization', `Bearer ${adminToken}`)
                .send({
                    room_number: '201',
                    roomType: 'Luxury Suite',
                    capacity: 6,
                    price_per_night: 500,
                    amenities: 'WiFi, AC, TV, Jacuzzi, Mini Bar',
                })
                .expect(201);

            expect(response.body).toHaveProperty('id');
            expect(response.body).toHaveProperty('room_number', '201');
            expect(response.body).toHaveProperty('capacity', 6);
            expect(response.body).toHaveProperty('price_per_night', '500');

            roomId = response.body.id;
        });

        it('should reject room creation as customer with 403', async () => {
            const response = await request(app)
                .post('/api/rooms')
                .set('Authorization', `Bearer ${customerToken}`)
                .send({
                    room_number: '202',
                    roomType: 'Double',
                    capacity: 2,
                    price_per_night: 150,
                    amenities: 'WiFi, AC',
                })
                .expect(403);

            expect(response.body).toHaveProperty('error');
            expect(response.body.error).toMatch(/not authorized|admin|forbidden/i);
        });

        it('should reject room creation without admin token with 403', async () => {
            const response = await request(app)
                .post('/api/rooms')
                .send({
                    room_number: '203',
                    roomType: 'Double',
                    capacity: 2,
                    price_per_night: 150,
                    amenities: 'WiFi, AC',
                })
                .expect(403);

            expect(response.body).toHaveProperty('error');
        });

        it('should reject room with invalid data and return 400', async () => {
            const response = await request(app)
                .post('/api/rooms')
                .set('Authorization', `Bearer ${adminToken}`)
                .send({
                    room_number: '204',
                    roomType: 'Double',
                    capacity: 'invalid', // Should be number
                    price_per_night: 150,
                })
                .expect(400);

            expect(response.body).toHaveProperty('error');
        });

        it('should reject room with missing required fields and return 400', async () => {
            const response = await request(app)
                .post('/api/rooms')
                .set('Authorization', `Bearer ${adminToken}`)
                .send({
                    room_number: '205',
                    roomType: 'Double',
                    // Missing capacity and price_per_night
                })
                .expect(400);

            expect(response.body).toHaveProperty('error');
        });

        it('should reject room with negative price and return 400', async () => {
            const response = await request(app)
                .post('/api/rooms')
                .set('Authorization', `Bearer ${adminToken}`)
                .send({
                    room_number: '206',
                    roomType: 'Double',
                    capacity: 2,
                    price_per_night: -150,
                })
                .expect(400);

            expect(response.body).toHaveProperty('error');
        });

        it('should reject room with duplicate room_number and return 400', async () => {
            // Create first room
            await request(app)
                .post('/api/rooms')
                .set('Authorization', `Bearer ${adminToken}`)
                .send({
                    room_number: '207',
                    roomType: 'Double',
                    capacity: 2,
                    price_per_night: 150,
                })
                .expect(201);

            // Try to create duplicate
            const response = await request(app)
                .post('/api/rooms')
                .set('Authorization', `Bearer ${adminToken}`)
                .send({
                    room_number: '207',
                    roomType: 'Single',
                    capacity: 1,
                    price_per_night: 100,
                })
                .expect(400);

            expect(response.body).toHaveProperty('error');
            expect(response.body.error).toMatch(/duplicate|already exists|unique/i);
        });
    });

    describe('GET /api/rooms/:id', () => {
        beforeEach(async () => {
            const result = await testDb.query(
                'INSERT INTO rooms (room_number, roomType, capacity, price_per_night, amenities) VALUES ($1, $2, $3, $4, $5) RETURNING id',
                ['301', 'Deluxe', 3, 200, 'WiFi, AC, TV']
            );
            roomId = result.rows[0].id;
        });

        it('should get room by ID and return 200', async () => {
            const response = await request(app)
                .get(`/api/rooms/${roomId}`)
                .expect(200);

            expect(response.body).toHaveProperty('id', roomId);
            expect(response.body).toHaveProperty('room_number', '301');
            expect(response.body).toHaveProperty('roomType', 'Deluxe');
        });

        it('should return 404 for non-existent room', async () => {
            const response = await request(app)
                .get('/api/rooms/99999')
                .expect(404);

            expect(response.body).toHaveProperty('error');
        });
    });

    describe('PUT /api/rooms/:id', () => {
        beforeEach(async () => {
            const result = await testDb.query(
                'INSERT INTO rooms (room_number, roomType, capacity, price_per_night, amenities) VALUES ($1, $2, $3, $4, $5) RETURNING id',
                ['401', 'Standard', 2, 120, 'WiFi']
            );
            roomId = result.rows[0].id;
        });

        it('should update room as admin and return 200', async () => {
            const response = await request(app)
                .put(`/api/rooms/${roomId}`)
                .set('Authorization', `Bearer ${adminToken}`)
                .send({
                    price_per_night: 150,
                    amenities: 'WiFi, AC, TV',
                })
                .expect(200);

            expect(response.body).toHaveProperty('price_per_night');
            expect(response.body).toHaveProperty('amenities');
        });

        it('should reject room update as customer with 403', async () => {
            const response = await request(app)
                .put(`/api/rooms/${roomId}`)
                .set('Authorization', `Bearer ${customerToken}`)
                .send({
                    price_per_night: 200,
                })
                .expect(403);

            expect(response.body).toHaveProperty('error');
        });
    });

    describe('DELETE /api/rooms/:id', () => {
        beforeEach(async () => {
            const result = await testDb.query(
                'INSERT INTO rooms (room_number, roomType, capacity, price_per_night, amenities) VALUES ($1, $2, $3, $4, $5) RETURNING id',
                ['501', 'Budget', 1, 80, 'WiFi']
            );
            roomId = result.rows[0].id;
        });

        it('should delete room as admin and return 200', async () => {
            const response = await request(app)
                .delete(`/api/rooms/${roomId}`)
                .set('Authorization', `Bearer ${adminToken}`)
                .expect(200);

            expect(response.body).toHaveProperty('message');

            // Verify deletion
            const getResponse = await request(app)
                .get(`/api/rooms/${roomId}`)
                .expect(404);
        });

        it('should reject room deletion as customer with 403', async () => {
            const response = await request(app)
                .delete(`/api/rooms/${roomId}`)
                .set('Authorization', `Bearer ${customerToken}`)
                .expect(403);

            expect(response.body).toHaveProperty('error');
        });
    });
});
