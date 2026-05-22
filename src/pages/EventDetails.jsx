import { useParams, useNavigate } from 'react-router-dom';
import { useEvents } from '../context/EventContext';
import { useAuth } from '../context/AuthContext';
import { Calendar, MapPin, Clock, Share2, ArrowLeft } from 'lucide-react';
import { useState, useEffect } from 'react';
import './EventDetails.css';
import PaymentModal from '../components/PaymentModal';
import api from '../api';

const EventDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { events, registerForEvent } = useEvents();
    const { user } = useAuth();
    const [isRegistering, setIsRegistering] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);
    const [quantity, setQuantity] = useState(1);
    const [showPaymentModal, setShowPaymentModal] = useState(false);
    const [selectedSeats, setSelectedSeats] = useState([]);

    // Promo Code State
    const [promoCode, setPromoCode] = useState('');
    const [discountPercentage, setDiscountPercentage] = useState(0);
    const [promoError, setPromoError] = useState('');
    const [isValidatingPromo, setIsValidatingPromo] = useState(false);
    const [appliedPromo, setAppliedPromo] = useState(null);
    const [isCopied, setIsCopied] = useState(false);
    const [availableOffers, setAvailableOffers] = useState([]);

    useEffect(() => {
        if (id) {
            api.getEventOffers(id).then(data => {
                setAvailableOffers(data);
            }).catch(err => console.error('Error fetching offers:', err));
        }
    }, [id]);

    const event = events.find(e => e._id === id);

    if (!event) {
        return (
            <div className="container section text-center">
                <h2>EVENT NOT FOUND</h2>
                <button onClick={() => navigate(-1)} className="btn btn-primary mt-4">Back to Events</button>
            </div>
        );
    }

    const isRegistered = user && event.attendees?.some(a =>
        (typeof a === 'string' ? a : a._id) === user._id
    );

    const userTicketCount = user ? (event.attendees?.filter(a =>
        (typeof a === 'string' ? a : a._id) === user._id
    ).length || 0) : 0;

    const isOrganizer = user && event.organizer && (
        (typeof event.organizer === 'string' ? event.organizer : event.organizer._id) === user._id
    );

    const maxAvailableForUser = Math.max(0, 10 - userTicketCount);

    // Calculate Prices
    const isMovie = event.category === 'Movies';
    const basePrice = event.price || 499;
    const computedQuantity = isMovie ? selectedSeats.length : quantity;
    const finalQuantity = Math.min(computedQuantity, maxAvailableForUser);
    const originalTotal = basePrice * finalQuantity;
    const finalTotal = Math.max(0, originalTotal - (originalTotal * (discountPercentage || 0)) / 100);

    const handleRegisterClick = () => {
        if (!user) {
            navigate('/login', { state: { from: `/events/${id}` } });
            return;
        }
        setShowPaymentModal(true);
    };

    const handleApplyPromo = async () => {
        if (!promoCode.trim()) {
            setPromoError('Please enter a promo code');
            return;
        }

        setIsValidatingPromo(true);
        setPromoError('');

        try {
            const data = await api.validateOffer(promoCode, event._id);
            setDiscountPercentage(data.discountPercentage);
            setAppliedPromo(data.code);
        } catch (err) {
            setDiscountPercentage(0);
            setAppliedPromo(null);
            setPromoError(err.message || 'Invalid promo code');
        } finally {
            setIsValidatingPromo(false);
        }
    };

    const handleRemovePromo = () => {
        setPromoCode('');
        setDiscountPercentage(0);
        setAppliedPromo(null);
        setPromoError('');
    };

    const handlePaymentSuccess = async (paymentData = {}) => {
        setIsRegistering(true);
        const result = await registerForEvent(event._id, finalQuantity, selectedSeats);
        setIsRegistering(false);
        setShowPaymentModal(false);
        if (result.success) {
            // Navigate to the e-ticket page with user details
            const params = new URLSearchParams({
                name: user.name || 'Attendee',
                email: user.email || '',
                u: user._id || '',
                members: finalQuantity,
                amount: paymentData.amount !== undefined ? paymentData.amount : finalTotal,
                orderId: paymentData.orderId || 'PENDING',
                method: paymentData.method || 'Online'
            });
            navigate(`/ticket/${event._id}?${params.toString()}`);
        } else {
            alert(result.message || 'Failed to register.');
        }
    };

    const handleQuantityChange = (delta) => {
        setQuantity(prev => {
            const newQ = prev + delta;
            if (newQ < 1) return 1;
            if (newQ > maxAvailableForUser) return maxAvailableForUser > 0 ? maxAvailableForUser : 1; // Max 10 tickets max in total
            return newQ;
        });
    };

    const handleShare = () => {
        if (navigator.share) {
            navigator.share({
                title: event.title,
                url: window.location.href
            }).catch(err => console.error('Share failed:', err));
        } else {
            navigator.clipboard.writeText(window.location.href).then(() => {
                setIsCopied(true);
                setTimeout(() => setIsCopied(false), 2000);
            });
        }
    };

    return (
        <div className="event-details-page">
            {/* Hero Banner */}
            <div className="event-hero" style={{ backgroundImage: `linear-gradient(rgba(245,245,240,0.85), rgba(245,245,240,0.92)), url(${event.image || ''})` }}>
                <div className="container event-hero-content">
                    <button onClick={() => navigate(-1)} className="back-link">
                        <ArrowLeft size={18} /> Back to Events
                    </button>
                    <div className="badge" style={{ marginBottom: '1rem' }}>
                        <span style={{ color: 'var(--accent-green)', fontSize: '0.6rem' }}>●</span>
                        {event.category}
                    </div>
                    <h1 className="event-title-large">{event.title}</h1>
                    <div className="event-meta-hero">
                        <span className="meta-tag"><Calendar size={16} /> {new Date(event.date).toLocaleDateString()}</span>
                        <span className="meta-tag"><Clock size={16} /> {event.time}</span>
                        <span className="meta-tag"><MapPin size={16} /> {event.location}</span>
                    </div>
                </div>
            </div>

            <div className="container section event-content-grid">
                <div className="event-main">
                    <section className="event-section">
                        <h2 className="section-label">About This Event</h2>
                        <p className="event-description">{event.description}</p>
                    </section>

                    <section className="event-section">
                        <h2 className="section-label">Organizer</h2>
                        <p className="event-description">
                            {event.organizer?.name || 'Unknown'} ({event.organizer?.email || ''})
                        </p>
                    </section>

                    <section className="event-section">
                        <h2 className="section-label">Location</h2>
                        <div className="map-placeholder" style={{ padding: 0, overflow: 'hidden', border: 'var(--border-thick)', position: 'relative' }}>
                            <iframe
                                title="Event Location Map"
                                width="100%"
                                height="100%"
                                style={{ border: 0, position: 'absolute', top: 0, left: 0 }}
                                loading="lazy"
                                allowFullScreen
                                src={`https://maps.google.com/maps?q=${encodeURIComponent(event.location)}&t=&z=13&ie=UTF8&iwloc=&output=embed`}
                            ></iframe>
                        </div>
                    </section>
                </div>

                <aside className="event-sidebar">
                    <div className="registration-card">
                        <h3>Registration</h3>
                        <div className="price-tag">₹{event.price?.toLocaleString('en-IN') || '499'}</div>

                        {isOrganizer ? (
                            <div className="max-limit-message" style={{ textAlign: 'center', padding: '1rem', background: 'var(--bg-secondary)', border: 'var(--border-thick)', marginBottom: '1.5rem', fontWeight: 'bold', fontSize: '0.9rem' }}>
                                You are the organizer of this event.
                                <div style={{ fontSize: '0.75rem', marginTop: '0.5rem', color: 'var(--text-secondary)' }}>Organizers cannot book tickets for their own events.</div>
                            </div>
                        ) : showSuccess ? (
                            <div className="success-message">
                                <div className="check-icon">✓</div>
                                <h4>YOU'RE IN!</h4>
                                <p>Confirmation sent to {user.email}</p>
                                <button onClick={() => navigate('/')} className="btn btn-secondary w-full mt-2">Back to Events</button>
                            </div>
                        ) : (
                            <>
                                <ul className="event-features">
                                    <li>→ Access to all sessions</li>
                                    <li>→ Digital Certificate</li>
                                    <li>→ Networking opportunities</li>
                                </ul>

                                {maxAvailableForUser > 0 ? (
                                    <>
                                        {isMovie ? (
                                            <div style={{ marginBottom: '1.5rem' }}>
                                                <h4 style={{ fontSize: '0.8rem', fontFamily: 'var(--font-mono)', textTransform: 'uppercase', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>Select Seats</h4>
                                                <div className="seating-grid" style={{ display: 'grid', gridTemplateColumns: 'auto repeat(10, 1fr)', gap: '4px', background: 'var(--bg-secondary)', padding: '10px', borderRadius: '4px', alignItems: 'center' }}>
                                                    {['A', 'B', 'C', 'D', 'E'].flatMap(row => [
                                                        <div key={`label-${row}`} style={{ fontWeight: 'bold', fontFamily: 'var(--font-mono)', paddingRight: '12px', textAlign: 'center', color: 'var(--text-secondary)' }}>{row}</div>,
                                                        ...Array.from({ length: 10 }).map((_, i) => {
                                                            const seatId = `${row}${i + 1}`;
                                                            const isBooked = event.bookedSeats?.includes(seatId);
                                                            const isSelected = selectedSeats.includes(seatId);
                                                            return (
                                                                <button
                                                                    key={seatId}
                                                                    disabled={isBooked}
                                                                    onClick={() => {
                                                                        if (isBooked) return;
                                                                        setSelectedSeats(prev => {
                                                                            if (prev.includes(seatId)) return prev.filter(s => s !== seatId);
                                                                            if (prev.length >= maxAvailableForUser) return prev;
                                                                            return [...prev, seatId];
                                                                        });
                                                                    }}
                                                                    style={{
                                                                        aspectRatio: '1',
                                                                        padding: 0,
                                                                        fontSize: '0.6rem',
                                                                        fontWeight: 'bold',
                                                                        border: '1px solid var(--border-color)',
                                                                        borderRadius: '4px',
                                                                        background: isBooked ? '#e5e7eb' : (isSelected ? 'var(--text-primary)' : '#fff'),
                                                                        color: isBooked ? '#9ca3af' : (isSelected ? 'var(--bg-primary)' : 'var(--text-primary)'),
                                                                        cursor: isBooked ? 'not-allowed' : 'pointer'
                                                                    }}
                                                                    title={isBooked ? `Seat ${seatId} Booked` : `Seat ${seatId}`}
                                                                >
                                                                    {i + 1}
                                                                </button>
                                                            );
                                                        })
                                                    ])}
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="ticket-quantity-selector" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem', border: 'var(--border-thick)', padding: '0.5rem' }}>
                                                <button
                                                    onClick={() => handleQuantityChange(-1)}
                                                    style={{ width: '40px', height: '40px', fontSize: '1.5rem', fontWeight: 'bold', background: 'var(--bg-primary)', border: 'var(--border-thick)', cursor: 'pointer' }}
                                                >
                                                    -
                                                </button>
                                                <span style={{ fontSize: '1.5rem', fontWeight: 900, fontFamily: 'var(--font-mono)' }}>{Math.min(quantity, maxAvailableForUser)}</span>
                                                <button
                                                    onClick={() => handleQuantityChange(1)}
                                                    style={{ width: '40px', height: '40px', fontSize: '1.5rem', fontWeight: 'bold', background: 'var(--bg-primary)', border: 'var(--border-thick)', cursor: 'pointer' }}
                                                >
                                                    +
                                                </button>
                                            </div>
                                        )}
                                        <div style={{ textAlign: 'center', marginBottom: '1rem', fontFamily: 'var(--font-mono)', fontWeight: 'bold' }}>
                                            Total: ₹{originalTotal.toLocaleString('en-IN')}
                                            {discountPercentage > 0 && (
                                                <div style={{ color: 'var(--accent-green)', marginTop: '0.2rem' }}>
                                                    Discount Applied: -₹{((originalTotal * discountPercentage) / 100).toLocaleString('en-IN')}
                                                    <br />
                                                    <span style={{ color: 'var(--text-primary)' }}>Final: ₹{finalTotal.toLocaleString('en-IN')}</span>
                                                </div>
                                            )}
                                        </div>

                                        {/* Promo Code Section */}
                                        <div style={{ marginBottom: '1.5rem', background: 'var(--bg-secondary)', padding: '1rem', border: 'var(--border-thin)', borderRadius: '4px' }}>
                                            <h4 style={{ fontSize: '0.8rem', fontFamily: 'var(--font-mono)', textTransform: 'uppercase', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>Promo Code</h4>
                                            {appliedPromo ? (
                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--bg-primary)', padding: '0.5rem', border: '1px solid var(--accent-green)', borderRadius: '4px' }}>
                                                    <div>
                                                        <span style={{ fontWeight: 'bold', color: 'var(--accent-green)', marginRight: '0.5rem' }}>{appliedPromo}</span>
                                                        <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>({discountPercentage}% OFF)</span>
                                                    </div>
                                                    <button onClick={handleRemovePromo} style={{ background: 'none', border: 'none', color: '#dc2626', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 'bold' }}>Remove</button>
                                                </div>
                                            ) : (
                                                <div>
                                                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                                                        <input
                                                            type="text"
                                                            placeholder="Enter code"
                                                            value={promoCode}
                                                            onChange={e => setPromoCode(e.target.value.toUpperCase())}
                                                            style={{ flex: 1, padding: '0.5rem', background: 'var(--bg-primary)', border: 'var(--border-thin)', color: 'var(--text-primary)', outline: 'none' }}
                                                        />
                                                        <button
                                                            onClick={handleApplyPromo}
                                                            disabled={isValidatingPromo || !promoCode.trim()}
                                                            style={{ padding: '0.5rem 1rem', background: 'var(--text-primary)', color: 'var(--bg-primary)', border: 'none', fontWeight: 'bold', cursor: 'pointer' }}
                                                        >
                                                            {isValidatingPromo ? '...' : 'Apply'}
                                                        </button>
                                                    </div>
                                                    {promoError && <div style={{ color: '#dc2626', fontSize: '0.8rem', marginTop: '0.5rem' }}>{promoError}</div>}
                                                    {availableOffers.length > 0 ? (
                                                        <div style={{ marginTop: '1rem', fontSize: '0.8rem' }}>
                                                            <strong style={{ color: 'var(--text-secondary)' }}>Available Offers:</strong>
                                                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.5rem' }}>
                                                                {availableOffers.map(offer => (
                                                                    <div key={offer._id} style={{ display: 'flex', alignItems: 'center', background: 'rgba(59, 130, 246, 0.1)', border: '1px dashed var(--accent-blue, #3b82f6)', padding: '0.3rem 0.5rem', borderRadius: '4px', cursor: 'pointer' }} onClick={() => setPromoCode(offer.code)}>
                                                                        <span style={{ fontWeight: 'bold', marginRight: '0.4rem', color: 'var(--text-primary)' }}>{offer.code}</span>
                                                                        <span style={{ color: 'var(--text-secondary)', fontSize: '0.75rem' }}>({offer.discountPercentage}% OFF)</span>
                                                                        <span style={{ marginLeft: '0.5rem', fontSize: '0.7rem', color: '#3b82f6', textDecoration: 'underline' }}>Tap to apply</span>
                                                                    </div>
                                                                ))}
                                                            </div>
                                                        </div>
                                                    ) : (
                                                        <div style={{ marginTop: '1rem', fontSize: '0.8rem', color: 'var(--text-secondary)', fontStyle: 'italic' }}>
                                                            No active offers available for this event.
                                                        </div>
                                                    )}
                                                </div>
                                            )}
                                        </div>

                                        <button
                                            onClick={handleRegisterClick}
                                            className="btn btn-primary w-full"
                                            disabled={isRegistering || (isMovie && selectedSeats.length === 0)}
                                        >
                                            {isRegistering ? 'Processing...' : user ? (isRegistered ? 'Buy More Tickets →' : 'Register Now →') : 'Login to Register'}
                                        </button>
                                        {user && (
                                            <div style={{ textAlign: 'center', marginTop: '0.75rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                                                {maxAvailableForUser} ticket{maxAvailableForUser !== 1 ? 's' : ''} left to book (Max 10 per user)
                                            </div>
                                        )}
                                    </>
                                ) : (
                                    <div className="max-limit-message" style={{ textAlign: 'center', padding: '1rem', background: 'var(--bg-secondary)', border: 'var(--border-thick)', marginBottom: '1.5rem', fontWeight: 'bold', fontSize: '0.9rem' }}>
                                        You have reached the maximum limit of 10 tickets for this event.
                                    </div>
                                )}
                            </>
                        )}
                        <button onClick={handleShare} className="btn btn-secondary w-full mt-2">
                            <Share2 size={14} /> {isCopied ? 'Link Copied!' : 'Share Event'}
                        </button>
                    </div>
                </aside>
            </div>

            <PaymentModal
                isOpen={showPaymentModal}
                onClose={() => setShowPaymentModal(false)}
                originalAmount={originalTotal}
                discountPercentage={discountPercentage}
                onSuccess={handlePaymentSuccess}
            />
        </div>
    );
};

export default EventDetails;
