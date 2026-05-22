import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import NotificationsDropdown from './NotificationsDropdown';
import './Navbar.css';

const Navbar = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [isOpen, setIsOpen] = useState(false);

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <nav className="navbar">
            <div className="container nav-container">
                <Link to="/" className="nav-logo">
                    <span style={{ color: 'var(--accent-green)', fontSize: '0.6rem' }}>●</span>
                    Event X
                </Link>

                {/* Desktop Menu */}
                <div className="nav-links desktop-only">
                    {user?.role !== 'admin' && user?.role !== 'organizer' && (
                        <>
                            <Link to="/" className="nav-link">Home</Link>
                            <Link to="/events" className="nav-link">Events</Link>
                            <Link to="/about" className="nav-link">About</Link>
                            <Link to="/contact" className="nav-link">Contact</Link>
                        </>
                    )}
                    {user ? (
                        <>
                            <Link to="/my-dashboard" className="nav-link">MyDashboard</Link>
                            <div className="user-menu" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                <NotificationsDropdown />
                                <span className="user-name">{user.name}</span>
                                <button onClick={handleLogout} className="nav-link" style={{ cursor: 'pointer' }}>
                                    /Logout
                                </button>
                            </div>
                        </>
                    ) : (
                        <div className="auth-buttons">
                            <Link to="/login" className="nav-link">Login</Link>
                            <Link to="/signup" className="btn">Sign Up</Link>
                        </div>
                    )}
                </div>

                {/* Mobile Toggle */}
                <button className="mobile-toggle" onClick={() => setIsOpen(!isOpen)}>
                    {isOpen ? <X size={20} /> : <Menu size={20} />}
                </button>

                {/* Mobile Menu */}
                {isOpen && (
                    <div className="mobile-menu">
                        {user?.role !== 'admin' && user?.role !== 'organizer' && (
                            <>
                                <Link to="/" className="nav-link" onClick={() => setIsOpen(false)}>/Home</Link>
                                <Link to="/events" className="nav-link" onClick={() => setIsOpen(false)}>/Events</Link>
                                <Link to="/about" className="nav-link" onClick={() => setIsOpen(false)}>/About</Link>
                                <Link to="/contact" className="nav-link" onClick={() => setIsOpen(false)}>/Contact</Link>
                            </>
                        )}
                        {user ? (
                            <>
                                <Link to="/my-dashboard" className="nav-link" onClick={() => setIsOpen(false)}>/MyDashboard</Link>
                                <div style={{ display: 'flex', justifyContent: 'center', padding: '1rem 0' }}>
                                    <NotificationsDropdown />
                                </div>
                                <button onClick={() => { handleLogout(); setIsOpen(false); }} className="btn btn-dark w-full mt-2">/Logout</button>
                            </>
                        ) : (
                            <>
                                <Link to="/login" className="nav-link" onClick={() => setIsOpen(false)}>/Login</Link>
                                <Link to="/signup" className="btn btn-primary w-full mt-2" onClick={() => setIsOpen(false)}>Sign Up</Link>
                            </>
                        )}
                    </div>
                )}
            </div>
        </nav>
    );
};

export default Navbar;
