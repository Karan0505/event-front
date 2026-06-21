import { useEvents } from '../context/EventContext';
import { Calendar, MapPin, Search, Clock, Users } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useState, useEffect, useMemo } from 'react';
import './Home.css';

const PosterCard = ({ event, index }) => (
    <div className="event-card" style={{ animationDelay: `${(index % 10) * 0.1}s` }}>

        {/* ── Full-bleed image ── */}
        <div className="poster-image-wrap">
            <img
                src={event.image || 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&q=80&w=500'}
                alt={event.title}
                className="poster-image"
                loading="lazy"
            />
            <div className="poster-category">{event.category}</div>
            <div className="poster-num">#{String(index + 1).padStart(2, '0')}</div>
            <div className="poster-price-overlay">₹{event.price?.toLocaleString('en-IN') || '499'}</div>
        </div>

        {/* ── Content ── */}
        <div className="poster-content">
            <div className="poster-stripe" />
            <div className="poster-body">
                <h3 className="poster-title">{event.title}</h3>

                <div className="poster-meta">
                    <div className="poster-meta-row">
                        <Calendar size={12} className="poster-meta-icon" />
                        {new Date(event.date).toLocaleDateString('en-IN', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' })}
                        &nbsp;·&nbsp;
                        <Clock size={12} className="poster-meta-icon" />
                        {event.time || '—'}
                    </div>
                    <div className="poster-meta-row">
                        <MapPin size={12} className="poster-meta-icon" />
                        {event.location}
                    </div>
                </div>

                <hr className="poster-divider" />
            </div>

            {/* ── Footer ── */}
            <div className="poster-footer">
                <div className="poster-seats">
                    <span className="poster-dot" />
                    <Users size={11} />
                    {(event.maxAttendees && event.attendees) ? `${event.maxAttendees - event.attendees.length} seats left` : 'Available'}
                </div>
                <Link to={`/events/${event._id}`} className="poster-cta">
                    Book Now
                    <span className="poster-cta-arrow">→</span>
                </Link>
            </div>
        </div>

    </div>
);

const Events = () => {
    const { events, loading } = useEvents();
    const [searchQuery, setSearchQuery] = useState('');
    const [categoryFilter, setCategoryFilter] = useState('All');
    const [cityFilter, setCityFilter] = useState('All');
    const location = useLocation();

    useEffect(() => {
        const params = new URLSearchParams(location.search);
        const cat = params.get('category');
        if (cat) setCategoryFilter(cat);
    }, [location.search]);

    if (loading) {
        return (
            <div className="container section text-center">
                <p style={{ fontFamily: 'var(--font-mono)', textTransform: 'uppercase' }}>Loading events...</p>
            </div>
        );
    }

    const categories = ['All', 'Technology', 'Music', 'Business', 'Sports', 'Art', 'Food', 'Movies', 'General'];
    
    // Memoize unique cities
    const cities = useMemo(() => {
        return ['All', ...new Set(events.map(e => e.location?.split(',').pop()?.trim()).filter(Boolean))];
    }, [events]);

    // Memoize filtered events to keep search input smooth
    const filteredEvents = useMemo(() => {
        const nowTime = new Date().getTime();
        const query = searchQuery.toLowerCase();
        
        return events.filter(e => {
            const isPast = new Date(e.date).setHours(23, 59, 59, 999) < nowTime;
            if (isPast) return false;

            const matchesSearch =
                e.title.toLowerCase().includes(query) ||
                (e.location && e.location.toLowerCase().includes(query));
            const matchesCategory = categoryFilter === 'All' || e.category === categoryFilter;
            const matchesCity = cityFilter === 'All' || (e.location && e.location.split(',').pop()?.trim() === cityFilter);
            
            return matchesSearch && matchesCategory && matchesCity;
        });
    }, [events, searchQuery, categoryFilter, cityFilter]);

    return (
        <div className="home-page" style={{ paddingTop: '80px', minHeight: '100vh' }}>
            {/* Header */}
            <div style={{ padding: '4rem 2rem 2rem', textAlign: 'center', borderBottom: 'var(--border-thick)', position: 'relative' }}>
                <div className="watermark" style={{ top: '60%' }}>ALL EVENTS</div>
                <h1 className="hero-title" style={{ fontSize: 'clamp(3rem, 8vw, 6rem)', marginBottom: '1rem' }}>
                    ALL <span className="text-outline">EVENTS</span>
                </h1>
                <p className="hero-tagline" style={{ display: 'inline-block', margin: '0 auto' }}>
                    Discover and book your next experience
                </p>

                {/* Search + Filter */}
                <div className="container" style={{ marginTop: '3rem', maxWidth: '800px', position: 'relative', zIndex: 1 }}>
                    <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', justifyContent: 'center' }}>
                        <div style={{ flex: '1', minWidth: '250px', position: 'relative' }}>
                            <Search size={16} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
                            <input
                                type="text" placeholder="Search events..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} style={{ paddingLeft: '2.5rem', width: '100%' }}
                            />
                        </div>
                        <select
                            value={cityFilter} onChange={e => setCityFilter(e.target.value)} style={{ width: 'auto', minWidth: '150px' }}
                        >
                            {cities.map(c => (<option key={c} value={c}>{c === 'All' ? ' All Cities' : c}</option>
                            ))}
                        </select>
                        <select
                            value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)} style={{ width: 'auto', minWidth: '150px' }}
                        >
                            {categories.map(c => (<option key={c} value={c}>{c === 'All' ? ' All Categories' : c}</option>
                            ))}
                        </select>
                    </div>
                </div>
            </div>

            {/* Grid */}
            <section className="container section">
                {filteredEvents.length === 0 ? (
                    <div className="text-center" style={{ padding: '4rem 0' }}>
                        <p style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-secondary)', textTransform: 'uppercase', fontSize: '1.2rem' }}>
                            No events found matching your search.
                        </p>
                        <button
                            onClick={() => { setSearchQuery(''); setCategoryFilter('All'); }}
                            className="btn btn-secondary mt-4"
                        >
                            Clear Filters
                        </button>
                    </div>
                ) : (
                    <div className="events-grid">
                        {filteredEvents.map((event, index) => (
                            <PosterCard key={event._id} event={event} index={index} />
                        ))}
                    </div>
                )}
            </section>
        </div>
    );
};

export default Events;
