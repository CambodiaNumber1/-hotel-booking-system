/**
 * Jest Configuration for Hotel Booking System
 * Comprehensive testing setup with coverage tracking
 */

module.exports = {
    testEnvironment: 'node',
    testMatch: ['**/tests/**/*.test.js'],

    collectCoverageFrom: [
        'src/**/*.js',
        '!src/server.js',
        '!src/config/database.js',
    ],

    coveragePathIgnorePatterns: [
        '/node_modules/',
        '/tests/',
    ],

    testTimeout: 10000,
    verbose: true,

    // Setup files
    setupFilesAfterEnv: ['<rootDir>/tests/setup.js'],

    // Coverage thresholds - increase as needed
    collectCoverage: true,
    coverageThreshold: {
        global: {
            branches: 60,
            functions: 60,
            lines: 60,
            statements: 60,
        },
    },

    // Reporters
    reporters: [
        'default',
        [
            'jest-junit',
            {
                outputDirectory: 'test-results',
                outputName: 'junit.xml',
                classNameTemplate: '{classname}',
                titleTemplate: '{title}',
                ancestorSeparator: ' › ',
                usePathAsClassName: true,
            },
        ],
    ],
};
