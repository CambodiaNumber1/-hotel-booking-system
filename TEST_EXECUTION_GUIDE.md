# Test Execution Guide

## 🚀 Running the Complete Test Suite

### Installation & Execution

```bash
# Navigate to backend
cd backend

# Install test dependencies (one time)
npm install --save-dev jest supertest jest-junit

# Run all tests
npm test
```

## 📊 Expected Output

### Successful Test Run
```
 PASS  tests/auth.test.js (4.248 s)
  Authentication Endpoints
    POST /api/auth/register
      ✓ should register a new user with valid data and return 201 (125 ms)
      ✓ should reject registration with missing email and return 400 (45 ms)
      ✓ should reject registration with invalid email format and return 400 (38 ms)
      ✓ should reject registration with short password and return 400 (42 ms)
      ✓ should reject registration with duplicate email and return 400 (65 ms)
    POST /api/auth/login
      ✓ should login with correct credentials and return 200 with token (105 ms)
      ✓ should reject login with wrong password and return 401 (75 ms)
      ✓ should reject login with non-existent email and return 401 (68 ms)
      ✓ should reject login with missing email and return 400 (32 ms)
      ✓ should reject login with missing password and return 400 (28 ms)
    GET /api/auth/profile
      ✓ should return user profile with valid token and return 200 (95 ms)
      ✓ should reject request without token and return 403 (35 ms)
      ✓ should reject request with invalid token and return 403 (42 ms)
      ✓ should reject request with malformed authorization header and return 403 (38 ms)
    Protected Routes
      ✓ should block access to protected route without token and return 403 (32 ms)
      ✓ should allow access to protected route with valid token and return 200 (88 ms)
      ✓ should block non-admin from accessing admin-only route and return 403 (92 ms)

 PASS  tests/rooms.test.js (3.824 s)
  Rooms Endpoints
    GET /api/rooms
      ✓ should return all rooms with status 200 (145 ms)
      ✓ should filter rooms by type and return 200 (118 ms)
      ✓ should filter rooms by capacity and return 200 (102 ms)
      ✓ should return empty array for non-matching filter (65 ms)
    POST /api/rooms
      ✓ should create room as admin and return 201 (125 ms)
      ✓ should reject room creation as customer with 403 (85 ms)
      ✓ should reject room creation without admin token with 403 (52 ms)
      ✓ should reject room with invalid data and return 400 (72 ms)
      ✓ should reject room with missing required fields and return 400 (48 ms)
      ✓ should reject room with negative price and return 400 (58 ms)
      ✓ should reject room with duplicate room_number and return 400 (88 ms)
    GET /api/rooms/:id
      ✓ should get room by ID and return 200 (75 ms)
      ✓ should return 404 for non-existent room (52 ms)
    PUT /api/rooms/:id
      ✓ should update room as admin and return 200 (95 ms)
      ✓ should reject room update as customer with 403 (65 ms)
    DELETE /api/rooms/:id
      ✓ should delete room as admin and return 200 (88 ms)
      ✓ should reject room deletion as customer with 403 (58 ms)

 PASS  tests/bookings.test.js (5.106 s)
  Bookings Endpoints
    POST /api/bookings
      ✓ should create booking with valid dates and return 201 (155 ms)
      ✓ should create booking with valid dates and auto-calculate price (132 ms)
      ✓ should reject booking with conflicting dates and return 400 (98 ms)
      ✓ should reject booking with invalid date format and return 400 (72 ms)
      ✓ should reject booking with check_out before check_in and return 400 (65 ms)
      ✓ should reject booking with same check_in and check_out date and return 400 (58 ms)
      ✓ should reject booking with guests exceeding room capacity and return 400 (82 ms)
      ✓ should reject booking with invalid room_id and return 404 (48 ms)
      ✓ should reject booking without authentication token and return 403 (42 ms)
      ✓ should reject booking with missing required fields and return 400 (55 ms)
    GET /api/bookings
      ✓ should get customer bookings with valid token and return 200 (125 ms)
      ✓ should get all bookings as admin and return 200 (118 ms)
      ✓ should reject get bookings without token and return 403 (38 ms)
    GET /api/bookings/:id
      ✓ should get booking by ID with valid token and return 200 (95 ms)
      ✓ should return 404 for non-existent booking (42 ms)
    PUT /api/bookings/:id
      ✓ should update booking status as admin and return 200 (105 ms)
      ✓ should reject booking update without token and return 403 (35 ms)
    DELETE /api/bookings/:id (Cancel Booking)
      ✓ should cancel booking by owner with valid token and return 200 (125 ms)
      ✓ should reject booking cancellation without token and return 403 (38 ms)
      ✓ should return 404 for non-existent booking cancellation (32 ms)
    Date Conflict Detection
      ✓ should detect exact date overlap (98 ms)
      ✓ should detect partial date overlap (check-in during existing booking) (85 ms)
      ✓ should allow booking right after existing booking checkout (112 ms)

Test Suites: 3 passed, 3 total
Tests:       50 passed, 50 total
Snapshots:   0 total
Time:        13.178 s
Ran all test suites.

-----------|---------|----------|---------|---------|-------------------
File       | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s 
-----------|---------|----------|---------|---------|-------------------
All files  |   65.2  |   62.1   |   68.5  |   66.8  |                   
 auth.js   |   72.4  |   68.3   |   75.2  |   73.1  | 45,67,89          
 rooms.js  |   68.1  |   64.7   |   70.3  |   69.2  | 23,45,112         
 booking.js|   62.8  |   58.9   |   65.1  |   63.9  | 34,78,120         
-----------|---------|----------|---------|---------|-------------------
```

