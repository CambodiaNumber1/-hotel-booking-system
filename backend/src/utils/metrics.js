/**
 * Prometheus Metrics
 * Custom metrics for Hotel Booking System monitoring
 */

const prometheus = require('prom-client');
const os = require('os');

// ============= DEFAULT METRICS =============

// Collect default metrics (CPU, memory, etc.)
prometheus.collectDefaultMetrics({
    prefix: 'app_',
    timeout: 5000,
    gcDurationBuckets: [0.001, 0.01, 0.1, 1, 2, 5]
});

// ============= CUSTOM METRICS =============

// HTTP Requests Total
const httpRequestsTotal = new prometheus.Counter({
    name: 'http_requests_total',
    help: 'Total HTTP requests',
    labelNames: ['method', 'route', 'status_code'],
    registers: [prometheus.register]
});

// HTTP Response Time
const httpResponseTime = new prometheus.Histogram({
    name: 'http_response_time_seconds',
    help: 'HTTP response time in seconds',
    labelNames: ['method', 'route', 'status_code'],
    buckets: [0.001, 0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5, 10],
    registers: [prometheus.register]
});

// Active Database Connections
const activeDbConnections = new prometheus.Gauge({
    name: 'db_active_connections',
    help: 'Number of active database connections',
    registers: [prometheus.register]
});

// Database Connection Errors
const dbConnectionErrors = new prometheus.Counter({
    name: 'db_connection_errors_total',
    help: 'Total database connection errors',
    labelNames: ['error_type'],
    registers: [prometheus.register]
});

// Active Bookings
const activeBookingsTotal = new prometheus.Gauge({
    name: 'active_bookings_total',
    help: 'Total number of active bookings',
    registers: [prometheus.register]
});

// Bookings by Status
const bookingsByStatus = new prometheus.Gauge({
    name: 'bookings_by_status',
    help: 'Number of bookings by status',
    labelNames: ['status'],
    registers: [prometheus.register]
});

// Total Users
const totalUsers = new prometheus.Gauge({
    name: 'total_users',
    help: 'Total number of registered users',
    labelNames: ['role'],
    registers: [prometheus.register]
});

// Total Rooms
const totalRooms = new prometheus.Gauge({
    name: 'total_rooms',
    help: 'Total number of rooms',
    labelNames: ['room_type'],
    registers: [prometheus.register]
});

// Available Rooms
const availableRooms = new prometheus.Gauge({
    name: 'available_rooms',
    help: 'Number of available rooms',
    registers: [prometheus.register]
});

// Authentication Attempts
const authAttempts = new prometheus.Counter({
    name: 'auth_attempts_total',
    help: 'Total authentication attempts',
    labelNames: ['result'], // success, failure
    registers: [prometheus.register]
});

// Registration Attempts
const registrationAttempts = new prometheus.Counter({
    name: 'registration_attempts_total',
    help: 'Total registration attempts',
    labelNames: ['result'], // success, failure
    registers: [prometheus.register]
});

// API Errors by Type
const apiErrors = new prometheus.Counter({
    name: 'api_errors_total',
    help: 'Total API errors by type',
    labelNames: ['error_type', 'status_code'],
    registers: [prometheus.register]
});

// Request Size (bytes)
const requestSize = new prometheus.Histogram({
    name: 'http_request_size_bytes',
    help: 'HTTP request size in bytes',
    labelNames: ['method', 'route'],
    buckets: [100, 500, 1000, 5000, 10000, 50000, 100000],
    registers: [prometheus.register]
});

// Response Size (bytes)
const responseSize = new prometheus.Histogram({
    name: 'http_response_size_bytes',
    help: 'HTTP response size in bytes',
    labelNames: ['method', 'route', 'status_code'],
    buckets: [100, 500, 1000, 5000, 10000, 50000, 100000],
    registers: [prometheus.register]
});

// Query Duration
const queryDuration = new prometheus.Histogram({
    name: 'db_query_duration_seconds',
    help: 'Database query duration in seconds',
    labelNames: ['query_type'],
    buckets: [0.001, 0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1],
    registers: [prometheus.register]
});

// ============= SYSTEM METRICS =============

// CPU Usage (custom)
const cpuUsage = new prometheus.Gauge({
    name: 'process_cpu_usage_percent',
    help: 'Process CPU usage percentage',
    registers: [prometheus.register]
});

