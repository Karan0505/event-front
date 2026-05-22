import { Link } from 'react-router-dom';
import { Github, Twitter, Instagram, Mail, ArrowUpRight, Zap } from 'lucide-react';
import './Footer.css';

const Footer = () => {
    const year = new Date().getFullYear();

    const navLinks = [
        { label: 'Home', to: '/' },
        { label: 'Events', to: '/events' },
        { label: 'Login', to: '/login' },
        { label: 'Sign Up', to: '/signup' },
        { label: 'Dashboard', to: '/my-dashboard' },
    ];

    const categories = [
        'Technology', 'Music', 'Business',
        'Sports', 'Art', 'Food', 'General',
    ];

    const socials = [
        { icon: <Github size={16} />, label: 'GitHub', href: '#' },
        { icon: <Twitter size={16} />, label: 'Twitter', href: '#' },
        { icon: <Instagram size={16} />, label: 'Instagram', href: '#' },
        { icon: <Mail size={16} />, label: 'Email', href: 'mailto:hello@eventmgr.exe' },
    ];

    return (
        <footer className="footer">

            {/* ── Marquee ticker ── */}
            <div className="footer-ticker">
                <div className="ticker-track">
                    {Array(6).fill(null).map((_, i) => (
                        <span key={i} className="ticker-item">
                            <Zap size={12} /> DISCOVER EVENTS &nbsp;★&nbsp; BOOK TICKETS &nbsp;★&nbsp;
                            LIVE EXPERIENCES &nbsp;★&nbsp; JOIN THE CROWD &nbsp;★&nbsp;
                        </span>
                    ))}
                </div>
            </div>

            {/* ── Main footer body ── */}
            <div className="footer-body container">

                {/* Column 1 — Brand */}
                <div className="footer-brand">
                    <Link to="/" className="footer-logo">
                        <span className="footer-logo-dot">●</span>
                        Event X
                    </Link>
                    <p className="footer-tagline">
                        The brutalist way to discover,<br />
                        create &amp; manage events.
                    </p>
                    <div className="footer-badge">
                        <span className="footer-badge-dot" />
                        System Online — v1.0.0
                    </div>

                    {/* Social icons */}
                    <div className="footer-socials">
                        {socials.map(s => (
                            <a key={s.label} href={s.href} className="footer-social-btn" aria-label={s.label}>
                                {s.icon}
                            </a>
                        ))}
                    </div>
                </div>

                {/* Column 2 — Navigation */}
                <div className="footer-col">
                    <h4 className="footer-heading"> Navigate</h4>
                    <ul className="footer-links">
                        {navLinks.map(l => (
                            <li key={l.to}>
                                <Link to={l.to} className="footer-link">
                                    {l.label}
                                    <ArrowUpRight size={12} className="footer-link-icon" />
                                </Link>
                            </li>
                        ))}
                    </ul>
                </div>

                {/* Column 3 — Categories */}
                <div className="footer-col">
                    <h4 className="footer-heading"> Categories</h4>
                    <ul className="footer-links">
                        {categories.map(c => (
                            <li key={c}>
                                <Link to={`/events?category=${c}`} className="footer-link">
                                    {c}
                                    <ArrowUpRight size={12} className="footer-link-icon" />
                                </Link>
                            </li>
                        ))}
                    </ul>
                </div>

                {/* Column 4 — Newsletter */}
                <div className="footer-col footer-newsletter-col">
                    <h4 className="footer-heading">Stay Updated</h4>
                    <p className="footer-newsletter-desc">
                        Get the latest events dropped straight to your inbox.
                    </p>
                    <form className="footer-form" onSubmit={e => e.preventDefault()}>
                        <input
                            type="email"
                            placeholder="your@email.com"
                            className="footer-input"
                        />
                        <button type="submit" className="footer-submit">
                            Subscribe →
                        </button>
                    </form>
                    <p className="footer-fine-print">No spam. Unsubscribe anytime.</p>
                </div>
            </div>

            {/* ── Bottom bar ── */}
            <div className="footer-bottom">
                <div className="container footer-bottom-inner">
                    <span className="footer-copy">
                        © {year} EventMgr.exe — All rights reserved.
                    </span>
                    <div className="footer-bottom-links">
                        <a href="#" className="footer-bottom-link">Privacy</a>
                        <a href="#" className="footer-bottom-link">Terms</a>
                        <a href="#" className="footer-bottom-link">Cookies</a>
                    </div>
                    
                </div>
            </div>

        </footer>
    );
};

export default Footer;
