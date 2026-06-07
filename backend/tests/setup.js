/**
 * Test Setup File
 * Configures test database and global test setup
 */

const { Pool } = require('pg');
const path = require('path');

// Test database configuration
const testDb = new Pool({
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    database: process.env.DB_NAME || 'hotel_booking_test',
});

// Global test timeout
jest.setTimeout(10000);

// Initialize test database before all tests
beforeAll(async () => {
    try {
        // Create tables for testing
        await testDb.query(`
      DROP TABLE IF EXISTS bookings CASCADE;
      DROP TABLE IF EXISTS rooms CASCADE;
      DROP TABLE IF EXISTS users CASCADE;
    `);

        // Create users table
        await testDb.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        firstName VARCHAR(100),
        lastName VARCHAR(100),
        phone VARCHAR(20),
        role VARCHAR(50) DEFAULT 'customer',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

        // Create rooms table
        await testDb.query(`
      CREATE TABLE IF NOT EXISTS rooms (
        id SERIAL PRIMARY KEY,
        room_number VARCHAR(50) UNIQUE NOT NULL,
        roomType VARCHAR(100),
        capacity INT NOT NULL,
        price_per_night DECIMAL(10, 2) NOT NULL,
        amenities TEXT,
        is_available BOOLEAN DEFAULT true,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

        // Create bookings table
        await testDb.query(`
      CREATE TABLE IF NOT EXISTS bookings (
        id SERIAL PRIMARY KEY,
        user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        room_id INT NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
        check_in_date DATE NOT NULL,
        check_out_date DATE NOT NULL,
        guests INT NOT NULL,
        total_price DECIMAL(10, 2) NOT NULL,
        special_requests TEXT,
        status VARCHAR(50) DEFAULT 'pending',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

        // Create indexes
        await testDb.query(`
      CREATE INDEX IF NOT EXISTS idx_bookings_user_id ON bookings(user_id);
      CREATE INDEX IF NOT EXISTS idx_bookings_room_id ON bookings(room_id);
      CREATE INDEX IF NOT EXISTS idx_bookings_dates ON bookings(check_in_date, check_out_date);
    `);

        console.log('✓ Test database initialized');
    } catch (error) {
        console.error('✗ Failed to initialize test database:', error);
        throw error;
    }
});

// Clean up database after each test
afterEach(async () => {
    try {
        // Clear all data
        await testDb.query('DELETE FROM bookings;');
        await testDb.query('DELETE FROM rooms;');
        await testDb.query('DELETE FROM users;');

        // Reset sequences
        await testDb.query('ALTER SEQUENCE users_id_seq RESTART WITH 1;');
        await testDb.query('ALTER SEQUENCE rooms_id_seq RESTART WITH 1;');
        await testDb.query('ALTER SEQUENCE bookings_id_seq RESTART WITH 1;');
    } catch (error) {
        console.error('✗ Failed to clean up test database:', error);
    }
});

// Close database connection after all tests
afterAll(async () => {
    try {
        // Drop test tables
        await testDb.query(`
      DROP TABLE IF EXISTS bookings CASCADE;
      DROP TABLE IF EXISTS rooms CASCADE;
      DROP TABLE IF EXISTS users CASCADE;
    `);

        await testDb.end();
        console.log('✓ Test database connection closed');
    } catch (error) {
        console.error('✗ Failed to close test database:', error);
        throw error;
    }
});

// Export test database for use in tests
module.exports = { testDb };
