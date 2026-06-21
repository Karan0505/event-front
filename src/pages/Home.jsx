import { useMemo } from 'react';
import { useEvents } from '../context/EventContext';
import { useAuth } from '../context/AuthContext';
import { ArrowRight, Users, Sparkles, Shield, Zap } from 'lucide-react';
import { Link, Navigate } from 'react-router-dom';
import './Home.css';

const CategoryGroupCard = ({ group, index }) => {
    const topEvent = group.events[0];

    return (
        <div className="event-card" style={{ animationDelay: `${index * 0.1}s` }}>
            {/* ── Full-bleed image ── */}
            <div className="poster-image-wrap">
                <img
                    src={topEvent.image || 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&q=80&w=500'}
                    alt={group.category}
                    className="poster-image"
                    loading="lazy"
                />
                <div className="poster-category">{group.category}</div>
                <div className="poster-num">#{String(index + 1).padStart(2, '0')}</div>
            </div>

            {/* ── Content ── */}
            <div className="poster-content">
                <div className="poster-stripe" />
                <div className="poster-body">
                    <h3 className="poster-title">{group.category} EVENTS</h3>

                    <div className="poster-meta" style={{ minHeight: '80px', display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                        {group.events.slice(0, 3).map((event) => (
                            <div key={event._id} className="poster-meta-row" style={{
                                color: '#111',
                                fontWeight: 700,
                                whiteSpace: 'nowrap',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                display: 'block',
                                fontFamily: 'var(--font-sans)',
                                fontSize: '0.85rem'
                            }}>
                                <span style={{ color: 'var(--accent-green)', marginRight: '8px', fontSize: '0.6rem', verticalAlign: 'middle' }}>●</span>
                                {event.title}
                            </div>
                        ))}
                        {group.events.length > 3 && (
                            <div className="poster-meta-row" style={{ color: '#888', marginTop: '2px', fontStyle: 'italic' }}>
                                + {group.events.length - 3} more {group.category.toLowerCase()} events...
                            </div>
                        )}
                    </div>

                    <hr className="poster-divider" />
                </div>

                {/* ── Footer ── */}
                <div className="poster-footer">
                    <div className="poster-seats">
                        <span className="poster-dot" />
                        <Users size={11} />
                        {group.events.length} Event{group.events.length !== 1 ? 's' : ''}
                    </div>
                    <Link to={`/events?category=${group.category}`} className="poster-cta">
                        View All
                        <span className="poster-cta-arrow">→</span>
                    </Link>
                </div>
            </div>
        </div>
    );
};

const Home = () => {
    const { events, loading } = useEvents();
    const { user } = useAuth();

    if (user?.role === 'organizer' || user?.role === 'admin') {
        return <Navigate to="/my-dashboard" replace />;
    }

    if (loading) {
        return (
            <div className="container section text-center">
                <p style={{ fontFamily: 'var(--font-mono)', textTransform: 'uppercase' }}>Loading events...</p>
            </div>
        );
    }

    // Group events by category using useMemo
    const groupedEvents = useMemo(() => {
        const categories = ['Technology', 'Music', 'Business', 'Sports', 'Art', 'Food', 'General'];
        const nowTime = new Date().getTime();
        
        const activeEvents = events.filter(e => {
            const isPast = new Date(e.date).setHours(23, 59, 59, 999) < nowTime;
            return !isPast;
        });

        return categories.map(category => ({
            category,
            events: activeEvents.filter(e => e.category === category)
        })).filter(group => group.events.length > 0);
    }, [events]);

    return (
        <div className="home-page">
            {/* Hero */}
            <section className="hero">
                <div className="shape-blue float-anim" style={{ left: '8%', top: '40%' }} />
                <div className="shape-pink float-anim" style={{ right: '6%', top: '55%', animationDelay: '1s' }} />
                <div className="shape-dot" style={{ left: '45%', top: '12%' }} />
                <div className="watermark">EVENTS</div>

                <div className="container hero-content">
                    <div className="badge" style={{ marginBottom: '1.5rem' }}>
                        <span style={{ color: 'var(--accent-green)', fontSize: '0.6rem' }}>●</span>
                        System Status: Online
                    </div>

                    <h1 className="hero-title">
                        EVENT<br />
                        <span className="text-outline">MANAGEMENT</span>
                    </h1>

                    <div className="hero-tagline">
                        <p>
                            Discover &amp; manage extraordinary events.<br />
                            Conferences • Concerts • Workshops • Meetups
                        </p>
                    </div>

                    <div className="hero-buttons">
                        <Link to="/events" className="btn btn-primary">View Events</Link>
                        <Link to="/signup" className="btn btn-secondary">↓ Get Started</Link>
                    </div>
                </div>
            </section>

            {/* Events Section */}
            <section className="container section">
                <div className="section-header">
                    <h2 className="section-title">
                        <br /><span className="text-outline">EVENTS</span>
                    </h2>
                    <Link to="/events" className="btn btn-secondary">
                        View All <ArrowRight size={14} />
                    </Link>
                </div>

                {groupedEvents.length === 0 ? (
                    <p style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>
                        No events yet. Be the first to create one!
                    </p>
                ) : (
                    <div className="events-grid">
                        {groupedEvents.slice(0, 6).map((group, index) => (
                            <CategoryGroupCard key={group.category} group={group} index={index} />
                        ))}
                    </div>
                )}
            </section>

            {/* Features Section */}
            <section className="brutalist-features-section">
                <div className="feature-marquee">
                    <span>PREMIUM EXPERIENCE • SECURE BOOKING • VIBRANT COMMUNITY • INSTANT ACCESS • </span>
                    <span>PREMIUM EXPERIENCE • SECURE BOOKING • VIBRANT COMMUNITY • INSTANT ACCESS • </span>
                </div>

                <div className="container" style={{ position: 'relative', zIndex: 1 }}>
                    <div className="section-header" style={{ justifyContent: 'center', marginBottom: '1rem', borderBottom: 'none', paddingBottom: 0 }}>
                        <h2 className="section-title" style={{ textAlign: 'center', fontSize: 'clamp(3rem, 6vw, 5rem)' }}>
                            WHY <span className="text-outline">EVENTX</span>?
                        </h2>
                    </div>

                    <div className="brutalist-features-grid">
                        <div className="brutalist-feature-card">
                            <div className="b-feature-icon" style={{ backgroundColor: 'var(--accent-pink)' }}>
                                <Sparkles size={36} color="var(--text-primary)" />
                            </div>
                            <h3 className="b-feature-title">Premium<br />Experience</h3>
                            <p className="b-feature-desc">Curated events with world-class production and immersive experiences that you will never forget.</p>
                        </div>

                        <div className="brutalist-feature-card">
                            <div className="b-feature-icon" style={{ backgroundColor: 'var(--accent-blue)' }}>
                                <Shield size={36} color="var(--text-primary)" />
                            </div>
                            <h3 className="b-feature-title">Secure<br />Booking</h3>
                            <p className="b-feature-desc">End-to-end encrypted transactions with instant ticket confirmation directly to your email.</p>
                        </div>

                        <div className="brutalist-feature-card">
                            <div className="b-feature-icon" style={{ backgroundColor: 'var(--accent-yellow)' }}>
                                <Users size={36} color="var(--text-primary)" />
                            </div>
                            <h3 className="b-feature-title">Vibrant<br />Community</h3>
                            <p className="b-feature-desc">Connect with fellow enthusiasts, share your passion, and build lasting memories together.</p>
                        </div>

                        <div className="brutalist-feature-card">
                            <div className="b-feature-icon" style={{ backgroundColor: 'var(--accent-green)' }}>
                                <Zap size={36} color="var(--text-primary)" />
                            </div>
                            <h3 className="b-feature-title">Instant<br />Access</h3>
                            <p className="b-feature-desc">QR-coded digital tickets delivered instantly to your device for seamless event entry.</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="cta-section container section">
                <div className="cta-card">
                    <div className="cta-badge">LET'S GO!</div>
                    <h2 className="cta-title">
                        READY TO CREATE YOUR <span className="cta-highlight">EVENT</span> ?
                    </h2>
                    <p className="cta-desc">
                        Join thousands of organizers who trust EventX to<br />deliver unforgettable experiences.
                    </p>
                    <Link to="/signup" className="cta-btn">
                        GET STARTED FREE
                        <ArrowRight size={18} style={{ marginLeft: '6px' }} />
                    </Link>
                </div>
            </section>
        </div>
    );
};

export default Home;
