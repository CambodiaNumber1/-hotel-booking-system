# Hotel Booking System - Backend API

Complete REST API for hotel booking system built with Node.js and Express.

## Project Structure

```
backend/
├── src/
│   ├── config/          # Database and configuration
│   ├── controllers/     # Business logic
│   ├── routes/         # API routes
│   ├── middleware/     # Authentication and middleware
│   ├── utils/          # Validation utilities
│   └── server.js       # Express app entry point
├── tests/              # Unit and integration tests
├── package.json        # Dependencies
├── jest.config.js      # Jest testing configuration
├── .env.example        # Environment variables template
└── README.md          # This file
```

## Installation

```bash
cd backend
npm install
```

## Environment Setup

```bash
cp .env.example .env
# Edit .env with your database credentials
```

## Database Initialization

```bash
npm run db:init
```

This creates all necessary tables:
- **users** - User accounts with roles (admin/customer)
- **rooms** - Hotel rooms with pricing and amenities
- **bookings** - Room reservations

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login and get JWT token
- `GET /api/auth/me` - Get current user profile

### Users (CRUD)
- `GET /api/users` - Get all users (admin only)
- `GET /api/users/:id` - Get user by ID
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user (admin only)

### Rooms (CRUD)
- `GET /api/rooms` - Get all available rooms
- `GET /api/rooms/:id` - Get room details
- `POST /api/rooms` - Create room (admin only)
- `PUT /api/rooms/:id` - Update room (admin only)
- `DELETE /api/rooms/:id` - Delete room (admin only)

### Bookings (CRUD)
- `GET /api/bookings` - Get bookings (own or all if admin)
- `GET /api/bookings/:id` - Get booking details
- `POST /api/bookings` - Create new booking
- `PUT /api/bookings/:id` - Update booking
- `DELETE /api/bookings/:id` - Cancel booking

### Utility
- `GET /api/health` - Health check endpoint

## Running the Server

**Development** (with auto-reload):
```bash
npm run dev
```

**Production**:
```bash
npm start
```

## Testing

Run all tests:
```bash
npm test
```

Run tests in watch mode:
```bash
npm run test:watch
```

## Security Features

- ✅ JWT Authentication
- ✅ Password hashing with bcrypt
- ✅ Role-based access control (RBAC)
- ✅ Input validation
- ✅ Environment variables for secrets
- ✅ CORS enabled

## API Response Format

All responses follow a consistent JSON format:

**Success**:
```json
{
  "status": "success",
  "message": "Operation successful",
  "data": { ... }
}
```

**Error**:
```json
{
  "status": "error",
  "message": "Error description"
}
```

## Example Usage

### Register User
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "password123",
    "firstName": "John",
    "lastName": "Doe"
  }'
```

### Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "password123"
  }'
```

### Get User Profile (Authenticated)
```bash
curl -X GET http://localhost:5000/api/auth/me \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: PostgreSQL
- **Authentication**: JWT (jsonwebtoken)
- **Password Hashing**: bcryptjs
- **Testing**: Jest + Supertest
- **Development**: Nodemon

## Environment Variables

```
NODE_ENV=development
PORT=5000

# Database
DB_HOST=localhost
DB_PORT=5432
DB_NAME=hotel_booking
DB_USER=postgres
DB_PASSWORD=postgres

# JWT
JWT_SECRET=your_secret_key_here
JWT_EXPIRE=24h

# CORS
CORS_ORIGIN=http://localhost:3000
```

## Error Handling

The API includes comprehensive error handling:
- ✅ Validation errors (400)
- ✅ Authentication errors (401)
- ✅ Authorization errors (403)
- ✅ Not found errors (404)
- ✅ Conflict errors (409)
- ✅ Server errors (500)

## Next Steps

Ready for Phase 2? Request the frontend React application with:
- Login/Register pages
- Room listing
- Booking form
- Admin dashboard
