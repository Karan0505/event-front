import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, MapPin, ArrowRight, Ticket, Star } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../api';
import './MyEvents.css';

const MyEvents = () => {
    const { user } = useAuth();
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const isOrganizer = user?.role === 'organizer' || user?.role === 'admin';

    useEffect(() => {
        const fetchEvents = async () => {
            try {
                setLoading(true);
                setError('');
                let data;
                if (isOrganizer) {
                    // Organizers see the events they created
                    data = await api.getMyEvents();
                } else {
                    // Attendees see the events they registered for
                    data = await api.getMyTickets();
                }
                setEvents(Array.isArray(data) ? data : []);
            } catch (err) {
                setError(err.message || 'Failed to load events.');
            } finally {
                setLoading(false);
            }
        };

        if (user) fetchEvents();
    }, [user, isOrganizer]);

    if (!user) {
        return (
            <div className="myevents-page">
                <div className="container section text-center">
                    <p className="myevents-empty">Please <Link to="/login" className="btn btn-primary" style={{ fontSize: '1rem' }}>login</Link> to view your events.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="myevents-page">
            {/* Page Header */}
            <section className="myevents-hero">
                <div className="watermark">EVENTS</div>
                <div className="container myevents-hero-content">
                    <div className="badge" style={{ marginBottom: '1.2rem' }}>
                        <span style={{ color: 'var(--accent-green)', fontSize: '0.6rem' }}>●</span>
                        {isOrganizer ? 'Organizer View' : 'Attendee View'}
                    </div>
                    <h1 className="myevents-title">
                        MY<br />
                        <span className="text-outline">EVENTS</span>
                    </h1>
                    <p className="myevents-subtitle">
                        {isOrganizer
                            ? 'All events you have created & published.'
                            : 'All events you have registered for.'}
                    </p>
                </div>
            </section>

            {/* Events Section */}
            <section className="container section">
                <div className="section-header">
                    <h2 className="section-title">
                        {isOrganizer ? 'CREATED' : 'REGISTERED'}<br />
                        <span className="text-outline">EVENTS</span>
                    </h2>
                    <Link to="/" className="btn btn-secondary">
                        Browse All <ArrowRight size={14} />
                    </Link>
                </div>

                {loading && (
                    <div className="myevents-status">
                        <span className="myevents-dot blink"></span>
                        <p style={{ fontFamily: 'var(--font-mono)', textTransform: 'uppercase' }}>
                            Loading events...
                        </p>
                    </div>
                )}

                {error && (
                    <div className="myevents-status myevents-error">
                        <p style={{ fontFamily: 'var(--font-mono)', textTransform: 'uppercase' }}>
                            ✗ {error}
                        </p>
                    </div>
                )}

                {!loading && !error && events.length === 0 && (
                    <div className="myevents-empty-state">
                        <div className="empty-icon">
                            {isOrganizer ? <Star size={48} /> : <Ticket size={48} />}
                        </div>
                        <h3>No Events Yet</h3>
                        <p style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-secondary)', textTransform: 'uppercase', fontSize: '0.85rem' }}>
                            {isOrganizer
                                ? 'You haven\'t created any events yet. Head to your Dashboard to create one!'
                                : 'You haven\'t registered for any events yet. Browse and register!'}
                        </p>
                        <Link to={isOrganizer ? '/my-dashboard' : '/'} className="btn btn-primary" style={{ marginTop: '1.5rem' }}>
                            {isOrganizer ? 'Go to Dashboard →' : 'Browse Events →'}
                        </Link>
                    </div>
                )}

                {!loading && !error && events.length > 0 && (
                    <>
                        <div className="myevents-count">
                            <span className="myevents-dot"></span>
                            {events.length} event{events.length !== 1 ? 's' : ''} found
                        </div>
                        <div className="events-grid">
                            {events.map((event, index) => (
                                <div key={event._id} className="card event-card" style={{ animationDelay: `${index * 0.08}s` }}>
                                    <div className="card-image-wrapper">
                                        <img
                                            src={event.image || 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&q=80&w=1000'}
                                            alt={event.title}
                                            className="card-image"
                                        />
                                        <div className="category-badge">{event.category}</div>
                                        {isOrganizer && (
                                            <div className="myevents-organizer-badge">YOUR EVENT</div>
                                        )}
                                    </div>
                                    <div className="card-content">
                                        <div className="event-date">
                                            <Calendar size={13} />
                                            {new Date(event.date).toLocaleDateString('en-IN', {
                                                day: 'numeric', month: 'short', year: 'numeric'
                                            })} • {event.time}
                                        </div>
                                        <h3 className="event-title">{event.title}</h3>
                                        <div className="event-location">
                                            <MapPin size={13} /> {event.location}
                                        </div>
                                        <div className="event-price">
                                            ₹{event.price?.toLocaleString('en-IN') || '499'}
                                        </div>
                                        <Link to={`/events/${event._id}`} className="btn btn-dark w-full">
                                            View Details →
                                        </Link>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </>
                )}
            </section>
        </div>
    );
};

export default MyEvents;
