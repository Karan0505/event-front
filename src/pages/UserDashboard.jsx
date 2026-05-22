import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useEvents } from '../context/EventContext';
import { useNavigate, Link } from 'react-router-dom';
import {
    LayoutDashboard, Search, Ticket, CreditCard, Settings, Calendar,
    MapPin, Clock, Users, Download, X, CheckCircle, Filter,
    ArrowRight, TrendingUp, Star, ChevronRight, QrCode
} from 'lucide-react';
import QRCode from 'react-qr-code';
import api from '../api';
import './UserDashboard.css';
import PaymentModal from '../components/PaymentModal';

// ─── Countdown Timer Component ───
const CountdownTimer = ({ targetDate }) => {
    const [timeLeft, setTimeLeft] = useState({});

    useEffect(() => {
        const calcTime = () => {
            const now = new Date();
            const target = new Date(targetDate);
            const diff = target - now;

            if (diff <= 0) return { days: 0, hrs: 0, min: 0, sec: 0 };

            return {
                days: Math.floor(diff / (1000 * 60 * 60 * 24)),
                hrs: Math.floor((diff / (1000 * 60 * 60)) % 24),
                min: Math.floor((diff / (1000 * 60)) % 60),
                sec: Math.floor((diff / 1000) % 60),
            };
        };

        setTimeLeft(calcTime());
        const timer = setInterval(() => setTimeLeft(calcTime()), 1000);
        return () => clearInterval(timer);
    }, [targetDate]);

    return (
        <div className="ud-countdown">
            {Object.entries(timeLeft).map(([label, value]) => (
                <div key={label} className="ud-countdown-unit">
                    <span className="value">{String(value).padStart(2, '0')}</span>
                    <span className="label">{label}</span>
                </div>
            ))}
        </div>
    );
};

// ─── Booking Success Overlay ───
const BookingSuccessOverlay = ({ event, onClose }) => {
    useEffect(() => {
        const timer = setTimeout(onClose, 5000);
        return () => clearTimeout(timer);
    }, [onClose]);

    return (
        <div className="ud-booking-success-overlay" onClick={onClose}>
            <div className="ud-booking-success-card" onClick={(e) => e.stopPropagation()}>
                <div className="ud-success-check">
                    <CheckCircle />
                </div>
                <h2 className="ud-success-title">BOOKING CONFIRMED!</h2>
                <p className="ud-success-subtitle">
                    // Your ticket for "{event.title}" has been booked successfully.
                </p>
                <button onClick={onClose} className="btn btn-primary w-full">
                    Awesome! →
                </button>
            </div>
        </div>
    );
};

