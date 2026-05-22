import React from 'react';
import { Target, Heart, Zap, Shield, Users, Globe } from 'lucide-react';
import './About.css';

const About = () => {
    return (
        <div className="about-page">
            {/* Hero Section */}
            <section className="hero" style={{ borderBottom: 'var(--border-thick)', position: 'relative', overflow: 'hidden' }}>
                <div className="shape-blue float-anim" style={{ left: '10%', top: '30%', width: '80px', height: '80px', rotate: '15deg' }} />
                <div className="shape-pink float-anim" style={{ right: '15%', top: '50%', width: '60px', height: '60px', animationDelay: '1s' }} />
                <div className="shape-dot float-anim" style={{ right: '40%', top: '20%' }} />

                <div className="container hero-content text-center">
                    <h1 className="hero-title" style={{ fontSize: 'clamp(4rem, 10vw, 8rem)', marginBottom: '1rem' }}>
                        ABOUT <br />
                        <span className="text-outline">EVENTX</span>
                    </h1>

                    <div className="hero-tagline" style={{ backgroundColor: 'var(--accent-pink)', transform: 'rotate(-2deg)' }}>
                        <p style={{ fontSize: '1.2rem', fontWeight: '800' }}>
                            We are redefining how the world experiences live events.
                        </p>
                    </div>
                </div>
            </section>

            {/* Content Section */}
            <section className="section container">
                <div className="section-header">
                    <h2 className="section-title">OUR STORY</h2>
                </div>

                <div style={{ fontFamily: 'var(--font-mono)', fontSize: '1.2rem', lineHeight: '1.8', maxWidth: '800px', margin: '0 0 4rem' }}>
                    <p style={{ marginBottom: '2rem' }}>
                        Founded in 2026, EventX was created with a rebellious spirit and a simple objective: to rip the friction out of the event management process.
                    </p>
                    <p>
                        We noticed that organizing a major event felt like trying to defuse a bomb with wet hands. So we built the ultimate platform that provides everything organizers and attendees need, with a design that doesn't put you to sleep.
                    </p>
                </div>

                <div className="features-wrapper">

                    <div className="features-grid">
                        <div className='feature'>
                            <div className="feature-card">
                                <div className="feature-icon-box blue">
                                    <Globe />
                                </div>
                                <h3>GLOBAL REACH</h3>
                                <p>Connect with explosive events across 50+ countries and aggressively growing.</p>
                            </div>
                        </div>
                        <div className='feature'>
                            <div className="feature-card1">
                                <div className="feature-icon-box green">
                                    <Shield />
                                </div>
                                <h3>IRONCLAD SECURE</h3>
                                <p>100% secure payments and verified organizers. We don't play games with your data.</p>
                            </div>
                        </div>
                        <div className='feature'>
                            <div className="feature-card">
                                <div className="feature-icon-box yellow">
                                    <Zap />
                                </div>
                                <h3>LIGHTNING FAST</h3>
                                <p>Instant booking confirmation with zero-latency digital QR tickets.</p>
                            </div>
                        </div>
                        <div className='feature'>
                            <div className="feature-card">
                                <div className="feature-icon-box pink">
                                    <Heart />
                                </div>
                                <h3>COMMUNITY FIRST</h3>
                                <p>Built by event fanatics, for event fanatics. Welcome to the club.</p>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="about-stats">
                    <div className="stat-box">
                        <div className="stat-num">2.5M</div>
                        <div className="stat-label">Tickets Sold</div>
                    </div>
                    <div className="stat-box">
                        <div className="stat-num">12k</div>
                        <div className="stat-label">Events Hosted</div>
                    </div>
                    <div className="stat-box">
                        <div className="stat-num">98%</div>
                        <div className="stat-label">Organizer Retention</div>
                    </div>
                    <div className="stat-box">
                        <div className="stat-num">50+</div>
                        <div className="stat-label">Countries Active</div>
                    </div>
                </div>

                <div className="about-mission">
                    <div className="shape-dot" style={{ position: 'absolute', top: '10px', left: '10px' }}></div>
                    <div className="shape-dot" style={{ position: 'absolute', top: '10px', right: '10px' }}></div>
                    <div className="shape-dot" style={{ position: 'absolute', bottom: '10px', left: '10px' }}></div>
                    <div className="shape-dot" style={{ position: 'absolute', bottom: '10px', right: '10px' }}></div>
                    <h2 className="about-mission-title">Are you ready to blow them away?</h2>
                    <p className="about-mission-text">
                        If you are an organizer tired of corporate-looking, clunky event software, you're exactly where you belong. Let's make something loud.
                    </p>
                </div>

            </section>
        </div>

    );
};

export default About;
