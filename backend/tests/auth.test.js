/**
 * Authentication Tests
 * Tests for user registration, login, and authentication
 */

const request = require('supertest');
const app = require('../src/server');
const { testDb } = require('./setup');
const jwt = require('jsonwebtoken');

describe('Authentication Endpoints', () => {
    let authToken;
    let adminToken;
    let userId;
    let adminId;

    beforeAll(async () => {
        // Create test admin user
        const adminEmail = 'admin@test.com';
        const adminPassword = 'AdminPassword123';
        const hashedPassword = require('bcryptjs').hashSync(adminPassword, 10);

        const adminResult = await testDb.query(
            'INSERT INTO users (email, password, firstName, lastName, role) VALUES ($1, $2, $3, $4, $5) RETURNING id, email',
            [adminEmail, hashedPassword, 'Admin', 'User', 'admin']
        );
        adminId = adminResult.rows[0].id;

        // Create JWT for admin
        adminToken = jwt.sign(
            { id: adminId, email: adminEmail, role: 'admin' },
            process.env.JWT_SECRET || 'test-secret-key',
            { expiresIn: '24h' }
        );
    });

    describe('POST /api/auth/register', () => {
        it('should register a new user with valid data and return 201', async () => {
            const response = await request(app)
                .post('/api/auth/register')
                .send({
                    email: 'newuser@test.com',
                    password: 'Password123',
                    firstName: 'John',
                    lastName: 'Doe',
                    phone: '1234567890',
                })
                .expect(201);

            expect(response.body).toHaveProperty('message', 'User registered successfully');
            expect(response.body).toHaveProperty('token');
            expect(response.body.user).toHaveProperty('email', 'newuser@test.com');
            expect(response.body.user).toHaveProperty('role', 'customer');
        });

        it('should reject registration with missing email and return 400', async () => {
            const response = await request(app)
                .post('/api/auth/register')
                .send({
                    password: 'Password123',
                    firstName: 'John',
                    lastName: 'Doe',
                })
                .expect(400);

            expect(response.body).toHaveProperty('error');
        });

        it('should reject registration with invalid email format and return 400', async () => {
            const response = await request(app)
                .post('/api/auth/register')
                .send({
                    email: 'invalid-email',
                    password: 'Password123',
                    firstName: 'John',
                    lastName: 'Doe',
                })
                .expect(400);

            expect(response.body).toHaveProperty('error');
        });

        it('should reject registration with short password and return 400', async () => {
            const response = await request(app)
                .post('/api/auth/register')
                .send({
                    email: 'test@test.com',
                    password: '12345',
                    firstName: 'John',
                    lastName: 'Doe',
                })
                .expect(400);

            expect(response.body).toHaveProperty('error');
        });

        it('should reject registration with duplicate email and return 400', async () => {
            const email = 'duplicate@test.com';
            const password = 'Password123';

            // First registration
            await request(app)
                .post('/api/auth/register')
                .send({
                    email,
                    password,
                    firstName: 'John',
                    lastName: 'Doe',
                })
                .expect(201);

            // Second registration with same email
            const response = await request(app)
                .post('/api/auth/register')
                .send({
                    email,
                    password,
                    firstName: 'Jane',
                    lastName: 'Doe',
                })
                .expect(400);

            expect(response.body).toHaveProperty('error');
            expect(response.body.error).toMatch(/already exists|duplicate/i);
        });
    });

    describe('POST /api/auth/login', () => {
        beforeEach(async () => {
            // Create test user
            const email = 'login@test.com';
            const password = 'Password123';
            const hashedPassword = require('bcryptjs').hashSync(password, 10);

            const result = await testDb.query(
                'INSERT INTO users (email, password, firstName, lastName, role) VALUES ($1, $2, $3, $4, $5) RETURNING id',
                [email, hashedPassword, 'Test', 'User', 'customer']
            );
            userId = result.rows[0].id;
        });

        it('should login with correct credentials and return 200 with token', async () => {
            const response = await request(app)
                .post('/api/auth/login')
                .send({
                    email: 'login@test.com',
                    password: 'Password123',
                })
                .expect(200);

            expect(response.body).toHaveProperty('message', 'Login successful');
            expect(response.body).toHaveProperty('token');
            expect(response.body).toHaveProperty('user');
            expect(response.body.user).toHaveProperty('email', 'login@test.com');
            expect(response.body.user).toHaveProperty('role', 'customer');

            // Verify token is valid JWT
            const decoded = jwt.verify(
                response.body.token,
                process.env.JWT_SECRET || 'test-secret-key'
            );
            expect(decoded).toHaveProperty('id', userId);
            expect(decoded).toHaveProperty('email', 'login@test.com');
        });

        it('should reject login with wrong password and return 401', async () => {
            const response = await request(app)
                .post('/api/auth/login')
                .send({
                    email: 'login@test.com',
                    password: 'WrongPassword123',
                })
                .expect(401);

            expect(response.body).toHaveProperty('error');
            expect(response.body.error).toMatch(/invalid|incorrect/i);
        });

        it('should reject login with non-existent email and return 401', async () => {
            const response = await request(app)
                .post('/api/auth/login')
                .send({
                    email: 'nonexistent@test.com',
                    password: 'Password123',
                })
                .expect(401);

            expect(response.body).toHaveProperty('error');
        });

        it('should reject login with missing email and return 400', async () => {
            const response = await request(app)
                .post('/api/auth/login')
                .send({
                    password: 'Password123',
                })
                .expect(400);

            expect(response.body).toHaveProperty('error');
        });

        it('should reject login with missing password and return 400', async () => {
            const response = await request(app)
                .post('/api/auth/login')
                .send({
                    email: 'login@test.com',
                })
                .expect(400);

            expect(response.body).toHaveProperty('error');
        });
    });

    describe('GET /api/auth/profile', () => {
        it('should return user profile with valid token and return 200', async () => {
            const response = await request(app)
                .get('/api/auth/profile')
                .set('Authorization', `Bearer ${adminToken}`)
                .expect(200);

            expect(response.body).toHaveProperty('user');
            expect(response.body.user).toHaveProperty('id', adminId);
            expect(response.body.user).toHaveProperty('email');
            expect(response.body.user).toHaveProperty('role', 'admin');
        });

        it('should reject request without token and return 403', async () => {
            const response = await request(app)
                .get('/api/auth/profile')
                .expect(403);

            expect(response.body).toHaveProperty('error');
            expect(response.body.error).toMatch(/no token|unauthorized|forbidden/i);
        });

        it('should reject request with invalid token and return 403', async () => {
            const response = await request(app)
                .get('/api/auth/profile')
                .set('Authorization', 'Bearer invalid_token')
                .expect(403);

            expect(response.body).toHaveProperty('error');
        });

        it('should reject request with malformed authorization header and return 403', async () => {
            const response = await request(app)
                .get('/api/auth/profile')
                .set('Authorization', 'InvalidFormat token')
                .expect(403);

            expect(response.body).toHaveProperty('error');
        });
    });

    describe('Protected Routes', () => {
        it('should block access to protected route without token and return 403', async () => {
            const response = await request(app)
                .get('/api/users')
                .expect(403);

            expect(response.body).toHaveProperty('error');
        });

        it('should allow access to protected route with valid token and return 200', async () => {
            const response = await request(app)
                .get('/api/users')
                .set('Authorization', `Bearer ${adminToken}`)
                .expect(200);

            expect(Array.isArray(response.body)).toBe(true);
        });

        it('should block non-admin from accessing admin-only route and return 403', async () => {
            // Create customer user and token
            const result = await testDb.query(
                'INSERT INTO users (email, password, firstName, lastName, role) VALUES ($1, $2, $3, $4, $5) RETURNING id, email',
                ['customer@test.com', 'hash', 'Cust', 'Omer', 'customer']
            );
            const customerId = result.rows[0].id;

            const customerToken = jwt.sign(
                { id: customerId, email: 'customer@test.com', role: 'customer' },
                process.env.JWT_SECRET || 'test-secret-key',
                { expiresIn: '24h' }
            );

            const response = await request(app)
                .get('/api/users')
                .set('Authorization', `Bearer ${customerToken}`)
                .expect(403);

            expect(response.body).toHaveProperty('error');
        });
    });
});
