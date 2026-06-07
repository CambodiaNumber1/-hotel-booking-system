/**
 * Navigation Component
 */

import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../styles/navbar.css';

const Navbar = () => {
    const { user, isAuthenticated, isAdmin, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <nav className="navbar">
            <div className="nav-container">
                <Link to="/" className="nav-logo">
                    🏨 Hotel Booking
                </Link>

                <div className="nav-menu">
                    {!isAuthenticated ? (
                        <>
                            <Link to="/login" className="nav-link">Login</Link>
                            <Link to="/register" className="nav-link">Register</Link>
                        </>
                    ) : (
                        <>
                            <Link to="/rooms" className="nav-link">Rooms</Link>
                            {isAdmin && (
                                <Link to="/admin" className="nav-link admin-link">Admin Dashboard</Link>
                            )}
                            {!isAdmin && (
                                <Link to="/my-bookings" className="nav-link">My Bookings</Link>
                            )}
                            <span className="nav-user">
                                👤 {user?.firstName || user?.email}
                            </span>
                            <button onClick={handleLogout} className="nav-logout">
                                Logout
                            </button>
                        </>
                    )}
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