// ─── Booking / Add Ticket Modal ───
const BookingModal = ({ event, onClose, onConfirm, isBookingInProgress, alreadyBooked = 0, absoluteMaxTickets = 10 }) => {
    const maxTicketsAllowed = Math.max(0, absoluteMaxTickets - alreadyBooked);
    const [quantity, setQuantity] = useState(maxTicketsAllowed > 0 ? 1 : 0);

    const handleConfirm = () => {
        if (quantity > 0 && quantity <= maxTicketsAllowed) {
            onConfirm(quantity);
        }
    };

    return (
        <div className="ud-booking-success-overlay" onClick={onClose} style={{ zIndex: 1000 }}>
            <div className="ud-booking-success-card" onClick={(e) => e.stopPropagation()} style={{ textAlign: 'center', maxWidth: '350px' }}>
                <div style={{ position: 'absolute', top: '10px', right: '10px', cursor: 'pointer' }} onClick={onClose}>
                    <X size={20} />
                </div>
                <h2 className="ud-success-title" style={{ fontSize: '1.5rem', marginBottom: '0.5rem', color: '#111' }}>{event.title}</h2>
                <p style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', color: '#555', marginBottom: '0.5rem' }}>Select number of tickets</p>
                <p style={{ fontFamily: 'var(--font-mono)', fontSize: '0.7rem', color: 'var(--accent-yellow)', background: '#111', padding: '0.2rem 0.5rem', display: 'inline-block', marginBottom: '1.5rem', fontWeight: 'bold' }}>
                    {alreadyBooked > 0 ? `You have ${alreadyBooked} ticket(s) (Max ${absoluteMaxTickets})` : `Max ${absoluteMaxTickets} per user`}
                </p>

                {maxTicketsAllowed === 0 ? (
                    <p style={{ color: '#991b1b', fontWeight: 'bold', marginBottom: '1.5rem' }}>Max Limit Reached</p>
                ) : (
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
                        <button
                            onClick={() => setQuantity(Math.max(1, quantity - 1))}
                            className="btn btn-secondary"
                            style={{ padding: '0.5rem', fontSize: '1.2rem', lineHeight: '1', width: '40px' }}
                        >
                            -
                        </button>
                        <span style={{ fontSize: '1.8rem', fontWeight: '900', fontFamily: 'var(--font-mono)', minWidth: '40px' }}>{quantity}</span>
                        <button
                            onClick={() => setQuantity(Math.min(maxTicketsAllowed, quantity + 1))}
                            className="btn btn-secondary"
                            style={{ padding: '0.5rem', fontSize: '1.2rem', lineHeight: '1', width: '40px', opacity: quantity >= maxTicketsAllowed ? 0.5 : 1 }}
                            disabled={quantity >= maxTicketsAllowed}
                        >
                            +
                        </button>
                    </div>
                )}

                <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button onClick={onClose} className="btn btn-secondary w-full" disabled={isBookingInProgress}>
                        {maxTicketsAllowed === 0 ? 'Close' : 'Cancel'}
                    </button>
                    {maxTicketsAllowed > 0 && (
                        <button onClick={handleConfirm} className="btn btn-primary w-full" disabled={isBookingInProgress}>
                            {isBookingInProgress ? 'Processing...' : 'Confirm'}
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};

// ─── QR Code Modal ───
const QRCodeModal = ({ event, user, onClose, cancelledCount = 0 }) => {
    const totalOwned = event.attendees ? event.attendees.filter(a => {
        const id = typeof a === 'string' ? a : (a._id?.toString() || a.toString());
        return id === user._id.toString();
    }).length : 1;
    const membersCount = Math.max(0, totalOwned - cancelledCount);
    const userSeats = event.seatsRecord?.filter(record =>
        (typeof record.user === 'string' ? record.user : record.user._id?.toString() || record.user.toString()) === user._id.toString()
    ).flatMap(r => r.seats) || [];
    const seatDisplay = event.category === 'Movies' && userSeats.length > 0 ? userSeats.join(', ') : null;

    const ticketId = `TKT-${event._id.slice(-8).toUpperCase()}-${user._id.slice(-4).toUpperCase()}`;
    const qrLink = `${window.location.origin}/ticket/${event._id}?name=${encodeURIComponent(user.name)}&email=${encodeURIComponent(user.email)}&u=${user._id}&members=${membersCount}`;

    return (
        <div className="ud-booking-success-overlay" onClick={onClose} style={{ zIndex: 1000 }}>
            <div className="ud-booking-success-card" onClick={(e) => e.stopPropagation()} style={{ textAlign: 'center', maxWidth: '350px' }}>
                <div style={{ position: 'absolute', top: '10px', right: '10px', cursor: 'pointer' }} onClick={onClose}>
                    <X size={20} />
                </div>
                <h2 className="ud-success-title" style={{ fontSize: '1.5rem', marginBottom: '1.5rem', color: '#111' }}>E-TICKET</h2>
                <div style={{ background: 'white', padding: '16px', display: 'inline-block', border: 'var(--border-thick)', boxShadow: '8px 8px 0px #111', marginBottom: '1.5rem' }}>
                    <QRCode value={qrLink} size={200} />
                </div>
                <p style={{ fontFamily: 'var(--font-mono)', fontWeight: '900', fontSize: '1.1rem', marginBottom: '0.2rem', textTransform: 'uppercase' }}>{event.title}</p>
                <p style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', color: '#555', marginBottom: '0.5rem' }}>{ticketId}</p>
                <p style={{ fontFamily: 'var(--font-mono)', fontSize: '0.9rem', color: '#333', marginBottom: seatDisplay ? '0.2rem' : '1.5rem', fontWeight: 'bold' }}>Members: {membersCount}</p>
                {seatDisplay && (
                    <p style={{ fontFamily: 'var(--font-mono)', fontSize: '0.9rem', color: 'var(--accent-green)', marginBottom: '1.5rem', fontWeight: 'bold' }}>Seats: {seatDisplay}</p>
                )}
                <button onClick={onClose} className="btn btn-primary w-full">
                    Close Viewer
                </button>
            </div>
        </div>
    );
};

// ─── Cancel Ticket Modal ───
const CancelModal = ({ event, onClose, onConfirm, currentlyOwned = 1 }) => {
    const [quantity, setQuantity] = useState(Math.max(1, Math.min(1, currentlyOwned)));

    const handleConfirm = () => {
        if (quantity > 0 && quantity <= currentlyOwned) {
            onConfirm(quantity);
        }
    };

    return (
        <div className="ud-booking-success-overlay" onClick={onClose} style={{ zIndex: 1000 }}>
            <div className="ud-booking-success-card" onClick={(e) => e.stopPropagation()} style={{ textAlign: 'center', maxWidth: '350px' }}>
                <div style={{ position: 'absolute', top: '10px', right: '10px', cursor: 'pointer' }} onClick={onClose}>
                    <X size={20} />
                </div>
                <h2 className="ud-success-title" style={{ fontSize: '1.5rem', marginBottom: '0.5rem', color: '#991b1b' }}>CANCEL TICKETS</h2>
                <p style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', color: '#555', marginBottom: '0.5rem' }}>How many tickets to cancel for</p>
                <p style={{ fontFamily: 'var(--font-mono)', fontSize: '0.9rem', color: '#111', fontWeight: 'bold', marginBottom: '1.5rem' }}>{event.title}</p>

                <p style={{ fontFamily: 'var(--font-mono)', fontSize: '0.7rem', color: '#fef2f2', background: '#991b1b', padding: '0.2rem 0.6rem', display: 'inline-block', marginBottom: '1.5rem', fontWeight: 'bold', borderRadius: '4px' }}>
                    Available to cancel: {currentlyOwned}
                </p>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
                    <button
                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                        className="btn btn-secondary"
                        style={{ padding: '0.5rem', fontSize: '1.2rem', lineHeight: '1', width: '40px' }}
                    >
                        -
                    </button>
                    <span style={{ fontSize: '1.8rem', fontWeight: '900', fontFamily: 'var(--font-mono)', minWidth: '40px', color: '#991b1b' }}>{quantity}</span>
                    <button
                        onClick={() => setQuantity(Math.min(currentlyOwned, quantity + 1))}
                        className="btn btn-secondary"
                        style={{ padding: '0.5rem', fontSize: '1.2rem', lineHeight: '1', width: '40px', opacity: quantity >= currentlyOwned ? 0.5 : 1 }}
                        disabled={quantity >= currentlyOwned}
                    >
                        +
                    </button>
                </div>

                <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button onClick={onClose} className="btn btn-secondary w-full">
                        Close
                    </button>
                    <button onClick={handleConfirm} className='btn-btn-secondary1' style={{ background: '#991b1b' }}>
                        Cancel<br />Tickets
                    </button>
                </div>
            </div>
        </div>
    );
};

// ─── Rebook Modal ───
const RebookModal = ({ event, onClose, onConfirm, initiallyCancelled = 1 }) => {
    const [quantity, setQuantity] = useState(Math.max(1, Math.min(1, initiallyCancelled)));

    const handleConfirm = () => {
        if (quantity > 0 && quantity <= initiallyCancelled) {
            onConfirm(quantity);
        }
    };

    return (
        <div className="ud-booking-success-overlay" onClick={onClose} style={{ zIndex: 1000 }}>
            <div className="ud-booking-success-card" onClick={(e) => e.stopPropagation()} style={{ textAlign: 'center', maxWidth: '350px' }}>
                <div style={{ position: 'absolute', top: '10px', right: '10px', cursor: 'pointer' }} onClick={onClose}>
                    <X size={20} />
                </div>
                <h2 className="ud-success-title" style={{ fontSize: '1.5rem', marginBottom: '0.5rem', color: '#16a34a' }}>RE-BOOK TICKETS</h2>
                <p style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', color: '#555', marginBottom: '0.5rem' }}>How many cancelled tickets to re-book for</p>
                <p style={{ fontFamily: 'var(--font-mono)', fontSize: '0.9rem', color: '#111', fontWeight: 'bold', marginBottom: '1.5rem' }}>{event.title}</p>

                <p style={{ fontFamily: 'var(--font-mono)', fontSize: '0.7rem', color: '#f0fdf4', background: '#16a34a', padding: '0.2rem 0.6rem', display: 'inline-block', marginBottom: '1.5rem', fontWeight: 'bold', borderRadius: '4px' }}>
                    Available to re-book: {initiallyCancelled}
                </p>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
                    <button
                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                        className="btn btn-secondary"
                        style={{ padding: '0.5rem', fontSize: '1.2rem', lineHeight: '1', width: '40px' }}
                    >
                        -
                    </button>
                    <span style={{ fontSize: '1.8rem', fontWeight: '900', fontFamily: 'var(--font-mono)', minWidth: '40px', color: '#16a34a' }}>{quantity}</span>
                    <button
                        onClick={() => setQuantity(Math.min(initiallyCancelled, quantity + 1))}
                        className="btn btn-secondary"
                        style={{ padding: '0.5rem', fontSize: '1.2rem', lineHeight: '1', width: '40px', opacity: quantity >= initiallyCancelled ? 0.5 : 1 }}
                        disabled={quantity >= initiallyCancelled}
                    >
                        +
                    </button>
                </div>

                <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button onClick={onClose} className="btn btn-secondary w-full">
                        Close
                    </button>
                    <button className='btn-btn-secondary1' onClick={handleConfirm} >
                        Re-book Tickets
                    </button>
                </div>
            </div>
        </div>
    );
};

// ─── Generate Ticket PDF (as downloadable HTML) ───
const downloadTicketPDF = (event, user, cancelledCount = 0) => {
    const totalOwned = event.attendees ? event.attendees.filter(a => (typeof a === 'string' ? a : a._id) === user._id).length : 1;
    const membersCount = totalOwned;
    const ticketId = `TKT-${event._id.slice(-8).toUpperCase()}`;
    const barcode = Array.from({ length: 22 }, () => Math.random() > 0.5 ? '█' : '▌').join('');

    const userSeats = event.seatsRecord?.filter(record =>
        (typeof record.user === 'string' ? record.user : record.user._id?.toString() || record.user.toString()) === user._id.toString()
    ).flatMap(r => r.seats) || [];
    const seatDisplay = event.category === 'Movies' && userSeats.length > 0 ? userSeats.join(', ') : null;

    const html = `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>Ticket - ${event.title}</title>
    <style>
        @import url('https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=Inter:wght@400;700;900&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { font-family: 'Inter', sans-serif; background: #f5f5f0; padding: 40px; display: flex; justify-content: center; }
        .ticket { background: white; border: 3px solid #111; max-width: 500px; width: 100%; padding: 32px; position: relative; }
        .ticket::before, .ticket::after {
            content: ''; position: absolute; width: 24px; height: 24px;
            background: #f5f5f0; border-radius: 50%; top: 50%;
            border: 3px solid #111;
        }
        .ticket::before { left: -14px; }
        .ticket::after { right: -14px; }
        .header { text-align: center; padding-bottom: 20px; border-bottom: 2px dashed #111; margin-bottom: 20px; }
        .header h1 { font-size: 24px; font-weight: 900; text-transform: uppercase; letter-spacing: -0.02em; }
        .header p { font-family: 'Space Mono', monospace; font-size: 11px; color: #555; text-transform: uppercase; margin-top: 4px; }
        .badge { display: inline-block; background: #f5e642; border: 2px solid #111; padding: 4px 12px; font-family: 'Space Mono', monospace; font-size: 10px; font-weight: 700; text-transform: uppercase; margin-bottom: 12px; }
        .details { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 20px; }
        .field label { font-family: 'Space Mono', monospace; font-size: 9px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.1em; color: #555; display: block; margin-bottom: 2px; }
        .field span { font-weight: 700; font-size: 14px; }
        .barcode { text-align: center; padding-top: 20px; border-top: 2px dashed #111; font-family: 'Space Mono', monospace; overflow: hidden; width: 100%; }
        .barcode-bars { font-size: 22px; letter-spacing: 2px; line-height: 1; margin-bottom: 6px; white-space: nowrap; overflow: hidden; text-overflow: clip; }
        .barcode-id { font-size: 10px; letter-spacing: 0.3em; color: #555; }
        .footer { text-align: center; margin-top: 16px; font-family: 'Space Mono', monospace; font-size: 9px; color: #999; text-transform: uppercase; }
        @media print { body { padding: 0; background: white; } }
    </style>
</head>
<body>
    <div class="ticket">
        <div class="header">
            <div class="badge">● EventMgr.exe</div>
            <h1>${event.title}</h1>
            <p>Event Ticket — ${event.category}</p>
        </div>
        <div class="details">
            <div class="field"><label>Attendee</label><span>${user.name}</span></div>
            <div class="field"><label>Email</label><span>${user.email}</span></div>
            <div class="field"><label>Date</label><span>${new Date(event.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</span></div>
            <div class="field"><label>Time</label><span>${event.time}</span></div>
            <div class="field"><label>Location</label><span>${event.location}</span></div>
            <div class="field"><label>Members</label><span>${membersCount}</span></div>
            ${seatDisplay ? `<div class="field"><label>Seats</label><span>${seatDisplay}</span></div>` : ''}
            <div class="field"><label>Amount Paid</label><span>₹${((event.price || 0) * membersCount).toLocaleString('en-IN')}</span></div>
        </div>
        <div class="barcode">
            <div class="barcode-bars">${barcode}</div>
            <div class="barcode-id">${ticketId}</div>
        </div>
        <div class="footer">This ticket is non-transferable · Present at venue</div>
    </div>
    <script>window.onload = () => window.print();</script>
</body>
</html>`;

    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ticket-${event.title.replace(/\s+/g, '-').toLowerCase()}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
};

// ─── MAIN COMPONENT ───
const UserDashboard = () => {
    const { user } = useAuth();
    const { events, registerForEvent, cancelRegistration, rebookRegistration, fetchEvents } = useEvents();
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('overview');
    const [searchQuery, setSearchQuery] = useState('');
    const [categoryFilter, setCategoryFilter] = useState('All');
    const [cityFilter, setCityFilter] = useState('All');
    const [bookingFilter, setBookingFilter] = useState('All');
    const [bookingSuccess, setBookingSuccess] = useState(null);
    const [bookingInProgress, setBookingInProgress] = useState(null);
    const [profileForm, setProfileForm] = useState({ name: '', email: '' });
    const [profileMsg, setProfileMsg] = useState('');
    const [showQRForEvent, setShowQRForEvent] = useState(null);
    const [showBookingModalForEvent, setShowBookingModalForEvent] = useState(null);
    const [showCancelModalForEvent, setShowCancelModalForEvent] = useState(null);
    const [showRebookModalForEvent, setShowRebookModalForEvent] = useState(null);
    const [paymentModalConfig, setPaymentModalConfig] = useState({ isOpen: false, originalAmount: 0, onSuccess: null });

    useEffect(() => {
        if (user) {
            setProfileForm({ name: user.name, email: user.email });
        }
    }, [user]);

    if (!user) {
        return (
            <div className="container section text-center">
                <h2>ACCESS DENIED</h2>
                <p style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-secondary)', marginTop: '1rem' }}>
                    Please log in to access your dashboard.
                </p>
                <Link to="/login" className="btn btn-primary mt-4">Login →</Link>
            </div>
        );
    }

    const getUserOwnedTicketsCount = (event) => {
        if (!event || !event.attendees) return 0;
        const count = event.attendees.filter(a => {
            const id = typeof a === 'string' ? a : (a._id?.toString() || a.toString());
            return id === user._id.toString();
        }).length;
        return count;
    };

    const getUserCancelledTicketsCount = (event) => {
        if (!event || !event.cancelledAttendees) return 0;
        const count = event.cancelledAttendees.filter(a => {
            const id = typeof a === 'string' ? a : (a._id?.toString() || a.toString());
            return id === user._id.toString();
        }).length;
        return count;
    };

    // My registered events
    const myBookings = events.filter(e =>
        e.attendees?.some(a => {
            const id = typeof a === 'string' ? a : (a._id?.toString() || a.toString());
            return id === user._id.toString();
        }) ||
        e.cancelledAttendees?.some(a => {
            const id = typeof a === 'string' ? a : (a._id?.toString() || a.toString());
            return id === user._id.toString();
        })
    );

    const activeBookings = myBookings.filter(e => {
        return getUserOwnedTicketsCount(e) > 0;
    });

    const upcomingEvents = activeBookings
        .filter(e => new Date(e.date) >= new Date())
        .sort((a, b) => new Date(a.date) - new Date(b.date));

    // Browse events
    const cities = ['All', ...new Set(events.map(e => e.location?.split(',').pop()?.trim()).filter(Boolean))];

    const filteredEvents = events.filter(e => {
        const isPast = new Date(e.date).setHours(23, 59, 59, 999) < new Date().getTime();
        if (isPast) return false;

        const matchesSearch = e.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            (e.location && e.location.toLowerCase().includes(searchQuery.toLowerCase())) ||
            (e.description && e.description.toLowerCase().includes(searchQuery.toLowerCase()));
        const matchesCategory = categoryFilter === 'All' || e.category === categoryFilter;
        const matchesCity = cityFilter === 'All' || (e.location && e.location.split(',').pop()?.trim() === cityFilter);
        return matchesSearch && matchesCategory && matchesCity;
    });

    const categories = ['All', 'Technology', 'Music', 'Business', 'Sports', 'Art', 'Food', 'Movies', 'General'];

    const handleBook = async (event) => {
        setShowBookingModalForEvent(event);
    };

    const handleRebookBooking = (event) => {
        setShowRebookModalForEvent(event);
    };

    const confirmRebookBooking = async (quantity) => {
        const event = showRebookModalForEvent;
        if (!event) return;

        setPaymentModalConfig({
            isOpen: true,
            originalAmount: (event.price || 499) * quantity,
            onSuccess: async () => {
                setPaymentModalConfig({ isOpen: false, originalAmount: 0, onSuccess: null });
                setBookingInProgress(event._id);
                const result = await rebookRegistration(event._id, quantity);
                setBookingInProgress(null);
                setShowRebookModalForEvent(null);

                if (result.success) {
                    setBookingSuccess(event);
                } else {
                    alert(result.message || 'Failed to rebook tickets.');
                }
            }
        });
    };

    const confirmBooking = async (quantity) => {
        const event = showBookingModalForEvent;
        if (!event) return;

        setPaymentModalConfig({
            isOpen: true,
            originalAmount: (event.price || 499) * quantity,
            onSuccess: async () => {
                setPaymentModalConfig({ isOpen: false, originalAmount: 0, onSuccess: null });
                setBookingInProgress(event._id);

                const result = await registerForEvent(event._id, quantity);
                setBookingInProgress(null);
                setShowBookingModalForEvent(null);

                if (result.success) {
                    setBookingSuccess(event);
                } else {
                    alert(result.message || 'Failed to book tickets. Checking remaining capacity...');
                }
            }
        });
    };

    const handleCancelBooking = (event) => {
        setShowCancelModalForEvent(event);
    };

    const confirmCancelBooking = async (quantity) => {
        const event = showCancelModalForEvent;
        if (!event) return;

        setBookingInProgress(event._id);
        const result = await cancelRegistration(event._id, quantity);
        setBookingInProgress(null);
        setShowCancelModalForEvent(null);

        if (!result.success) {
            alert(result.message || 'Failed to cancel tickets.');
        }
    };

    const isRegistered = (event) => {
        return getUserOwnedTicketsCount(event) > 0;
    };

    const getBookingStatus = (event) => {
        const owned = getUserOwnedTicketsCount(event);
        if (owned <= 0) return 'cancelled';
        if (new Date(event.date) < new Date()) return 'past';
        const daysUntil = Math.ceil((new Date(event.date) - new Date()) / (1000 * 60 * 60 * 24));
        if (daysUntil <= 7) return 'upcoming';
        return 'confirmed';
    };

    const filteredMyBookings = myBookings.filter(event => {
        if (bookingFilter === 'All') return true;
        const status = getBookingStatus(event);
        if (bookingFilter === 'Confirmed') return status === 'upcoming' || status === 'confirmed';
        if (bookingFilter === 'Past') return status === 'past';
        if (bookingFilter === 'Cancelled') return status === 'cancelled';
        return true;
    });

    // Payment history from bookings
    const paymentHistory = myBookings.map(e => {
        const owned = getUserOwnedTicketsCount(e);
        const cancelled = getUserCancelledTicketsCount(e);
        const active = owned;
        return {
            id: `PAY-${e._id.slice(-6).toUpperCase()}`,
            event: e.title,
            date: e.createdAt || e.date,
            amount: (e.price || 499) * active, // Fixed: should calculate amount based on active, not owned
            status: active <= 0 ? 'refunded' : (cancelled > 0 ? 'partial refund' : 'paid'),
        };
    });

    const handleProfileUpdate = (e) => {
        e.preventDefault();
        // Simulated — in real app, call API
        setProfileMsg('Profile updated successfully!');
        setTimeout(() => setProfileMsg(''), 3000);
    };

    const initials = user.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

    const navItems = [
        { id: 'overview', label: 'Overview', icon: LayoutDashboard },
        { id: 'browse', label: 'Browse Events', icon: Search },
        { id: 'bookings', label: 'My Bookings', icon: Ticket },
        { id: 'payments', label: 'Payment History', icon: CreditCard },
        { id: 'profile', label: 'Profile', icon: Settings },
    ];

    return (
        <div className="user-dashboard">
            {/* Sidebar */}
            <aside className="ud-sidebar">
                <div className="ud-sidebar-profile">
                    <div className="ud-avatar">{initials}</div>
                    <div>
                        <div className="ud-user-name">{user.name}</div>
                        <div className="ud-user-role">
                            <span style={{ color: 'var(--accent-green)', fontSize: '0.5rem' }}>●</span>
                            {user.role}
                        </div>
                    </div>
                </div>

                <nav className="ud-nav">
                    {navItems.map(item => (
                        <button
                            key={item.id}
                            className={`ud-nav-item ${activeTab === item.id ? 'active' : ''}`}
                            onClick={() => setActiveTab(item.id)}
                        >
                            <item.icon size={16} />
                            {item.label}
                        </button>
                    ))}
                </nav>
            </aside>

            <main className="ud-main">

                {activeTab === 'overview' && (
                    <>
                        <div className="ud-page-header">
                            <h1 className="ud-page-title">DASHBOARD</h1>
                            <p className="ud-page-subtitle"> Welcome back, {user.name}</p>
                        </div>

                        <div className="ud-stats-grid">
                            <div className="ud-stat-card highlight">
                                <div className="ud-stat-icon"><Ticket size={20} /></div>
                                <div className="ud-stat-value">{activeBookings.length}</div>
                                <div className="ud-stat-label">Active Bookings</div>
                            </div>
                            <div className="ud-stat-card">
                                <div className="ud-stat-icon"><Calendar size={20} /></div>
                                <div className="ud-stat-value">{upcomingEvents.length}</div>
                                <div className="ud-stat-label">Upcoming Events</div>
                            </div>
                            <div className="ud-stat-card">
                                <div className="ud-stat-icon"><TrendingUp size={20} /></div>
                                <div className="ud-stat-value">
                                    ₹{activeBookings.reduce((sum, e) => sum + (e.price || 499), 0).toLocaleString('en-IN')}
                                </div>
                                <div className="ud-stat-label">Total Spent</div>
                            </div>
                            <div className="ud-stat-card">
                                <div className="ud-stat-icon"><Star size={20} /></div>
                                <div className="ud-stat-value">{events.length}</div>
                                <div className="ud-stat-label">Events Available</div>
                            </div>
                        </div>

                        <div className="ud-upcoming-header">
                            <h3 className="ud-section-title">UPCOMING EVENTS</h3>
                            <button onClick={() => setActiveTab('bookings')} className="btn btn-secondary" style={{ padding: '0.5rem 1rem', fontSize: '0.75rem' }}>
                                View All <ChevronRight size={12} />
                            </button>
                        </div>

                        {upcomingEvents.length === 0 ? (
                            <div className="ud-empty-state">
                                <Calendar size={48} />
                                <h3>No Upcoming Events</h3>
                                <p>Browse and book events to see them here</p>
                                <button onClick={() => setActiveTab('browse')} className="btn btn-primary">
                                    Browse Events →
                                </button>
                            </div>
                        ) : (
                            <div className="ud-upcoming-list">
                                {upcomingEvents.slice(0, 5).map(event => (
                                    <div key={event._id} className="ud-upcoming-item">
                                        <div className="ud-upcoming-date-box">
                                            <div className="day">{new Date(event.date).getDate()}</div>
                                            <div className="month">{new Date(event.date).toLocaleString('en', { month: 'short' })}</div>
                                        </div>
                                        <div className="ud-upcoming-info">
                                            <h4>{event.title}</h4>
                                            <div className="ud-upcoming-meta">
                                                <span><Clock size={12} /> {event.time}</span>
                                                <span><MapPin size={12} /> {event.location?.split(',')[0]} • Organizer: {event.location?.split(',').pop()?.trim()}</span>
                                            </div>
                                        </div>
                                        <CountdownTimer targetDate={event.date} />
                                    </div>
                                ))}
                            </div>
                        )}
                    </>
                )}

                {/* ═══ BROWSE EVENTS TAB ═══ */}
                {activeTab === 'browse' && (
                    <>
                        <div className="ud-page-header">
                            <h1 className="ud-page-title">BROWSE EVENTS</h1>
                            <p className="ud-page-subtitle"> Discover & book your next experience</p>
                        </div>

                        <div className="ud-search-bar">
                            <div className="ud-search-input" style={{ position: 'relative' }}>
                                <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
                                <input
                                    type="text"
                                    placeholder="Search events..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    style={{ paddingLeft: '2.5rem' }}
                                />
                            </div>
                            <select
                                className="ud-filter-select"
                                value={cityFilter}
                                onChange={(e) => setCityFilter(e.target.value)}
                            >
                                {cities.map(city => (
                                    <option key={city} value={city}>{city === 'All' ? ' All Cities' : city}</option>
                                ))}
                            </select>
                            <select
                                className="ud-filter-select"
                                value={categoryFilter}
                                onChange={(e) => setCategoryFilter(e.target.value)}
                            >
                                {categories.map(cat => (
                                    <option key={cat} value={cat}>{cat === 'All' ? 'All Categories' : cat}</option>
                                ))}
                            </select>
                        </div>

                        {filteredEvents.length === 0 ? (
                            <div className="ud-no-results">// No events matching your search</div>
                        ) : (
                            <div className="ud-events-grid">
                                {filteredEvents.map((event, idx) => {
                                    const registered = isRegistered(event);
                                    return (
                                        <div key={event._id} className="ud-event-card" style={{ animationDelay: `${idx * 0.08}s` }}>
                                            <img
                                                src={event.image || 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=600'}
                                                alt={event.title}
                                                className="ud-event-card-img"
                                            />
                                            <div className="ud-event-card-body">
                                                <span className="ud-event-card-category">{event.category}</span>
                                                <h3 className="ud-event-card-title">{event.title}</h3>
                                                <div className="ud-event-card-meta">
                                                    <span><Calendar size={12} /> {new Date(event.date).toLocaleDateString()} • {event.time}</span>
                                                    <span><MapPin size={12} /> {event.location?.split(',')[0]} • Organizer: {event.location?.split(',').pop()?.trim()}</span>
                                                    <span><Users size={12} /> {event.attendees?.length || 0} attending</span>
                                                </div>
                                                <div className="ud-event-card-footer" style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem' }}>
                                                    <span className="ud-event-card-price" style={{ margin: 0 }}>₹{event.price?.toLocaleString('en-IN')}</span>
                                                    <div style={{ display: 'flex', alignItems: 'stretch', gap: '0.5rem', flexWrap: 'wrap', flex: 1, justifyContent: 'flex-end' }}>
                                                        {registered && (
                                                            <div className="ud-booking-status confirmed" style={{ fontSize: '0.65rem', padding: '0.4rem 0.5rem', display: 'flex', flexDirection: 'column', justifyContent: 'center', lineHeight: '1.2' }}>
                                                                <span style={{ fontWeight: 900 }}>✓ {getUserOwnedTicketsCount(event)}</span>
                                                                <span style={{ opacity: 0.8 }}>TICKET{getUserOwnedTicketsCount(event) !== 1 ? 'S' : ''}</span>
                                                            </div>
                                                        )}
                                                        {getUserOwnedTicketsCount(event) < 10 ? (
                                                            event.category === 'Movies' ? (
                                                                <Link
                                                                    to={`/events/${event._id}`}
                                                                    className="btn btn-primary"
                                                                    style={{ padding: '0.4rem 0.6rem', fontSize: '0.7rem', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', height: '100%', textDecoration: 'none' }}
                                                                >
                                                                    SELECT SEATS
                                                                </Link>
                                                            ) : (
                                                                <button
                                                                    onClick={() => handleBook(event)}
                                                                    className="btn btn-primary"
                                                                    style={{ padding: '0.4rem 0.6rem', fontSize: '0.7rem', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', height: '100%' }}
                                                                    disabled={bookingInProgress === event._id}
                                                                >
                                                                    {bookingInProgress === event._id
                                                                        ? 'Booking...'
                                                                        : registered ? '+ ADD TICKETS' : 'BOOK NOW'
                                                                    }
                                                                </button>
                                                            )
                                                        ) : (
                                                            <div style={{ padding: '0.4rem 0.6rem', background: '#e5e5e5', border: '2px dashed #888', borderRadius: '4px', display: 'flex', alignItems: 'center' }}>
                                                                <span style={{ fontSize: '0.7rem', fontFamily: 'var(--font-mono)', color: '#555', fontWeight: 700 }}>MAX LIMIT</span>
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                            {new Date(event.date) > new Date() && (
                                                <div style={{ padding: '0 1.25rem 1.25rem' }}>
                                                    <CountdownTimer targetDate={event.date} />
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </>
                )}

                {/* ═══ MY BOOKINGS TAB ═══ */}
                {activeTab === 'bookings' && (
                    <>
                        <div className="ud-page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
                            <div>
                                <h1 className="ud-page-title">MY BOOKINGS</h1>
                                <p className="ud-page-subtitle">Manage your event tickets</p>
                            </div>

                            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginBottom: '0.5rem' }}>
                                {['All', 'Confirmed', 'Past', 'Cancelled'].map(filter => (
                                    <button
                                        key={filter}
                                        onClick={() => setBookingFilter(filter)}
                                        className={`btn ${bookingFilter === filter ? 'btn-primary' : 'btn-secondary'}`}
                                        style={{ padding: '0.5rem 1rem', fontSize: '0.8rem', textTransform: 'uppercase' }}
                                    >
                                        {filter}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {filteredMyBookings.length === 0 ? (
                            <div className="ud-empty-state">
                                <Ticket size={48} />
                                <h3>No Bookings Found</h3>
                                <p>You haven't booked any events matching this filter</p>
                                <button onClick={() => setActiveTab('browse')} className="btn btn-primary">
                                    Browse Events →
                                </button>
                            </div>
                        ) : (
                            <div className="ud-bookings-list">
                                {filteredMyBookings.map(event => {
                                    const status = getBookingStatus(event);
                                    const membersCount = getUserOwnedTicketsCount(event);
                                    const cancelledAmount = getUserCancelledTicketsCount(event);

                                    return (
                                        <div key={event._id} className="ud-booking-card">
                                            <div className="ud-upcoming-date-box">
                                                <div className="day">{new Date(event.date).getDate()}</div>
                                                <div className="month">{new Date(event.date).toLocaleString('en', { month: 'short' })}</div>
                                            </div>
                                            <div className="ud-upcoming-info">
                                                <h4>{event.title}</h4>
                                                <div className="ud-upcoming-meta">
                                                    <span><Clock size={12} /> {event.time}</span>
                                                    <span><MapPin size={12} /> {event.location?.split(',')[0]} • Organizer: {event.location?.split(',').pop()?.trim()}</span>
                                                    <span><Users size={12} /> {membersCount} {membersCount === 1 ? 'Ticket' : 'Tickets'}</span>
                                                    <span>₹{((event.price || 0) * membersCount).toLocaleString('en-IN')}</span>
                                                </div>
                                            </div>
                                            <span className={`ud-booking-status ${status}`}>
                                                {status}
                                            </span>
                                            <div className="ud-booking-actions">
                                                {status !== 'cancelled' && (
                                                    <>
                                                        <button
                                                            className="ud-btn-icon"
                                                            onClick={() => downloadTicketPDF(event, user)}
                                                        >
                                                            <Download size={12} /> Ticket
                                                        </button>

                                                        <button
                                                            className="ud-btn-icon"
                                                            onClick={() => setShowQRForEvent(event)}
                                                        >
                                                            <QrCode size={12} /> View QR
                                                        </button>
                                                    </>
                                                )}

                                                {status === 'cancelled' && cancelledAmount > 0 && (
                                                    <button
                                                        className="ud-btn-icon"
                                                        onClick={() => handleRebookBooking(event)}
                                                    >
                                                        <ArrowRight size={12} /> Re-book Cancelled
                                                    </button>
                                                )}

                                                {status !== 'past' && status !== 'cancelled' && (
                                                    <>
                                                        <button
                                                            className="ud-btn-icon"
                                                            onClick={() => handleBook(event)}
                                                            disabled={bookingInProgress === event._id}
                                                        >
                                                            <Ticket size={12} /> Add Ticket
                                                        </button>
                                                        <button
                                                            className="ud-btn-icon danger"
                                                            onClick={() => handleCancelBooking(event)}
                                                        >
                                                            <X size={12} /> Cancel
                                                        </button>
                                                    </>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </>
                )}

                {/* ═══ PAYMENT HISTORY TAB ═══ */}
                {activeTab === 'payments' && (
                    <>
                        <div className="ud-page-header">
                            <h1 className="ud-page-title">PAYMENT HISTORY</h1>
                            <p className="ud-page-subtitle">Track your transactions</p>
                        </div>

                        {paymentHistory.length === 0 ? (
                            <div className="ud-empty-state">
                                <CreditCard size={48} />
                                <h3>No Payments</h3>
                                <p>Your payment history will appear here</p>
                            </div>
                        ) : (
                            <table className="ud-payments-table">
                                <thead>
                                    <tr>
                                        <th>Payment ID</th>
                                        <th>Event</th>
                                        <th>Date</th>
                                        <th>Amount</th>
                                        <th>Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {paymentHistory.map(payment => (
                                        <tr key={payment.id}>
                                            <td style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem' }}>{payment.id}</td>
                                            <td style={{ fontWeight: 700 }}>{payment.event}</td>
                                            <td style={{ fontFamily: 'var(--font-mono)', fontSize: '0.85rem' }}>
                                                {new Date(payment.date).toLocaleDateString('en-IN')}
                                            </td>
                                            <td className="ud-payment-amount">₹{payment.amount.toLocaleString('en-IN')}</td>
                                            <td>
                                                <span className={`ud-payment-status ${payment.status}`}>
                                                    {payment.status}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </>
                )}

                {/* ═══ PROFILE SETTINGS TAB ═══ */}
                {activeTab === 'profile' && (
                    <>
                        <div className="ud-page-header">
                            <h1 className="ud-page-title">PROFILE SETTINGS</h1>
                            <p className="ud-page-subtitle">Manage your account</p>
                        </div>

                        <div className="ud-profile-form">
                            <div className="ud-profile-avatar-edit">
                                <div className="ud-profile-avatar-large">{initials}</div>
                                <div>
                                    <div style={{ fontWeight: 900, fontSize: '1.1rem', textTransform: 'uppercase' }}>{user.name}</div>
                                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>
                                        {user.email}
                                    </div>
                                    <div className="badge" style={{ marginTop: '0.5rem' }}>
                                        <span style={{ color: 'var(--accent-green)', fontSize: '0.5rem' }}>●</span>
                                        {user.role}
                                    </div>
                                </div>
                            </div>

                            {profileMsg && (
                                <div className="ud-profile-success">
                                    <CheckCircle size={16} /> {profileMsg}
                                </div>
                            )}

                            <form onSubmit={handleProfileUpdate}>
                                <div className="form-group">
                                    <label>Name_</label>
                                    <input
                                        type="text"
                                        value={profileForm.name}
                                        onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Email_</label>
                                    <input
                                        type="email"
                                        value={profileForm.email}
                                        onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Role_</label>
                                    <input type="text" value={user.role} disabled style={{ opacity: 0.6, cursor: 'not-allowed' }} />
                                </div>
                                <div className="form-group">
                                    <label>New Password_ (optional)</label>
                                    <input type="password" placeholder="Leave blank to keep current" />
                                </div>
                                <button type="submit" className="btn btn-primary" style={{ marginTop: '0.5rem' }}>
                                    Save Changes →
                                </button>
                            </form>
                        </div>
                    </>
                )}
            </main>

            {/* Booking Success Overlay */}
            {bookingSuccess && (
                <BookingSuccessOverlay
                    event={bookingSuccess}
                    onClose={() => setBookingSuccess(null)}
                />
            )}

            {/* QR Code Overlay */}
            {showQRForEvent && (
                <QRCodeModal
                    event={showQRForEvent}
                    user={user}
                    onClose={() => setShowQRForEvent(null)}
                    cancelledCount={getUserCancelledTicketsCount(showQRForEvent)}
                />
            )}
            {/* Booking / Add Modal */}
            {showBookingModalForEvent && (
                <BookingModal
                    event={showBookingModalForEvent}
                    onClose={() => setShowBookingModalForEvent(null)}
                    onConfirm={confirmBooking}
                    isBookingInProgress={bookingInProgress === showBookingModalForEvent._id}
                    alreadyBooked={getUserOwnedTicketsCount(showBookingModalForEvent)}
                />
            )}
            {/* Cancel Tickets Modal */}
            {showCancelModalForEvent && (
                <CancelModal
                    event={showCancelModalForEvent}
                    onClose={() => setShowCancelModalForEvent(null)}
                    onConfirm={confirmCancelBooking}
                    currentlyOwned={getUserOwnedTicketsCount(showCancelModalForEvent)}
                />
            )}
            {/* Rebook Tickets Modal */}
            {showRebookModalForEvent && (
                <RebookModal
                    event={showRebookModalForEvent}
                    onClose={() => setShowRebookModalForEvent(null)}
                    onConfirm={confirmRebookBooking}
                    initiallyCancelled={getUserCancelledTicketsCount(showRebookModalForEvent)}
                />
            )}

            <PaymentModal
                isOpen={paymentModalConfig.isOpen}
                onClose={() => setPaymentModalConfig({ isOpen: false, originalAmount: 0, onSuccess: null })}
                originalAmount={paymentModalConfig.originalAmount || 0}
                discountPercentage={0}
                onSuccess={paymentModalConfig.onSuccess}
            />
        </div>
    );
};

export default UserDashboard;
