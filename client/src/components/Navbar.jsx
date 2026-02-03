import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <nav className="navbar">
            <div className="container flex-between">
                <Link to="/" className="navbar-brand">
                    🏥 SmartHealth
                </Link>
                <div>
                    {!user ? (
                        <>
                            <Link to="/login" className="nav-link">Login</Link>
                            <Link to="/register" className="nav-link btn btn-primary" style={{ color: 'white', marginLeft: '20px' }}>Register</Link>
                        </>
                    ) : (
                        <>
                            <span style={{ marginRight: '20px' }}>Welcome, {user.name}</span>
                            {user.role === 'patient' && <Link to="/patient-dashboard" className="nav-link">Dashboard</Link>}
                            {user.role === 'doctor' && <Link to="/doctor-dashboard" className="nav-link">Dashboard</Link>}
                            {user.role === 'admin' && <Link to="/admin-dashboard" className="nav-link">Dashboard</Link>}
                            <button onClick={handleLogout} className="btn btn-danger" style={{ marginLeft: '20px' }}>Logout</button>
                        </>
                    )}
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
