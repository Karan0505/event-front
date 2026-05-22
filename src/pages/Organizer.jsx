import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { useEvents } from '../context/EventContext';
import { Link, useNavigate } from 'react-router-dom';
import {
    LayoutDashboard, Plus, CalendarDays, Ticket, DollarSign, User,
    Search, Trash2, Edit3, TrendingUp, Download, BarChart3, PieChart as PieIcon,
    ArrowUpRight, Activity, Eye, ChevronRight, X, Save, MapPin, Clock,
    Tag, CheckCircle, Users, Crown, Target, Zap, Image, Hash,
    FileText, RefreshCw, Award, Percent
} from 'lucide-react';
import {
    BarChart, Bar, LineChart, Line, AreaChart, Area, PieChart, Pie, Cell,
    XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import api from '../api';
import './Organizer.css';

// ─── Custom Recharts Tooltip ───
const OrgTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
        <div className="org-tooltip">
            {label && <div className="org-tooltip-label">{label}</div>}
            {payload.map((p, i) => {
                const isRevenue = p.dataKey === 'revenue' || (p.name && p.name.toLowerCase().includes('revenue'));
                return (
                    <div key={i} className="org-tooltip-row">
                        <span className="org-tooltip-dot" style={{ background: p.color }} />
                        <span>{p.name}:</span>
                        <strong>
                            {isRevenue ? `₹${Number(p.value).toLocaleString('en-IN')}` : p.value}
                        </strong>
                    </div>
                );
            })}
        </div>
    );
};

const PIE_COLORS = ['#f5e642', '#2563eb', '#22c55e', '#f472b6', '#fb923c', '#111111', '#38bdf8'];
const CATEGORIES = ['Technology', 'Music', 'Business', 'Sports', 'Art', 'Food', 'Movies', 'General'];

const emptyForm = {
    title: '', description: '', date: '', time: '', location: '',
    category: 'General', price: 499, image: '', maxAttendees: 100,
};