// Memory Usage (custom)
const memoryUsage = new prometheus.Gauge({
    name: 'process_memory_usage_percent',
    help: 'Process memory usage percentage',
    registers: [prometheus.register]
});

// Uptime
const uptime = new prometheus.Gauge({
    name: 'process_uptime_seconds',
    help: 'Process uptime in seconds',
    registers: [prometheus.register]
});

// ============= MIDDLEWARE =============

/**
 * Express middleware to track HTTP metrics
 */
function metricsMiddleware(req, res, next) {
    const start = Date.now();

    // Normalize route (remove IDs to prevent label explosion)
    let route = req.route?.path || req.path;
    route = route
        .replace(/\/[0-9]+/g, '/:id')
        .replace(/\{id\}/g, ':id');

    // Capture request size
    const requestSize = parseInt(req.get('content-length') || 0);
    if (requestSize > 0) {
        metrics.recordRequestSize(req.method, route, requestSize);
    }

    // Intercept res.end to capture response
    const originalEnd = res.end;
    res.end = function (...args) {
        const duration = (Date.now() - start) / 1000;
        const statusCode = res.statusCode || 500;

        // Record metrics
        httpRequestsTotal.labels(req.method, route, statusCode).inc();
        httpResponseTime.labels(req.method, route, statusCode).observe(duration);
        metrics.recordResponseSize(req.method, route, statusCode, res.get('content-length') || 0);

        // Call original end
        originalEnd.apply(res, args);
    };

    next();
}

// ============= METRICS FUNCTIONS =============

const metrics = {
    // HTTP Metrics
    recordHttpRequest: (method, route, statusCode) => {
        httpRequestsTotal.labels(method, route, statusCode).inc();
    },

    recordResponseTime: (method, route, statusCode, duration) => {
        httpResponseTime.labels(method, route, statusCode).observe(duration);
    },

    recordRequestSize: (method, route, size) => {
        requestSize.labels(method, route).observe(size);
    },

    recordResponseSize: (method, route, statusCode, size) => {
        responseSize.labels(method, route, statusCode).observe(size);
    },

    recordApiError: (errorType, statusCode) => {
        apiErrors.labels(errorType, statusCode).inc();
    },

    // Database Metrics
    recordDbConnection: (count) => {
        activeDbConnections.set(count);
    },

    recordDbError: (errorType) => {
        dbConnectionErrors.labels(errorType).inc();
    },

    recordQueryDuration: (queryType, duration) => {
        queryDuration.labels(queryType).observe(duration);
    },

    // Authentication Metrics
    recordAuthAttempt: (success) => {
        const result = success ? 'success' : 'failure';
        authAttempts.labels(result).inc();
    },

    recordRegistration: (success) => {
        const result = success ? 'success' : 'failure';
        registrationAttempts.labels(result).inc();
    },

    // Booking Metrics
    recordActiveBookings: (count) => {
        activeBookingsTotal.set(count);
    },

    recordBookingsByStatus: (status, count) => {
        bookingsByStatus.labels(status).set(count);
    },

    // User Metrics
    recordTotalUsers: (role, count) => {
        totalUsers.labels(role).set(count);
    },

    recordAllUsers: (totalCount) => {
        totalUsers.labels('admin').set(0);
        totalUsers.labels('customer').set(totalCount);
    },

    // Room Metrics
    recordTotalRooms: (roomType, count) => {
        totalRooms.labels(roomType).set(count);
    },

    recordAvailableRooms: (count) => {
        availableRooms.set(count);
    },

    // System Metrics
    recordSystemMetrics: () => {
        const cpuUsagePercent = process.cpuUsage();
        const memUsage = process.memoryUsage();

        // CPU usage (rough estimate)
        const totalCpuTime = (cpuUsagePercent.user + cpuUsagePercent.system) / 1000000;
        cpuUsage.set(Math.min(100, (totalCpuTime / process.uptime()) * 100));

        // Memory usage
        const totalMemory = os.totalmem();
        const usedMemory = os.totalmem() - os.freemem();
        memoryUsage.set((usedMemory / totalMemory) * 100);

        // Uptime
        uptime.set(process.uptime());
    },

    // Utility functions
    getMetrics: async () => {
        return prometheus.register.metrics();
    },

    getMetricsContentType: () => {
        return prometheus.register.contentType;
    },

    metricsMiddleware
};

module.exports = metrics;
