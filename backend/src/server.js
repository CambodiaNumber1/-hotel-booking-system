/**
 * Main Express Server
 * Hotel Booking System REST API
 */

const express = require('express');
const cors = require('cors');
require('dotenv').config();

// Import metrics
const metrics = require('./utils/metrics');

// Import routes
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const roomRoutes = require('./routes/rooms');
const bookingRoutes = require('./routes/bookings');

const app = express();
const PORT = process.env.PORT || 5000;

// ============= MIDDLEWARE =============

// Body parsing middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// CORS middleware
app.use(cors({
    origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
    credentials: true
}));

// Request logging middleware
app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
    next();
});

// Metrics middleware
app.use(metrics.metricsMiddleware);

// ============= ROUTES =============

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.status(200).json({,
        metrics: '/metrics'
    });
});

// Metrics endpoint (Prometheus)
app.get('/metrics', async (req, res) => {
    try {
        // Update system metrics
        metrics.recordSystemMetrics();

        // Get all metrics
        res.set('Content-Type', metrics.getMetricsContentType());
        res.end(await metrics.getMetrics());
    } catch (err) {
        res.status(500).json({
            status: 'error',
            message: 'Failed to retrieve metrics',
            error: err.message
        });
    } status: 'OK',
        timestamp: new Date().toISOString(),
            environment: process.env.NODE_ENV
});
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/rooms', roomRoutes);
app.use('/api/bookings', bookingRoutes);

// ============= ERROR HANDLING =============

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        status: 'error',
        message: 'Route not found',
        path: req.path
    });
});

// Global error handler
app.use((err, req, res, next) => {
    console.error('Error:', err);

    res.status(err.status || 500).json({
        status: 'error',
        message: err.message || 'Internal Server Error',
        ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
    });
});

// ============= START SERVER =============

app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`📍 Environment: ${process.env.NODE_ENV}`);
});

module.exports = app;
