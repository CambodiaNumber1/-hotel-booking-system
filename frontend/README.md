# Hotel Booking System - React Frontend

Complete React frontend for hotel booking system with authentication, room browsing, booking, and admin dashboard.

## Project Structure

```
frontend/
├── src/
│   ├── pages/           # Page components
│   ├── components/      # Reusable components
│   ├── context/        # React Context (Auth)
│   ├── services/       # API calls (Axios)
│   ├── styles/         # CSS stylesheets
│   ├── App.js          # Main app component
│   └── index.js        # React entry point
├── public/
│   └── index.html      # HTML template
├── package.json        # Dependencies
├── .env.example        # Environment variables
└── README.md          # This file
```

## Installation

```bash
cd frontend
npm install
```

## Environment Setup

```bash
cp .env.example .env
# Edit .env with your backend URL
```

## Running the Application

**Development**:
```bash
npm start
```

The app will open at `http://localhost:3000`

**Production Build**:
```bash
npm build
```

## Features

### 🔐 Authentication
- User registration with email validation
- Login with JWT token
- Token stored in localStorage
- Auto logout on token expiry
- Protected routes

### 🏨 Room Management
- Browse all available rooms
- Filter by room type
- Sort by price or capacity
- View room details and amenities
- Book rooms with date picker

### 📅 Booking System
- Select check-in and check-out dates
- Choose number of guests
- Automatic price calculation
- Add special requests
- View and manage bookings
- Cancel bookings

### 👥 User Dashboard
- View personal bookings
- See booking status
- Cancel active bookings
- Responsive booking table

### ⚙️ Admin Dashboard
- Manage rooms (create, edit, delete)
- View all bookings
- Update booking status
- Toggle room availability
- Set room amenities

## Pages

| Route | Component | Access |
|-------|-----------|--------|
| `/` | Home | Public |
| `/login` | Login | Public |
| `/register` | Register | Public |
| `/rooms` | Room Listing | Public |
| `/book-room/:id` | Booking Form | Authenticated |
| `/my-bookings` | Customer Dashboard | Authenticated |
| `/admin` | Admin Dashboard | Admin Only |

## Components

- **Navbar**: Navigation with user menu
- **ProtectedRoute**: Route guard for authenticated pages
- **Alert**: Success/error message display
- **AuthContext**: Global auth state management

## API Services

```javascript
// Authentication
authService.register(email, password, firstName, lastName, phone)
authService.login(email, password)
authService.getProfile()

// Rooms
roomService.getAllRooms()
roomService.getRoomById(id)
roomService.createRoom(...)
roomService.updateRoom(...)
roomService.deleteRoom(id)

// Bookings
bookingService.getAllBookings()
bookingService.getBookingById(id)
bookingService.createBooking(...)
bookingService.updateBooking(...)
bookingService.cancelBooking(id)
```

## Styling

- **Modern CSS** - Clean, responsive design
- **Color scheme** - Professional blue/gray palette
- **Mobile responsive** - Works on all devices
- **No UI libraries** - Pure CSS for flexibility

## Authentication Flow

1. User registers or logs in
2. Backend returns JWT token
3. Token stored in localStorage
4. Token sent in Authorization header
5. Protected routes check token
6. Auto redirect to login if invalid

## API Integration

The frontend connects to backend at `http://localhost:5000/api`

### Request Headers
```
Authorization: Bearer YOUR_TOKEN
Content-Type: application/json
```

### Error Handling
- 401: Redirect to login
- 4xx: Show error message
- 5xx: Show error message

## Tech Stack

- **React 18** - UI framework
- **React Router v6** - Client-side routing
- **Axios** - HTTP client
- **Context API** - State management
- **CSS3** - Styling (no external libraries)

## Best Practices

✅ Token-based authentication  
✅ Protected route guards  
✅ Error handling with user feedback  
✅ Loading states  
✅ Form validation  
✅ Responsive design  
✅ Clean component structure  
✅ Reusable components  

## Development Tips

### Clear LocalStorage
```javascript
localStorage.clear()
```

### Test as Admin
Login with admin account to access `/admin` dashboard

### API Debugging
Open browser DevTools > Network tab to see API calls

## Environment Variables

```
REACT_APP_API_URL=http://localhost:5000/api
```

## Next Steps

After running the frontend, proceed to:
- Phase 3: Docker containerization
- Phase 4: CI/CD pipeline setup
- Phase 5: Testing configuration
- Phase 6: Monitoring setup
- Phase 7: Infrastructure as Code (Terraform)
