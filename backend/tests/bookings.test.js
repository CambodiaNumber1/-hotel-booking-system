/**
 * Bookings Tests
 * Tests for booking management endpoints
 */

const request = require('supertest');
const app = require('../src/server');
const { testDb } = require('./setup');
const jwt = require('jsonwebtoken');

describe('Bookings Endpoints', () => {
    let adminToken;
    let customerToken;
    let adminId;
    let customerId;
    let roomId;
    let bookingId;

    beforeAll(async () => {
        // Create admin user
        const adminResult = await testDb.query(
            'INSERT INTO users (email, password, firstName, lastName, role) VALUES ($1, $2, $3, $4, $5) RETURNING id, email',
            ['admin@booking.com', 'hashed_password', 'Admin', 'User', 'admin']
        );
        adminId = adminResult.rows[0].id;

        adminToken = jwt.sign(
            { id: adminId, email: 'admin@booking.com', role: 'admin' },
            process.env.JWT_SECRET || 'test-secret-key',
            { expiresIn: '24h' }
        );

        // Create customer user
        const customerResult = await testDb.query(
            'INSERT INTO users (email, password, firstName, lastName, role) VALUES ($1, $2, $3, $4, $5) RETURNING id, email',
            ['customer@booking.com', 'hashed_password', 'Cust', 'Omer', 'customer']
        );
        customerId = customerResult.rows[0].id;

        customerToken = jwt.sign(
            { id: customerId, email: 'customer@booking.com', role: 'customer' },
            process.env.JWT_SECRET || 'test-secret-key',
            { expiresIn: '24h' }
        );

        // Create a test room
        const roomResult = await testDb.query(
            'INSERT INTO rooms (room_number, roomType, capacity, price_per_night, amenities) VALUES ($1, $2, $3, $4, $5) RETURNING id',
            ['101', 'Double', 2, 150, 'WiFi, AC']
        );
        roomId = roomResult.rows[0].id;
    });

    describe('POST /api/bookings', () => {
        it('should create booking with valid dates and return 201', async () => {
            const checkInDate = '2026-07-01';
            const checkOutDate = '2026-07-05';

            const response = await request(app)
                .post('/api/bookings')
                .set('Authorization', `Bearer ${customerToken}`)
                .send({
                    room_id: roomId,
                    check_in_date: checkInDate,
                    check_out_date: checkOutDate,
                    guests: 2,
                    special_requests: 'High floor preferred',
                })
                .expect(201);

            expect(response.body).toHaveProperty('id');
            expect(response.body).toHaveProperty('user_id', customerId);
            expect(response.body).toHaveProperty('room_id', roomId);
            expect(response.body).toHaveProperty('check_in_date', checkInDate);
            expect(response.body).toHaveProperty('check_out_date', checkOutDate);
            expect(response.body).toHaveProperty('guests', 2);
            expect(response.body).toHaveProperty('total_price');
            expect(response.body).toHaveProperty('status', 'pending');

            // Verify total price calculation (4 nights × 150 = 600)
            expect(parseFloat(response.body.total_price)).toBe(600);

            bookingId = response.body.id;
        });

        it('should create booking with valid dates and auto-calculate price', async () => {
            // Create another room
            const newRoomResult = await testDb.query(
                'INSERT INTO rooms (room_number, roomType, capacity, price_per_night, amenities) VALUES ($1, $2, $3, $4, $5) RETURNING id',
                ['102', 'Suite', 4, 250, 'WiFi, AC, TV']
            );
            const newRoomId = newRoomResult.rows[0].id;

            const response = await request(app)
                .post('/api/bookings')
                .set('Authorization', `Bearer ${customerToken}`)
                .send({
                    room_id: newRoomId,
                    check_in_date: '2026-08-10',
                    check_out_date: '2026-08-15',
                    guests: 3,
                })
                .expect(201);

            // Verify total price: 5 nights × 250 = 1250
            expect(parseFloat(response.body.total_price)).toBe(1250);
        });

        it('should reject booking with conflicting dates and return 400', async () => {
            // Create existing booking
            await testDb.query(
                'INSERT INTO bookings (user_id, room_id, check_in_date, check_out_date, guests, total_price, status) VALUES ($1, $2, $3, $4, $5, $6, $7)',
                [customerId, roomId, '2026-09-01', '2026-09-05', 2, 600, 'confirmed']
            );

            // Try to create overlapping booking
            const response = await request(app)
                .post('/api/bookings')
                .set('Authorization', `Bearer ${customerToken}`)
                .send({
                    room_id: roomId,
                    check_in_date: '2026-09-03', // Overlaps
                    check_out_date: '2026-09-07',
                    guests: 2,
                })
                .expect(400);

            expect(response.body).toHaveProperty('error');
            expect(response.body.error).toMatch(/conflict|overlap|unavailable|already booked/i);
        });

        it('should reject booking with invalid date format and return 400', async () => {
            const response = await request(app)
                .post('/api/bookings')
                .set('Authorization', `Bearer ${customerToken}`)
                .send({
                    room_id: roomId,
                    check_in_date: 'invalid-date',
                    check_out_date: '2026-07-05',
                    guests: 2,
                })
                .expect(400);

            expect(response.body).toHaveProperty('error');
        });

        it('should reject booking with check_out before check_in and return 400', async () => {
            const response = await request(app)
                .post('/api/bookings')
                .set('Authorization', `Bearer ${customerToken}`)
                .send({
                    room_id: roomId,
                    check_in_date: '2026-07-10',
                    check_out_date: '2026-07-05',
                    guests: 2,
                })
                .expect(400);

            expect(response.body).toHaveProperty('error');
            expect(response.body.error).toMatch(/before|invalid|checkout/i);
        });

        it('should reject booking with same check_in and check_out date and return 400', async () => {
            const response = await request(app)
                .post('/api/bookings')
                .set('Authorization', `Bearer ${customerToken}`)
                .send({
                    room_id: roomId,
                    check_in_date: '2026-07-10',
                    check_out_date: '2026-07-10',
                    guests: 2,
                })
                .expect(400);

            expect(response.body).toHaveProperty('error');
        });

        it('should reject booking with guests exceeding room capacity and return 400', async () => {
            const response = await request(app)
                .post('/api/bookings')
                .set('Authorization', `Bearer ${customerToken}`)
                .send({
                    room_id: roomId,
                    check_in_date: '2026-10-01',
                    check_out_date: '2026-10-05',
                    guests: 5, // Room capacity is 2
                })
                .expect(400);

            expect(response.body).toHaveProperty('error');
            expect(response.body.error).toMatch(/capacity|exceeds|guests/i);
        });

        it('should reject booking with invalid room_id and return 404', async () => {
            const response = await request(app)
                .post('/api/bookings')
                .set('Authorization', `Bearer ${customerToken}`)
                .send({
                    room_id: 99999,
                    check_in_date: '2026-07-01',
                    check_out_date: '2026-07-05',
                    guests: 2,
                })
                .expect(404);

            expect(response.body).toHaveProperty('error');
        });

        it('should reject booking without authentication token and return 403', async () => {
            const response = await request(app)
                .post('/api/bookings')
                .send({
                    room_id: roomId,
                    check_in_date: '2026-07-01',
                    check_out_date: '2026-07-05',
                    guests: 2,
                })
                .expect(403);

            expect(response.body).toHaveProperty('error');
        });

        it('should reject booking with missing required fields and return 400', async () => {
            const response = await request(app)
                .post('/api/bookings')
                .set('Authorization', `Bearer ${customerToken}`)
                .send({
                    room_id: roomId,
                    check_in_date: '2026-07-01',
                    // Missing check_out_date and guests
                })
                .expect(400);

            expect(response.body).toHaveProperty('error');
        });
    });

    describe('GET /api/bookings', () => {
        beforeEach(async () => {
            // Create test bookings
            await testDb.query(
                'INSERT INTO bookings (user_id, room_id, check_in_date, check_out_date, guests, total_price, status) VALUES ($1, $2, $3, $4, $5, $6, $7)',
                [customerId, roomId, '2026-11-01', '2026-11-05', 2, 600, 'confirmed']
            );
        });

        it('should get customer bookings with valid token and return 200', async () => {
            const response = await request(app)
                .get('/api/bookings')
                .set('Authorization', `Bearer ${customerToken}`)
                .expect(200);

            expect(Array.isArray(response.body)).toBe(true);
            expect(response.body.length).toBeGreaterThan(0);
            response.body.forEach(booking => {
                expect(booking).toHaveProperty('id');
                expect(booking).toHaveProperty('user_id');
                expect(booking).toHaveProperty('room_id');
                expect(booking).toHaveProperty('check_in_date');
                expect(booking).toHaveProperty('check_out_date');
            });
        });

        it('should get all bookings as admin and return 200', async () => {
            const response = await request(app)
                .get('/api/bookings')
                .set('Authorization', `Bearer ${adminToken}`)
                .expect(200);

            expect(Array.isArray(response.body)).toBe(true);
        });

        it('should reject get bookings without token and return 403', async () => {
            const response = await request(app)
                .get('/api/bookings')
                .expect(403);

            expect(response.body).toHaveProperty('error');
        });
    });

    describe('GET /api/bookings/:id', () => {
        beforeEach(async () => {
            const result = await testDb.query(
                'INSERT INTO bookings (user_id, room_id, check_in_date, check_out_date, guests, total_price, status) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id',
                [customerId, roomId, '2026-12-01', '2026-12-05', 2, 600, 'confirmed']
            );
            bookingId = result.rows[0].id;
        });

        it('should get booking by ID with valid token and return 200', async () => {
            const response = await request(app)
                .get(`/api/bookings/${bookingId}`)
                .set('Authorization', `Bearer ${customerToken}`)
                .expect(200);

            expect(response.body).toHaveProperty('id', bookingId);
            expect(response.body).toHaveProperty('user_id');
            expect(response.body).toHaveProperty('room_id');
        });

        it('should return 404 for non-existent booking', async () => {
            const response = await request(app)
                .get('/api/bookings/99999')
                .set('Authorization', `Bearer ${customerToken}`)
                .expect(404);

            expect(response.body).toHaveProperty('error');
        });
    });

    describe('PUT /api/bookings/:id', () => {
        beforeEach(async () => {
            const result = await testDb.query(
                'INSERT INTO bookings (user_id, room_id, check_in_date, check_out_date, guests, total_price, status) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id',
                [customerId, roomId, '2026-06-01', '2026-06-05', 2, 600, 'pending']
            );
            bookingId = result.rows[0].id;
        });

        it('should update booking status as admin and return 200', async () => {
            const response = await request(app)
                .put(`/api/bookings/${bookingId}`)
                .set('Authorization', `Bearer ${adminToken}`)
                .send({
                    status: 'confirmed',
                })
                .expect(200);

            expect(response.body).toHaveProperty('status', 'confirmed');
        });

        it('should reject booking update without token and return 403', async () => {
            const response = await request(app)
                .put(`/api/bookings/${bookingId}`)
                .send({
                    status: 'confirmed',
                })
                .expect(403);

            expect(response.body).toHaveProperty('error');
        });
    });

    describe('DELETE /api/bookings/:id (Cancel Booking)', () => {
        beforeEach(async () => {
            const result = await testDb.query(
                'INSERT INTO bookings (user_id, room_id, check_in_date, check_out_date, guests, total_price, status) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id',
                [customerId, roomId, '2026-05-01', '2026-05-05', 2, 600, 'pending']
            );
            bookingId = result.rows[0].id;
        });

        it('should cancel booking by owner with valid token and return 200', async () => {
            const response = await request(app)
                .delete(`/api/bookings/${bookingId}`)
                .set('Authorization', `Bearer ${customerToken}`)
                .expect(200);

            expect(response.body).toHaveProperty('message');
        });

        it('should reject booking cancellation without token and return 403', async () => {
            const response = await request(app)
                .delete(`/api/bookings/${bookingId}`)
                .expect(403);

            expect(response.body).toHaveProperty('error');
        });

        it('should return 404 for non-existent booking cancellation', async () => {
            const response = await request(app)
                .delete('/api/bookings/99999')
                .set('Authorization', `Bearer ${customerToken}`)
                .expect(404);

            expect(response.body).toHaveProperty('error');
        });
    });

    describe('Date Conflict Detection', () => {
        it('should detect exact date overlap', async () => {
            // Create first booking
            await testDb.query(
                'INSERT INTO bookings (user_id, room_id, check_in_date, check_out_date, guests, total_price, status) VALUES ($1, $2, $3, $4, $5, $6, $7)',
                [customerId, roomId, '2026-04-01', '2026-04-10', 2, 1350, 'confirmed']
            );

            // Try to create exact overlapping booking
            const response = await request(app)
                .post('/api/bookings')
                .set('Authorization', `Bearer ${customerToken}`)
                .send({
                    room_id: roomId,
                    check_in_date: '2026-04-01',
                    check_out_date: '2026-04-10',
                    guests: 2,
                })
                .expect(400);

            expect(response.body).toHaveProperty('error');
        });

        it('should detect partial date overlap (check-in during existing booking)', async () => {
            await testDb.query(
                'INSERT INTO bookings (user_id, room_id, check_in_date, check_out_date, guests, total_price, status) VALUES ($1, $2, $3, $4, $5, $6, $7)',
                [customerId, roomId, '2026-03-01', '2026-03-15', 2, 2100, 'confirmed']
            );

            const response = await request(app)
                .post('/api/bookings')
                .set('Authorization', `Bearer ${customerToken}`)
                .send({
                    room_id: roomId,
                    check_in_date: '2026-03-10',
                    check_out_date: '2026-03-20',
                    guests: 2,
                })
                .expect(400);

            expect(response.body).toHaveProperty('error');
        });

        it('should allow booking right after existing booking checkout', async () => {
            await testDb.query(
                'INSERT INTO bookings (user_id, room_id, check_in_date, check_out_date, guests, total_price, status) VALUES ($1, $2, $3, $4, $5, $6, $7)',
                [customerId, roomId, '2026-02-01', '2026-02-10', 2, 1350, 'confirmed']
            );

            // Booking starting on checkout date should be allowed
            const response = await request(app)
                .post('/api/bookings')
                .set('Authorization', `Bearer ${customerToken}`)
                .send({
                    room_id: roomId,
                    check_in_date: '2026-02-10',
                    check_out_date: '2026-02-15',
                    guests: 2,
                })
                .expect(201);

            expect(response.body).toHaveProperty('id');
        });
    });
});