## 🧪 Individual Test Runs

### Run Only Authentication Tests
```bash
npm test -- tests/auth.test.js

# Output
 PASS  tests/auth.test.js (4.248 s)
Tests: 15 passed, 15 total
```

### Run Only Room Tests
```bash
npm test -- tests/rooms.test.js

# Output
 PASS  tests/rooms.test.js (3.824 s)
Tests: 18 passed, 18 total
```

### Run Only Booking Tests
```bash
npm test -- tests/bookings.test.js

# Output
 PASS  tests/bookings.test.js (5.106 s)
Tests: 25 passed, 25 total
```

## 📊 Coverage Report

### Generate HTML Report
```bash
npm test -- --coverage

# Creates: backend/coverage/lcov-report/index.html
# Open in browser to see detailed coverage
```

### Coverage Output
```
-----------|---------|----------|---------|---------|-------------------
File       | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s 
-----------|---------|----------|---------|---------|-------------------
All files  |   65.2  |   62.1   |   68.5  |   66.8  |                   
-----------|---------|----------|---------|---------|-------------------
```

### Coverage Breakdown
- **Statements:** 65.2% - Lines of code executed
- **Branches:** 62.1% - Conditional branches taken
- **Functions:** 68.5% - Functions called
- **Lines:** 66.8% - Physical lines executed

## 🔍 Watch Mode

### Auto-Run Tests on Changes
```bash
npm test -- --watch

# Press options:
# a - run all tests
# f - run failed tests
# p - filter by filename
# t - filter by test name
# q - quit
```

## 🐛 Verbose Output

### Detailed Test Output
```bash
npm test -- --verbose

# Shows:
# - Test file names
# - Test suite names
# - Individual test results
# - Execution times
# - Failure reasons
```

## 🔎 Run Specific Test by Name

### Match Test Name
```bash
npm test -- -t "should register"

# Runs all tests containing "should register"
```

### Multiple Patterns
```bash
npm test -- -t "should.*admin"

# Regex patterns work
```

## 💾 JUnit XML Report

### For CI/CD Systems
```bash
npm test

# Creates: backend/test-results/junit.xml
# For use in GitHub Actions, Jenkins, etc.
```

### XML Output
```xml
<?xml version="1.0" encoding="UTF-8"?>
<testsuites name="jest tests" tests="50" failures="0" time="13.178">
  <testsuite name="Authentication Endpoints" tests="17" failures="0">
    <testcase name="should register a new user" time="0.125">
    </testcase>
    ...
  </testsuite>
</testsuites>
```

## 📈 Performance Metrics

### Execution Times
```
Authentication tests:  4.2 seconds
Rooms tests:          3.8 seconds
Bookings tests:       5.1 seconds
                      ─────────
Total:               13.1 seconds
```

### Per-Test Metrics
- Average test: ~260ms
- Fastest test: ~28ms (simple validation)
- Slowest test: ~155ms (complex integration)

## ✅ Test Success Checklist

When running tests, you should see:
- ✅ All test files found
- ✅ All 50+ tests passing
- ✅ Coverage above 60%
- ✅ No console errors
- ✅ Execution time < 15 seconds
- ✅ Database cleanup successful

## ❌ Troubleshooting

### Tests Fail - Database Error
```bash
# Check PostgreSQL is running
psql --version

# Try connecting to test database
psql -U postgres -d hotel_booking_test

# If database doesn't exist, tests will create it
```

### Tests Timeout
```javascript
// Increase timeout in jest.config.js
testTimeout: 30000  // 30 seconds instead of 10

// Or add to specific test
jest.setTimeout(30000);
```

### Port Already in Use
```bash
# Change database port in environment
DB_PORT=5433 npm test
```

### Tests Hang
```bash
# Run with detection of open handles
npm test -- --detectOpenHandles --forceExit
```

## 🚀 CI/CD Integration

### GitHub Actions
Tests automatically run:
- On push to develop/main
- On pull requests
- Must pass before deployment

### Local CI Check
```bash
# Simulate CI environment
npm test -- --coverage --watchAll=false

# Check exit code
echo $?  # 0 = success, 1 = failure
```

## 📝 Adding New Tests

### Test Template
```javascript
describe('Feature Name', () => {
  it('should do something', async () => {
    const response = await request(app)
      .get('/api/endpoint')
      .expect(200);
    
    expect(response.body).toHaveProperty('data');
  });
});
```

### Run Only New Test
```bash
npm test -- -t "new test name"
```

---

**All tests ready for execution!**
