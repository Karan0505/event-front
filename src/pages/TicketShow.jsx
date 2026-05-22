import { useEffect, useState } from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import { useEvents } from '../context/EventContext';
import QRCode from 'react-qr-code';
import { Download, Calendar, MapPin, CheckCircle, Clock } from 'lucide-react';
import './UserDashboard.css';

const TicketShow = () => {
    const { id } = useParams();
    const [searchParams] = useSearchParams();
    const { events } = useEvents();
    const [event, setEvent] = useState(null);

    const userName = searchParams.get('name') || 'Attendee';
    const userEmail = searchParams.get('email') || '';
    const userId = searchParams.get('u') || 'XXXX';
    const membersCount = searchParams.get('members') || '1';
    
    // Add new fields
    const paymentAmount = searchParams.get('amount') !== null ? searchParams.get('amount') : null;
    const orderId = searchParams.get('orderId') || 'N/A';
    const paymentMethod = searchParams.get('method') || 'Online Payment';

    useEffect(() => {
        if (events && events.length > 0) {
            const found = events.find((e) => e._id === id);
            setEvent(found);
        }
    }, [events, id]);

    if (!event) {
        return (
            <div className="container section text-center" style={{ minHeight: '60vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                <h2 className="ud-page-title" style={{ fontSize: '2rem' }}>Loading Ticket...</h2>
                <div style={{ marginTop: '2rem' }} className="ud-user-role">
                    <span style={{ color: 'var(--accent-yellow)', fontSize: '1rem', marginRight: '0.5rem' }}>●</span>
                    Searching for your event
                </div>
            </div>
        );
    }

    const ticketId = `TKT-${event._id.slice(-8).toUpperCase()}-${userId.slice(-4).toUpperCase()}`;

    return (
        <div style={{ background: 'var(--bg-primary)', padding: '3rem 1rem', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ width: '100%', maxWidth: '400px' }}>
                {/* Status Bar */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem', padding: '0.75rem 1rem', background: '#e0f7ea', border: 'var(--border-thick)', fontFamily: 'var(--font-mono)', fontSize: '0.85rem', fontWeight: 900, textTransform: 'uppercase' }}>
                    <CheckCircle size={16} color="#000" />
                    <span>Valid E-Ticket</span>
                </div>

                {/* Ticket Card */}
                <div className="ud-booking-success-card" style={{ textAlign: 'left', padding: '0', overflow: 'hidden', boxShadow: '12px 12px 0px #111', background: '#fff' }}>

                    {/* Header Image or Color */}
                    <div style={{ background: 'var(--accent-yellow)', padding: '1.5rem', borderBottom: 'var(--border-thick)', position: 'relative' }}>
                        <div className="badge" style={{ background: '#fff', marginBottom: '1rem', display: 'inline-block', fontSize: '0.7rem' }}>● EventMgr.exe</div>
                        <h2 style={{ fontSize: '1.8rem', fontWeight: 900, lineHeight: 1.1, textTransform: 'uppercase', marginBottom: '0.5rem' }}>
                            {event.title}
                        </h2>
                        <p style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', color: '#111' }}>
                            {event.category} Event
                        </p>
                    </div>

                    {/* Ticket Body */}
                    <div style={{ padding: '2rem 1.5rem', background: '#fff' }}>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '2rem' }}>
                            <div>
                                <label style={{ fontFamily: 'var(--font-mono)', fontSize: '0.7rem', color: '#666', textTransform: 'uppercase', display: 'block', marginBottom: '0.2rem' }}>Attendee</label>
                                <div style={{ fontWeight: 800, fontSize: '1rem' }}>{userName}</div>
                            </div>
                            <div>
                                <label style={{ fontFamily: 'var(--font-mono)', fontSize: '0.7rem', color: '#666', textTransform: 'uppercase', display: 'block', marginBottom: '0.2rem' }}>Date</label>
                                <div style={{ fontWeight: 800, fontSize: '1rem' }}>{new Date(event.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</div>
                            </div>
                            <div>
                                <label style={{ fontFamily: 'var(--font-mono)', fontSize: '0.7rem', color: '#666', textTransform: 'uppercase', display: 'block', marginBottom: '0.2rem' }}>Time</label>
                                <div style={{ fontWeight: 800, fontSize: '1rem' }}>{event.time}</div>
                            </div>
                            <div>
                                <label style={{ fontFamily: 'var(--font-mono)', fontSize: '0.7rem', color: '#666', textTransform: 'uppercase', display: 'block', marginBottom: '0.2rem' }}>Members</label>
                                <div style={{ fontWeight: 800, fontSize: '1rem' }}>{membersCount}</div>
                            </div>
                            <div>
                                <label style={{ fontFamily: 'var(--font-mono)', fontSize: '0.7rem', color: '#666', textTransform: 'uppercase', display: 'block', marginBottom: '0.2rem' }}>Amount Paid</label>
                                <div style={{ fontWeight: 800, fontSize: '1rem', color: 'var(--accent-green, #16a34a)' }}>
                                    {paymentAmount !== null 
                                       ? `₹${Number(paymentAmount).toLocaleString('en-IN')}` 
                                       : `₹${((event.price || 0) * membersCount).toLocaleString('en-IN') || 'Free'}`}
                                </div>
                            </div>
                        </div>

                        {/* Payment Details Section */}
                        <div style={{ marginBottom: '2rem', padding: '1rem', background: 'var(--bg-secondary)', border: 'var(--border-thin)', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                            <div>
                                <label style={{ fontFamily: 'var(--font-mono)', fontSize: '0.7rem', color: '#666', textTransform: 'uppercase', display: 'block', marginBottom: '0.2rem' }}>Method</label>
                                <div style={{ fontWeight: 700, fontSize: '0.85rem' }}>{paymentMethod}</div>
                            </div>
                            <div>
                                <label style={{ fontFamily: 'var(--font-mono)', fontSize: '0.7rem', color: '#666', textTransform: 'uppercase', display: 'block', marginBottom: '0.2rem' }}>Transaction ID</label>
                                <div style={{ fontWeight: 700, fontSize: '0.85rem', wordBreak: 'break-all' }}>{orderId}</div>
                            </div>
                        </div>

                        <div style={{ marginBottom: '2rem', padding: '1rem', background: '#f5f5f0', border: 'var(--border-thin)' }}>
                            <label style={{ fontFamily: 'var(--font-mono)', fontSize: '0.7rem', color: '#666', textTransform: 'uppercase', display: 'block', marginBottom: '0.5rem' }}>Venue</label>
                            <div style={{ fontWeight: 700, fontSize: '0.9rem', display: 'flex', alignItems: 'flex-start', gap: '0.5rem' }}>
                                <MapPin size={16} style={{ flexShrink: 0, marginTop: '2px' }} />
                                <span>{event.location}</span>
                            </div>
                        </div>

                        <div style={{ padding: '2rem 0', borderTop: '2px dashed #111', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                            <div style={{ background: '#fff', padding: '10px', display: 'inline-block', border: 'var(--border-thick)', boxShadow: '4px 4px 0px #111', marginBottom: '1rem' }}>
                                {/* Show the specific link in case we want this ticket scannable again, else just ticketId */}
                                <QRCode value={ticketId} size={150} />
                            </div>
                            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '1.2rem', fontWeight: 900, letterSpacing: '0.1em' }}>
                                {ticketId}
                            </div>
                            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.7rem', color: '#666', marginTop: '0.5rem', textAlign: 'center' }}>
                                SCAN FOR VERIFICATION
                            </div>
                        </div>
                    </div>
                </div>

                <div style={{ marginTop: '2rem', textAlign: 'center' }}>
                    <Link to="/my-dashboard" className="btn btn-secondary" style={{ padding: '0.75rem 1.5rem' }}>
                        ← Back to Dashboard
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default TicketShow;
