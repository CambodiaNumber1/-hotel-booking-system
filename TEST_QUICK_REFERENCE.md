# Quick Test Reference

## 🚀 Quick Start

```bash
# Install test dependencies
cd backend
npm install --save-dev jest supertest jest-junit

# Run all tests
npm test

# Run with coverage
npm run test:coverage

# Run specific test file
npm test -- tests/auth.test.js

# Watch mode (auto-rerun on changes)
npm test -- --watch
```

## 📊 Test Commands

```bash
# All tests
npm test

# Specific suites
npm test -- tests/auth.test.js
npm test -- tests/rooms.test.js
npm test -- tests/bookings.test.js

# With coverage
npm test -- --coverage

# Watch mode
npm test -- --watch

# Specific test by name
npm test -- -t "should register a new user"

# Verbose output
npm test -- --verbose

# Debug
npm test -- --detectOpenHandles
```

## ✅ Test Coverage

### Authentication (tests/auth.test.js)
- Register: valid data, duplicates, validation
- Login: correct/wrong credentials, missing fields
- Protected routes: token required, role-based access

### Rooms (tests/rooms.test.js)
- GET: all rooms, with filters
- POST: create as admin (not customer)
- PUT: update (admin only)
- DELETE: delete (admin only)

### Bookings (tests/bookings.test.js)
- Create: valid dates, auto-calculate price
- Conflicts: detect overlapping bookings
- Validation: capacity, date format
- Cancel: by owner with token

## 🎯 Test Results Expected

```
Test Suites: 3 passed, 3 total
Tests:       50 passed, 50 total
Time:        ~13 seconds
Coverage:    60%+
```

## 🔧 Database Setup

Tests use isolated test database:
```
Database: hotel_booking_test
User: postgres
Password: postgres
Host: localhost
Port: 5432
```

Auto-creates tables and cleans after each test.

## 💡 Common Issues

**Tests fail with database error:**
```bash
# Check PostgreSQL is running
psql --version

# Start PostgreSQL (macOS)
brew services start postgresql

# Or Docker
docker run -d -e POSTGRES_PASSWORD=postgres postgres:15-alpine
```

**Tests timeout:**
```
# Increase timeout in jest.config.js
testTimeout: 30000  // 30 seconds
```

**Port already in use:**
```bash
# Change port in .env
DB_PORT=5433
```

## 📈 Coverage Report

```bash
# Generate HTML report
npm test -- --coverage

# Open report
open coverage/lcov-report/index.html  # macOS
start coverage/lcov-report/index.html # Windows
```

## 🚀 CI/CD Integration

Tests run automatically in GitHub Actions:
- On every push to develop/main
- On every pull request
- Tests must pass before merging

## ✨ Pro Tips

```bash
# Run only tests matching pattern
npm test -- -t "should reject"

# Update snapshots (if using snapshots)
npm test -- -u

# Run in band (useful for debugging)
npm test -- --runInBand

# Show which tests are slow
npm test -- --verbose

# Clear Jest cache
npm test -- --clearCache
```

## 📋 Add to package.json

```json
{
  "scripts": {
    "test": "jest",
    "test:watch": "jest --watch",
    "test:coverage": "jest --coverage",
    "test:verbose": "jest --verbose",
    "test:auth": "jest tests/auth.test.js",
    "test:rooms": "jest tests/rooms.test.js",
    "test:bookings": "jest tests/bookings.test.js"
  }
}
```

## 🎯 Test Quality Checklist

- [ ] All 50+ tests passing
- [ ] Coverage > 60%
- [ ] No console errors
- [ ] No flaky tests
- [ ] Database cleanup working
- [ ] Tests complete in < 15s
- [ ] CI/CD integration active