const Organizer = () => {
    const { user } = useAuth();
    const { events, addEvent, updateEvent, deleteEvent, fetchEvents } = useEvents();
    const navigate = useNavigate();

    const [activeTab, setActiveTab] = useState('overview');
    const [stats, setStats] = useState(null);
    const [bookings, setBookings] = useState([]);
    const [offers, setOffers] = useState([]);
    const [loading, setLoading] = useState(true);

    // Offers tab
    const [showCreateOfferForm, setShowCreateOfferForm] = useState(false);
    const [offerForm, setOfferForm] = useState({ code: '', discountPercentage: '', eventId: '' });
    const [offerError, setOfferError] = useState('');
    const [offerLoading, setOfferLoading] = useState(false);

    // Events tab
    const [eventSearch, setEventSearch] = useState('');
    const [editingEvent, setEditingEvent] = useState(null);

    // Create event
    const [showCreateForm, setShowCreateForm] = useState(false);
    const [formData, setFormData] = useState({ ...emptyForm });
    const [formError, setFormError] = useState('');
    const [formLoading, setFormLoading] = useState(false);
    const [imagePreview, setImagePreview] = useState('');

    // Bookings tab
    const [bookingSearch, setBookingSearch] = useState('');

    // Profile
    const [profileForm, setProfileForm] = useState({ name: '', email: '' });
    const [profileMsg, setProfileMsg] = useState('');

    // ── Access guard ──
    if (!user || user.role !== 'organizer') {
        return (
            <div className="container section" style={{ textAlign: 'center', paddingTop: '4rem' }}>
                <h2>⛔ ACCESS DENIED</h2>
                <p className="text-secondary" style={{ marginTop: '1rem' }}>
                    You need an Organizer account to access this page.
                </p>
                <Link to="/" className="btn btn-primary" style={{ marginTop: '1.5rem' }}>← Home</Link>
            </div>
        );
    }

    // ── My events filter ──
    const myEvents = events.filter(e => {
        const oid = typeof e.organizer === 'string' ? e.organizer : e.organizer?._id;
        return oid === user._id;
    });

    // ── Load data ──
    const loadStats = useCallback(async () => {
        try {
            const data = await api.getOrganizerStats();
            setStats(data);
        } catch (err) { console.error(err); }
    }, []);

    const loadBookings = useCallback(async () => {
        try {
            const data = await api.getOrganizerBookings();
            setBookings(data);
        } catch (err) { console.error(err); }
    }, []);

    const loadOffers = useCallback(async () => {
        try {
            const data = await api.getOffers();
            setOffers(data);
        } catch (err) { console.error(err); }
    }, []);

    useEffect(() => {
        const init = async () => {
            setLoading(true);
            if (user) {
                setProfileForm({ name: user.name || '', email: user.email || '' });
            }
            await Promise.all([loadStats(), loadBookings(), loadOffers()]);
            setLoading(false);
        };
        init();
    }, [loadStats, loadBookings, loadOffers, user]);

    // ── Handlers ──
    const handleCreateOffer = async () => {
        setOfferError('');
        if (!offerForm.code.trim()) {
            setOfferError('Please enter a Promo Code.');
            return;
        }
        if (!offerForm.discountPercentage || offerForm.discountPercentage < 1 || offerForm.discountPercentage > 100) {
            setOfferError('Discount must be between 1 and 100.');
            return;
        }
        if (!offerForm.eventId) {
            setOfferError('Please select an event from the dropdown.');
            return;
        }
        setOfferLoading(true);
        try {
            await api.createOffer({
                code: offerForm.code,
                discountPercentage: Number(offerForm.discountPercentage),
                eventId: offerForm.eventId,
            });
            setOfferForm({ code: '', discountPercentage: '', eventId: myEvents[0]?._id || '' });
            setShowCreateOfferForm(false);
            await loadOffers();
        } catch (err) {
            setOfferError(err.message);
        }
        setOfferLoading(false);
    };

    const handleDeleteOffer = async (id) => {
        if (!window.confirm('Delete this promo code permanently?')) return;
        try {
            await api.deleteOffer(id);
            await loadOffers();
        } catch (err) {
            alert(err.message);
        }
    };

    const handleCreateEvent = async () => {
        setFormError('');
        if (!formData.title || !formData.date || !formData.location || !formData.time) {
            setFormError('Please fill in Title, Date, Time, and Location.');
            return;
        }
        setFormLoading(true);
        const result = await addEvent(formData);
        if (result.success) {
            setShowCreateForm(false);
            setFormData({ ...emptyForm });
            setImagePreview('');
            await loadStats();
        } else {
            setFormError(result.message);
        }
        setFormLoading(false);
    };

    const openEditForm = (event) => {
        setShowCreateForm(false);
        setEditingEvent(event._id);
        
        let validDate = '';
        if (event.date) {
            const parsedDate = new Date(event.date);
            if (!isNaN(parsedDate.getTime())) {
                validDate = parsedDate.toISOString().split('T')[0];
            }
        }

        setFormData({
            title: event.title || '',
            description: event.description || '',
            date: validDate,
            time: event.time || '',
            location: event.location || '',
            category: event.category || 'General',
            price: event.price || 0,
            image: event.image || '',
            maxAttendees: event.maxAttendees || 100,
        });
        setImagePreview(event.image || '');
        setFormError('');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleUpdateEvent = async () => {
        setFormError('');
        if (!formData.title || !formData.date || !formData.location) {
            setFormError('Please fill in Title, Date, and Location.');
            return;
        }
        setFormLoading(true);
        const result = await updateEvent(editingEvent, formData);
        if (result.success) {
            setEditingEvent(null);
            setFormData({ ...emptyForm });
            setImagePreview('');
            await loadStats();
        } else {
            setFormError(result.message);
        }
        setFormLoading(false);
    };

    const handleDeleteEvent = async (id) => {
        if (!window.confirm('Delete this event permanently?')) return;
        await deleteEvent(id);
        await loadStats();
    };

    const cancelForm = () => {
        setShowCreateForm(false);
        setEditingEvent(null);
        setFormData({ ...emptyForm });
        setFormError('');
        setImagePreview('');
        if (activeTab === 'create') {
            setActiveTab('events');
        }
    };

    const handleImageUrlChange = (url) => {
        setFormData(f => ({ ...f, image: url }));
        setImagePreview(url);
    };

    const handleSaveProfile = async () => {
        setProfileMsg('');
        try {
            await api.updateProfile(profileForm);
            setProfileMsg('Profile updated successfully!');
        } catch (err) {
            setProfileMsg('Error: ' + err.message);
        }
    };

    const handleUpdateBookingStatus = async (eventId, attendeeId, newStatus) => {
        if (!window.confirm(`Are you sure you want to change this booking to ${newStatus.toUpperCase()}?`)) return;
        try {
            await api.updateBookingStatus(eventId, attendeeId, newStatus);
            // Refresh data to show changes
            await loadBookings();
            await loadStats();
        } catch (err) {
            console.error(err);
            alert('Failed to update booking status: ' + err.message);
        }
    };

    const handleExportCSV = (data, filename) => {
        if (!data.length) return;
        const headers = Object.keys(data[0]);
        const csvRows = [
            headers.join(','),
            ...data.map(row => headers.map(h => JSON.stringify(row[h] ?? '')).join(','))
        ];
        const blob = new Blob([csvRows.join('\n')], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${filename}.csv`;
        a.click();
        URL.revokeObjectURL(url);
    };

    const handleDownloadAttendees = (event) => {
        const attendees = (event.attendees || []).map(a => ({
            Name: typeof a === 'string' ? a : a.name,
            Email: typeof a === 'string' ? '' : a.email,
        }));
        if (!attendees.length) {
            alert('No attendees to download.');
            return;
        }
        handleExportCSV(attendees, `attendees-${event.title.replace(/\s+/g, '-')}`);
    };

    // ── Filtered ──
    const filteredEvents = myEvents.filter(e =>
        e.title.toLowerCase().includes(eventSearch.toLowerCase()) ||
        e.category?.toLowerCase().includes(eventSearch.toLowerCase())
    );

    const filteredBookings = bookings.filter(b =>
        b.event?.title?.toLowerCase().includes(bookingSearch.toLowerCase()) ||
        b.attendee?.name?.toLowerCase().includes(bookingSearch.toLowerCase())
    );

    // ── Computed stats ──
    const totalAttendees = myEvents.reduce((s, e) => s + (e.attendees?.length || 0), 0);
    const totalRevenue = myEvents.reduce((s, e) => s + (e.price || 0) * (e.attendees?.length || 0), 0);

    const navItems = [
        { id: 'overview', label: 'Overview', icon: LayoutDashboard },
        { id: 'create', label: 'Create Event', icon: Plus },
        { id: 'events', label: 'My Events', icon: CalendarDays },
        { id: 'bookings', label: 'Bookings', icon: Ticket },
        { id: 'revenue', label: 'Revenue', icon: DollarSign },
        { id: 'offers', label: 'Ticket Offers', icon: Tag },
        { id: 'profile', label: 'Profile', icon: User },
    ];

    // ── Event Form Component ──
    const renderEventForm = (isCreate) => (
        <div className="org-form-card">
            <div className="org-form-header">
                <h3>
                    {isCreate ? ' New Event' : ' Edit Event'}
                </h3>
                <button className="btn btn-secondary btn-sm" onClick={cancelForm}>
                    <X size={14} /> Cancel
                </button>
            </div>

            {formError && <div className="auth-error">Error: {formError}</div>}

            <div className="org-form-grid">
                <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                    <label>Title_ *</label>
                    <input type="text" placeholder="Event title..."
                        value={formData.title} onChange={e => setFormData(f => ({ ...f, title: e.target.value }))} />
                </div>

                <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                    <label>Description_</label>
                    <textarea rows="3" placeholder="Describe your event..."
                        value={formData.description} onChange={e => setFormData(f => ({ ...f, description: e.target.value }))} />
                </div>

                <div className="form-group">
                    <label>Date_ *</label>
                    <input type="date" value={formData.date}
                        onChange={e => setFormData(f => ({ ...f, date: e.target.value }))} />
                </div>

                <div className="form-group">
                    <label>Time_ *</label>
                    <input type="time" value={formData.time}
                        onChange={e => setFormData(f => ({ ...f, time: e.target.value }))} />
                </div>

                <div className="form-group">
                    <label>Location_ *</label>
                    <input type="text" placeholder="Event location..."
                        value={formData.location} onChange={e => setFormData(f => ({ ...f, location: e.target.value }))} />
                </div>

                <div className="form-group">
                    <label>Category_</label>
                    <select value={formData.category}
                        onChange={e => setFormData(f => ({ ...f, category: e.target.value }))}>
                        {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                </div>

                <div className="form-group">
                    <label><DollarSign size={12} /> Ticket Price_ (₹)</label>
                    <input type="number" min="0" value={formData.price}
                        onChange={e => setFormData(f => ({ ...f, price: Number(e.target.value) }))} />
                </div>

                <div className="form-group">
                    <label><Hash size={12} /> Seat Limit_</label>
                    <input type="number" min="1" value={formData.maxAttendees}
                        onChange={e => setFormData(f => ({ ...f, maxAttendees: Number(e.target.value) }))} />
                </div>

                <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                    <label><Image size={12} /> Image URL_</label>
                    <input type="url" placeholder="https://..."
                        value={formData.image} onChange={e => handleImageUrlChange(e.target.value)} />
                    {imagePreview && (
                        <div className="org-img-preview">
                            <img src={imagePreview} alt="Preview"
                                onError={() => setImagePreview('')} />
                        </div>
                    )}
                </div>
            </div>

            <div className="org-form-actions">
                <button className="btn btn-primary" onClick={isCreate ? handleCreateEvent : handleUpdateEvent}
                    disabled={formLoading}>
                    {formLoading ? '⟳ Saving...' : (
                        isCreate ? <><Plus size={14} /> Create Event</> : <><Save size={14} /> Update Event</>
                    )}
                </button>
                <button className="btn btn-secondary" onClick={cancelForm}>Cancel</button>
            </div>
        </div>
    );

    return (
        <div className="org-panel">
            {/* ═══ SIDEBAR ═══ */}
            <aside className="org-sidebar">
                <div className="org-sidebar-header">
                    <div className="org-logo">
                        <Crown size={16} className="org-logo-icon" />
                        Organizer Panel
                    </div>
                    <div className="org-sidebar-sub">{user.name}</div>
                </div>
                <nav className="org-nav">
                    {navItems.map(item => (
                        <button
                            key={item.id}
                            className={`org-nav-item ${activeTab === item.id ? 'active' : ''}`}
                            onClick={() => {
                                setActiveTab(item.id);
                                if (item.id === 'create') {
                                    setEditingEvent(null);
                                    setShowCreateForm(true);
                                    setFormData({ ...emptyForm });
                                    setFormError('');
                                    setImagePreview('');
                                }
                            }}
                        >
                            <item.icon size={16} />
                            {item.label}
                        </button>
                    ))}
                    <div className="org-nav-divider" />
                    <button className="org-nav-item" onClick={() => navigate('/')}>
                        <ChevronRight size={16} />
                        Back to Site
                    </button>
                </nav>
            </aside>

            {/* ═══ MAIN CONTENT ═══ */}
            <main className="org-main">
                {/* Decorative shapes */}
                <div className="org-deco-blue" style={{ right: '5%', top: '8%' }} />
                <div className="org-deco-pink" style={{ right: '12%', top: '55%' }} />
                <div className="org-deco-dot" style={{ left: '45%', top: '4%' }} />

                {/* ══════ DASHBOARD OVERVIEW ══════ */}
                {activeTab === 'overview' && (
                    <>
                        <div className="org-header">
                            <div className="org-watermark">EVENTS</div>
                            <h1 className="org-title">DASH<span className="text-outline">BOARD</span></h1>
                            <p className="org-subtitle">Overview of your events & performance</p>
                        </div>


                        <div className="org-stats-row">
                            <div className="org-stat-card">
                                <div className="org-stat-icon yellow"><CalendarDays size={20} /></div>
                                <div className="org-stat-value">{myEvents.length}</div>
                                <div className="org-stat-label">My Events</div>
                            </div>
                            <div className="org-stat-card">
                                <div className="org-stat-icon green"><Users size={20} /></div>
                                <div className="org-stat-value">{totalAttendees}</div>
                                <div className="org-stat-label">Total Attendees</div>
                            </div>
                            <div className="org-stat-card">
                                <div className="org-stat-icon blue"><Ticket size={20} /></div>
                                <div className="org-stat-value">{bookings.length}</div>
                                <div className="org-stat-label">Bookings</div>
                            </div>
                            <div className="org-stat-card">
                                <div className="org-stat-icon pink"><DollarSign size={20} /></div>
                                <div className="org-stat-value">₹{totalRevenue.toLocaleString('en-IN')}</div>
                                <div className="org-stat-label">Revenue</div>
                            </div>
                        </div>

                        {/* Best Performing Event */}
                        {stats?.bestEvent && (
                            <div className="org-best-event">
                                <div className="org-best-badge"><Award size={14} /> Best Performing</div>
                                <h3>{stats.bestEvent.title}</h3>
                                <div className="org-best-stats">
                                    <span><Users size={12} /> {stats.bestEvent.attendees} attendees</span>
                                    <span><DollarSign size={12} /> ₹{stats.bestEvent.revenue.toLocaleString('en-IN')} revenue</span>
                                </div>
                            </div>
                        )}

                        {/* Quick Performance Chart */}
                        {stats?.monthlyData && (
                            <div className="org-chart-card">
                                <div className="org-chart-label">
                                    <span><BarChart3 size={14} /> Revenue & Bookings Trend</span>
                                </div>
                                <ResponsiveContainer width="100%" height={280}>
                                    <AreaChart data={stats.monthlyData}>
                                        <defs>
                                            <linearGradient id="orgGradRev" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="0%" stopColor="#f5e642" stopOpacity={0.4} />
                                                <stop offset="100%" stopColor="#f5e642" stopOpacity={0.05} />
                                            </linearGradient>
                                            <linearGradient id="orgGradBook" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="0%" stopColor="#2563eb" stopOpacity={0.3} />
                                                <stop offset="100%" stopColor="#2563eb" stopOpacity={0.05} />
                                            </linearGradient>
                                        </defs>
                                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.08)" />
                                        <XAxis dataKey="month" tick={{ fill: '#555', fontSize: 11, fontFamily: 'Space Mono' }} />
                                        <YAxis yAxisId="rev" tick={{ fill: '#555', fontSize: 11, fontFamily: 'Space Mono' }} />
                                        <YAxis yAxisId="book" orientation="right" tick={{ fill: '#555', fontSize: 11, fontFamily: 'Space Mono' }} />
                                        <Tooltip content={<OrgTooltip />} />
                                        <Area yAxisId="rev" type="monotone" dataKey="revenue" stroke="#111" fill="url(#orgGradRev)" strokeWidth={2.5} name="Revenue" />
                                        <Area yAxisId="book" type="monotone" dataKey="bookings" stroke="#2563eb" fill="url(#orgGradBook)" strokeWidth={2.5} name="Bookings" />
                                    </AreaChart>
                                </ResponsiveContainer>
                            </div>
                        )}

                        {/* Recent Events */}
                        <div className="org-section-title">
                            <CalendarDays size={14} /> Recent Events
                        </div>
                        <div className="org-events-quick">
                            {myEvents.slice(0, 5).map(event => (
                                <div key={event._id} className="org-event-quick-card" onClick={() => { setActiveTab('events'); }}>
                                    <div className="org-eq-info">
                                        <h4>{event.title}</h4>
                                        <span className="org-eq-meta">
                                            {new Date(event.date).toLocaleDateString('en-IN')} • {event.category}
                                        </span>
                                    </div>
                                    <div className="org-eq-stats">
                                        <span className="org-eq-attendees">
                                            <Users size={12} /> {event.attendees?.length || 0}/{event.maxAttendees || 100}
                                        </span>
                                        <span className="org-eq-revenue">
                                            ₹{((event.price || 0) * (event.attendees?.length || 0)).toLocaleString('en-IN')}
                                        </span>
                                    </div>
                                </div>
                            ))}
                            {myEvents.length === 0 && (
                                <div className="org-empty-mini">
                                    No events yet. Create your first event to get started!
                                </div>
                            )}
                        </div>
                    </>
                )}

                {/* ══════ CREATE EVENT ══════ */}
                {activeTab === 'create' && (
                    <>
                        <div className="org-header">
                            <div className="org-watermark">CREATE</div>
                            <h1 className="org-title">CREATE <span className="text-outline">EVENT</span></h1>
                            <p className="org-subtitle">Set up your new event with all details</p>
                        </div>
                        {renderEventForm(true)}
                    </>
                )}


                {activeTab === 'events' && (
                    <>
                        <div className="org-header">
                            <div className="org-watermark">MANAGE</div>
                            <h1 className="org-title">MY <span className="text-outline">EVENTS</span></h1>
                            <p className="org-subtitle"> {myEvents.length} events • Edit, delete & track performance</p>
                        </div>

                        <div className="org-toolbar">
                            <div className="org-search-box">
                                <Search size={14} />
                                <input placeholder="Search events..." value={eventSearch}
                                    onChange={e => setEventSearch(e.target.value)} />
                            </div>
                            <button className="btn btn-primary" onClick={() => {
                                setActiveTab('create');
                                setEditingEvent(null);
                                setShowCreateForm(true);
                                setFormData({ ...emptyForm });
                            }}>
                                <Plus size={14} /> New Event
                            </button>
                            <button className="btn btn-secondary" onClick={() => handleExportCSV(
                                myEvents.map(e => ({
                                    Title: e.title, Category: e.category, Date: new Date(e.date).toLocaleDateString(),
                                    Location: e.location, Price: e.price, Attendees: e.attendees?.length || 0,
                                    MaxSeats: e.maxAttendees || 100, Revenue: (e.price || 0) * (e.attendees?.length || 0),
                                })),
                                'my-events-report'
                            )}>
                                <Download size={14} /> Export
                            </button>
                        </div>

                        {/* Inline Edit Form */}
                        {editingEvent && renderEventForm(false)}

                        {/* Event Cards */}
                        {filteredEvents.length === 0 ? (
                            <div className="org-empty">
                                <CalendarDays size={48} />
                                <h3>No Events Found</h3>
                                <p>No events match your search criteria</p>
                            </div>
                        ) : (
                            <div className="org-event-cards">
                                {filteredEvents.map(event => {
                                    const attendeeCount = event.attendees?.length || 0;
                                    const maxSeats = event.maxAttendees || 100;
                                    const occupancy = Math.round((attendeeCount / maxSeats) * 100);
                                    const revenue = (event.price || 0) * attendeeCount;
                                    const isPast = new Date(event.date) < new Date();

                                    return (
                                        <div key={event._id} className={`org-event-card ${editingEvent === event._id ? 'editing' : ''}`}>
                                            {event.image && (
                                                <div className="org-event-img">
                                                    <img src={event.image} alt={event.title}
                                                        onError={e => { e.target.style.display = 'none'; }} />
                                                    {isPast && <div className="org-past-badge">Past</div>}
                                                </div>
                                            )}
                                            {!event.image && isPast && (
                                                <div className="org-past-strip">Past Event</div>
                                            )}

                                            <div className="org-event-body">
                                                <div className="org-event-top">
                                                    <h3>{event.title}</h3>
                                                    <span className="org-cat-badge">{event.category}</span>
                                                </div>

                                                <div className="org-event-meta">
                                                    <span><CalendarDays size={11} /> {new Date(event.date).toLocaleDateString('en-IN')}</span>
                                                    {event.time && <span><Clock size={11} /> {event.time}</span>}
                                                    <span><MapPin size={11} /> {event.location}</span>
                                                </div>

                                                {/* Analytics Row */}
                                                <div className="org-event-analytics">
                                                    <div className="org-mini-stat">
                                                        <div className="org-mini-val">₹{event.price?.toLocaleString('en-IN')}</div>
                                                        <div className="org-mini-lbl">Price</div>
                                                    </div>
                                                    <div className="org-mini-stat">
                                                        <div className="org-mini-val">{attendeeCount}/{maxSeats}</div>
                                                        <div className="org-mini-lbl">Seats</div>
                                                    </div>
                                                    <div className="org-mini-stat">
                                                        <div className="org-mini-val" style={{ color: '#16a34a' }}>₹{revenue.toLocaleString('en-IN')}</div>
                                                        <div className="org-mini-lbl">Revenue</div>
                                                    </div>
                                                </div>

                                                {/* Occupancy bar */}
                                                <div className="org-occupancy">
                                                    <div className="org-occupancy-header">
                                                        <span><Percent size={10} /> Occupancy</span>
                                                        <span>{occupancy}%</span>
                                                    </div>
                                                    <div className="org-occupancy-bar">
                                                        <div className="org-occupancy-fill"
                                                            style={{
                                                                width: `${Math.min(occupancy, 100)}%`,
                                                                background: occupancy >= 90 ? '#ef4444' : occupancy >= 60 ? '#f5e642' : '#22c55e',
                                                            }}
                                                        />
                                                    </div>
                                                </div>

                                                {/* Actions */}
                                                <div className="org-event-actions">
                                                    <Link to={`/events/${event._id}`} className="btn btn-secondary btn-sm">
                                                        <Eye size={12} /> View
                                                    </Link>
                                                    <button className="btn btn-sm"
                                                        onClick={() => openEditForm(event)}>
                                                        <Edit3 size={12} /> Edit
                                                    </button>
                                                    <button className="btn btn-sm"
                                                        onClick={() => handleDownloadAttendees(event)}>
                                                        <Download size={12} /> Attendees
                                                    </button>
                                                    <button className="btn btn-secondary btn-sm" style={{ color: '#dc2626' }}
                                                        onClick={() => handleDeleteEvent(event._id)}>
                                                        <Trash2 size={12} />
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </>
                )}

                {/* ══════ VIEW BOOKINGS ══════ */}
                {activeTab === 'bookings' && (
                    <>
                        <div className="org-header">
                            <div className="org-watermark">TICKETS</div>
                            <h1 className="org-title">BOOK<span className="text-outline">INGS</span></h1>
                            <p className="org-subtitle"> {bookings.length} total bookings across your events</p>
                        </div>

                        <div className="org-toolbar">
                            <div className="org-search-box">
                                <Search size={14} />
                                <input placeholder="Search by event or attendee..." value={bookingSearch}
                                    onChange={e => setBookingSearch(e.target.value)} />
                            </div>
                            <button className="btn btn-primary" onClick={() => handleExportCSV(
                                bookings.map(b => ({
                                    Event: b.event?.title, Attendee: b.attendee?.name, Email: b.attendee?.email,
                                    Amount: b.price, Date: new Date(b.event?.date).toLocaleDateString(),
                                    Location: b.event?.location, Category: b.event?.category,
                                })),
                                'my-bookings-report'
                            )}>
                                <Download size={14} /> Export CSV
                            </button>
                        </div>

                        {filteredBookings.length === 0 ? (
                            <div className="org-empty">
                                <Ticket size={48} />
                                <h3>No Bookings Yet</h3>
                                <p>Bookings will appear here when attendees register for your events</p>
                            </div>
                        ) : (
                            <div className="org-table-wrap">
                                <table className="org-table">
                                    <thead>
                                        <tr>
                                            <th>Attendee</th>
                                            <th>Event</th>
                                            <th>Category</th>
                                            <th>Event Date</th>
                                            <th style={{ textAlign: 'right' }}>Amount</th>
                                            <th style={{ textAlign: 'center' }}>Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {filteredBookings.map(b => (
                                            <tr key={b._id}>
                                                <td>
                                                    <div style={{ fontWeight: 900, fontSize: '0.9rem' }}>{b.attendee?.name}</div>
                                                    <div className="org-table-sub">{b.attendee?.email}</div>
                                                </td>
                                                <td style={{ fontWeight: 800 }}>{b.event?.title}</td>
                                                <td>
                                                    <span className="org-cat-badge sm" style={{ background: 'var(--bg-primary)', border: 'var(--border-thick)', padding: '0.15rem 0.5rem' }}>
                                                        {b.event?.category}
                                                    </span>
                                                </td>
                                                <td className="org-table-mono" style={{ fontWeight: 700 }}>{new Date(b.event?.date).toLocaleDateString('en-IN')}</td>
                                                <td style={{ fontWeight: 900, color: 'var(--accent-green)', fontSize: '1.05rem', textAlign: 'right' }}>
                                                    ₹{b.price?.toLocaleString('en-IN')}
                                                </td>
                                                <td style={{ textAlign: 'center' }}>
                                                    <span className="org-cat-badge sm" style={{
                                                        background: b.status === 'confirmed' ? 'var(--accent-green)' : '#9ca3af',
                                                        color: '#fff',
                                                        border: 'var(--border-thick)'
                                                    }}>
                                                        {b.status === 'confirmed' ? 'CONFIRMED' : 'CANCELLED'}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </>
                )}

                {/* ══════ REVENUE STATS ══════ */}
                {activeTab === 'revenue' && (
                    <>
                        <div className="org-header">
                            <div className="org-watermark">REVENUE</div>
                            <h1 className="org-title">REVENUE <span className="text-outline">STATS</span></h1>
                            <p className="org-subtitle">Track your event performance & earnings</p>
                        </div>

                        {loading || !stats ? (
                            <div className="org-loading">⟳ Loading revenue data...</div>
                        ) : (
                            <>

                                <div className="org-stats-row three">
                                    <div className="org-stat-card">
                                        <div className="org-stat-icon yellow"><DollarSign size={20} /></div>
                                        <div className="org-stat-value">₹{stats.totalRevenue.toLocaleString('en-IN')}</div>
                                        <div className="org-stat-label">Total Revenue</div>
                                    </div>
                                    <div className="org-stat-card">
                                        <div className="org-stat-icon green"><TrendingUp size={20} /></div>
                                        <div className="org-stat-value">
                                            ₹{stats.totalAttendees > 0 ? Math.round(stats.totalRevenue / stats.totalAttendees).toLocaleString('en-IN') : 0}
                                        </div>
                                        <div className="org-stat-label">Avg / Booking</div>
                                    </div>
                                    <div className="org-stat-card">
                                        <div className="org-stat-icon blue"><Ticket size={20} /></div>
                                        <div className="org-stat-value">{stats.totalAttendees}</div>
                                        <div className="org-stat-label">Total Tickets Sold</div>
                                    </div>
                                </div>


                                <div className="org-chart-card">
                                    <div className="org-chart-label">
                                        <span><TrendingUp size={14} /> Revenue Trend (6 Months)</span>
                                        <button className="btn btn-secondary btn-sm" onClick={() => handleExportCSV(
                                            stats.monthlyData.map(m => ({ Month: m.month, Revenue: m.revenue, Bookings: m.bookings })),
                                            'revenue-trend'
                                        )}>
                                            <Download size={12} /> Export
                                        </button>
                                    </div>
                                    <ResponsiveContainer width="100%" height={320}>
                                        <LineChart data={stats.monthlyData}>
                                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.08)" />
                                            <XAxis dataKey="month" tick={{ fill: '#555', fontSize: 11, fontFamily: 'Space Mono' }} />
                                            <YAxis tick={{ fill: '#555', fontSize: 11, fontFamily: 'Space Mono' }} />
                                            <Tooltip content={<OrgTooltip />} />
                                            <Line type="monotone" dataKey="revenue" stroke="#111" strokeWidth={3}
                                                dot={{ fill: '#f5e642', r: 5, stroke: '#111', strokeWidth: 2 }}
                                                activeDot={{ r: 8, fill: '#f5e642', stroke: '#111', strokeWidth: 2 }}
                                                name="Revenue"
                                                animationDuration={1500}
                                                animationEasing="ease-in-out"
                                            />
                                        </LineChart>
                                    </ResponsiveContainer>
                                </div>

                                <div className="org-charts-row">
                                    <div className="org-chart-card">
                                        <div className="org-chart-label">
                                            <span><PieIcon size={14} /> Revenue by Category</span>
                                        </div>
                                        <ResponsiveContainer width="100%" height={320}>
                                            <PieChart>
                                                <Pie data={stats.categoryData} dataKey="revenue" nameKey="name"
                                                    cx="50%" cy="45%" outerRadius={90} innerRadius={45} stroke="#111" strokeWidth={2}
                                                    label={false}
                                                    labelLine={false}
                                                    animationDuration={1200}
                                                >
                                                    {stats.categoryData.map((_, i) => (
                                                        <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                                                    ))}
                                                </Pie>
                                                <Tooltip content={<OrgTooltip />} />
                                                <Legend
                                                    verticalAlign="bottom"
                                                    height={48}
                                                    iconType="circle"
                                                    iconSize={10}
                                                    wrapperStyle={{ fontSize: '0.75rem', fontFamily: 'var(--font-mono)' }}
                                                    formatter={(value) => <span style={{ color: 'var(--text-primary)', fontWeight: 700, marginLeft: '4px' }}>{value}</span>}
                                                />
                                            </PieChart>
                                        </ResponsiveContainer>
                                    </div>

                                    <div className="org-chart-card">
                                        <div className="org-chart-label">
                                            <span><BarChart3 size={14} /> Bookings by Category</span>
                                        </div>
                                        <ResponsiveContainer width="100%" height={280}>
                                            <BarChart data={stats.categoryData}>
                                                <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.08)" />
                                                <XAxis dataKey="name" tick={{ fill: '#555', fontSize: 10, fontFamily: 'Space Mono' }} />
                                                <YAxis allowDecimals={false} tick={{ fill: '#555', fontSize: 11, fontFamily: 'Space Mono' }} />
                                                <Tooltip content={<OrgTooltip />} />
                                                <Bar dataKey="attendees" radius={[4, 4, 0, 0]} name="Bookings"
                                                    animationDuration={1000}>
                                                    {stats.categoryData.map((_, i) => (
                                                        <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                                                    ))}
                                                </Bar>
                                            </BarChart>
                                        </ResponsiveContainer>
                                    </div>
                                </div>

                                {/* Per-Event Performance Table */}
                                {stats.eventPerformance?.length > 0 && (
                                    <>
                                        <div className="org-section-title" style={{ marginTop: '2rem' }}>
                                            <Activity size={14} /> Event Performance Breakdown
                                        </div>
                                        <div className="org-table-wrap">
                                            <table className="org-table">
                                                <thead>
                                                    <tr>
                                                        <th>Event</th>
                                                        <th>Category</th>
                                                        <th>Price</th>
                                                        <th>Seats</th>
                                                        <th>Occupancy</th>
                                                        <th style={{ textAlign: 'right' }}>Revenue</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {stats.eventPerformance.map(ep => (
                                                        <tr key={ep._id}>
                                                            <td style={{ fontWeight: 800 }}>{ep.title}</td>
                                                            <td>
                                                                <span className="org-cat-badge sm" style={{ background: 'var(--bg-primary)', border: 'var(--border-thick)', padding: '0.15rem 0.5rem' }}>
                                                                    {ep.category}
                                                                </span>
                                                            </td>
                                                            <td className="org-table-mono" style={{ fontWeight: 700 }}>₹{ep.price?.toLocaleString('en-IN')}</td>
                                                            <td className="org-table-mono" style={{ fontWeight: 700 }}>{ep.attendees}/{ep.maxAttendees}</td>
                                                            <td>
                                                                <div className="org-occupancy inline">
                                                                    <div className="org-occupancy-bar sm">
                                                                        <div className="org-occupancy-fill"
                                                                            style={{
                                                                                width: `${Math.min(ep.occupancy, 100)}%`,
                                                                                background: ep.occupancy >= 90 ? '#ef4444' : ep.occupancy >= 60 ? '#f5e642' : '#22c55e',
                                                                            }}
                                                                        />
                                                                    </div>
                                                                    <span className="org-table-mono">{ep.occupancy}%</span>
                                                                </div>
                                                            </td>
                                                            <td style={{ fontWeight: 900, color: 'var(--accent-green)', fontSize: '1.05rem', textAlign: 'right' }}>
                                                                ₹{ep.revenue.toLocaleString('en-IN')}
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    </>
                                )}
                            </>
                        )}
                    </>
                )}

                {/* ══════ TICKET OFFERS ══════ */}
                {activeTab === 'offers' && (
                    <>
                        <div className="org-header">
                            <div className="org-watermark">OFFERS</div>
                            <h1 className="org-title">PROMO <span className="text-outline">CODES</span></h1>
                            <p className="org-subtitle"> {offers.length} active offers for your events</p>
                        </div>

                        <div className="org-toolbar">
                            <button className="btn btn-primary" onClick={() => {
                                setShowCreateOfferForm(true);
                                setOfferForm({ code: '', discountPercentage: '', eventId: myEvents[0]?._id || '' });
                                setOfferError('');
                            }}>
                                <Plus size={14} /> New Offer
                            </button>
                        </div>

                        {showCreateOfferForm && (
                            <div className="org-form-card" style={{ marginBottom: '2rem' }}>
                                <div className="org-form-header">
                                    <h3>// Create Promo Code</h3>
                                    <button className="btn btn-secondary btn-sm" onClick={() => setShowCreateOfferForm(false)}>
                                        <X size={14} /> Cancel
                                    </button>
                                </div>
                                {offerError && <div className="auth-error">Error: {offerError}</div>}

                                <div className="org-form-grid">
                                    <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                                        <label>Select Event_ *</label>
                                        {myEvents.length === 0 ? (
                                            <div style={{ padding: '0.75rem', background: 'var(--bg-secondary)', border: 'var(--border-thin)', borderRadius: '4px', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                                                ⚠️ You don't have any events yet. <a href="#" onClick={(e) => { e.preventDefault(); setActiveTab('create'); setShowCreateOfferForm(false); }} style={{ color: 'var(--text-primary)', fontWeight: 700 }}>Create an event first</a>.
                                            </div>
                                        ) : (
                                            <select
                                                value={offerForm.eventId}
                                                onChange={e => setOfferForm(f => ({ ...f, eventId: e.target.value }))}
                                            >
                                                {myEvents.map(evt => (
                                                    <option key={evt._id} value={evt._id}>{evt.title}</option>
                                                ))}
                                            </select>
                                        )}
                                    </div>

                                    <div className="form-group">
                                        <label>Promo Code_ *</label>
                                        <input type="text" placeholder="e.g. EARLYBIRD20" value={offerForm.code} onChange={e => setOfferForm(f => ({ ...f, code: e.target.value.toUpperCase() }))} />
                                    </div>
                                    <div className="form-group">
                                        <label>Discount Percentage_ (%) *</label>
                                        <input type="number" min="1" max="100" value={offerForm.discountPercentage} onChange={e => setOfferForm(f => ({ ...f, discountPercentage: Number(e.target.value) }))} />
                                    </div>
                                </div>
                                <div className="org-form-actions">
                                    <button className="btn btn-primary" onClick={handleCreateOffer} disabled={offerLoading}>
                                        {offerLoading ? '⟳ Saving...' : <><Plus size={14} /> Create Promo Code</>}
                                    </button>
                                </div>
                            </div>
                        )}

                        {offers.length === 0 && !showCreateOfferForm ? (
                            <div className="org-empty">
                                <Tag size={48} />
                                <h3>No Offers Created</h3>
                                <p>Create promo codes to give your attendees special discounts</p>
                            </div>
                        ) : (
                            <div className="org-table-wrap">
                                <table className="org-table">
                                    <thead>
                                        <tr>
                                            <th>Promo Code</th>
                                            <th>Discount</th>
                                            <th>Event</th>
                                            <th style={{ textAlign: 'right' }}>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {offers.map(offer => (
                                            <tr key={offer._id}>
                                                <td>
                                                    <div style={{ fontWeight: 900, fontFamily: 'var(--font-mono)', fontSize: '1.1rem', letterSpacing: '2px', background: '#f5e642', display: 'inline-block', padding: '0.2rem 0.6rem', border: '2px solid #111', borderRadius: '4px' }}>
                                                        {offer.code}
                                                    </div>
                                                </td>
                                                <td>
                                                    <span style={{ fontWeight: 900, fontSize: '1.2rem', color: 'var(--accent-green)' }}>{offer.discountPercentage}% OFF</span>
                                                </td>
                                                <td style={{ fontWeight: 800 }}>{offer.event?.title}</td>
                                                <td style={{ textAlign: 'right' }}>
                                                    <button className="btn btn-secondary btn-sm" style={{ color: '#dc2626' }}
                                                        onClick={() => handleDeleteOffer(offer._id)}>
                                                        <Trash2 size={12} /> Delete
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </>
                )}

                {/* ══════ PROFILE ══════ */}
                {activeTab === 'profile' && (
                    <>
                        <div className="org-header">
                            <div className="org-watermark">PROFILE</div>
                            <h1 className="org-title">PRO<span className="text-outline">FILE</span></h1>
                            <p className="org-subtitle">Your organizer profile settings</p>
                        </div>

                        <div className="org-profile-card">
                            <div className="org-profile-avatar">
                                <Crown size={32} />
                            </div>
                            <div className="org-profile-role">{user.role.toUpperCase()}</div>

                            {profileMsg && (
                                <div className={`org-profile-msg ${profileMsg.includes('Error') ? 'error' : 'success'}`}>
                                    {profileMsg}
                                </div>
                            )}

                            <div className="org-form-grid narrow">
                                <div className="form-group">
                                    <label>Name_</label>
                                    <input type="text" value={profileForm.name}
                                        onChange={e => setProfileForm(f => ({ ...f, name: e.target.value }))} />
                                </div>
                                <div className="form-group">
                                    <label>Email_</label>
                                    <input type="email" value={profileForm.email}
                                        onChange={e => setProfileForm(f => ({ ...f, email: e.target.value }))} />
                                </div>
                            </div>

                            <button className="btn btn-primary" onClick={handleSaveProfile}
                                style={{ marginTop: '1.5rem' }}>
                                <Save size={14} /> Save Changes
                            </button>

                            <div className="org-profile-summary">
                                <div className="org-ps-item">
                                    <CalendarDays size={14} />
                                    <span>{myEvents.length} events created</span>
                                </div>
                                <div className="org-ps-item">
                                    <Users size={14} />
                                    <span>{totalAttendees} total attendees</span>
                                </div>
                                <div className="org-ps-item">
                                    <DollarSign size={14} />
                                    <span>₹{totalRevenue.toLocaleString('en-IN')} total revenue</span>
                                </div>
                                <div className="org-ps-item">
                                    <Ticket size={14} />
                                    <span>{bookings.length} bookings</span>
                                </div>
                            </div>
                        </div>
                    </>
                )}

            </main>
        </div>
    );
};

export default Organizer;
