import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { useEvents } from '../context/EventContext';
import { Link, useNavigate } from 'react-router-dom';
import {
    LayoutDashboard, Users, CalendarDays, Ticket, DollarSign, Settings,
    Search, Trash2, Edit3, ShieldCheck, UserCheck, UserX, TrendingUp,
    Download, BarChart3, PieChart as PieIcon, ArrowUpRight, ArrowDownRight,
    Activity, Eye, ChevronRight, FileText, Shield, Bell, Palette,
    RefreshCw, Plus, X, Save, Globe, MapPin, Clock, Tag, CheckCircle
} from 'lucide-react';
import {
    BarChart, Bar, LineChart, Line, AreaChart, Area, PieChart, Pie, Cell,
    XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import api from '../api';
import './AdminDashboard.css';

// ─── Custom Recharts Tooltip ───
const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
        <div style={{
            background: 'rgba(15, 15, 15, 0.95)', border: '1px solid rgba(245,230,66,0.2)',
            padding: '0.75rem 1rem', fontFamily: 'var(--font-mono)', fontSize: '0.72rem',
            borderRadius: '2px', color: '#e0e0e0',
        }}>
            <div style={{ fontWeight: 700, marginBottom: '0.35rem', color: '#f5e642' }}>{label}</div>
            {payload.map((p, i) => {
                const isRevenue = p.dataKey === 'revenue' || (p.name && p.name.toLowerCase().includes('revenue'));
                return (
                    <div key={i} style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                        <span style={{ width: 8, height: 8, borderRadius: '50%', background: p.color, display: 'inline-block' }} />
                        <span style={{ textTransform: 'capitalize' }}>{p.name}:</span>
                        <span style={{ fontWeight: 700, color: '#fff' }}>
                            {isRevenue ? `₹${Number(p.value).toLocaleString('en-IN')}` : p.value}
                        </span>
                    </div>
                );
            })}
        </div>
    );
};

const PIE_COLORS = ['#f5e642', '#60a5fa', '#4ade80', '#f472b6', '#fb923c', '#a855f7', '#38bdf8'];
const CATEGORIES = ['Tech', 'Music', 'Art', 'Sports', 'Business', 'Food', 'Health', 'Movies', 'General'];

const emptyEvent = {
    title: '', description: '', date: '', time: '', location: '',
    category: 'General', price: 0, image: '',
};

const AdminDashboard = () => {
    const { user } = useAuth();
    const { events, fetchEvents, deleteEvent, addEvent, updateEvent, registerForEvent } = useEvents();
    const navigate = useNavigate();

    const [activeTab, setActiveTab] = useState('overview');
    const [stats, setStats] = useState(null);
    const [users, setUsers] = useState([]);
    const [bookings, setBookings] = useState([]);
    const [offers, setOffers] = useState([]);
    const [showCreateOfferForm, setShowCreateOfferForm] = useState(false);
    const [adminOfferForm, setAdminOfferForm] = useState({ code: '', discountPercentage: '', eventId: '' });
    const [adminOfferError, setAdminOfferError] = useState('');
    const [adminOfferLoading, setAdminOfferLoading] = useState(false);
    const [loading, setLoading] = useState(true);
    const [userSearch, setUserSearch] = useState('');
    const [userRoleFilter, setUserRoleFilter] = useState('All');
    const [eventSearch, setEventSearch] = useState('');
    const [bookingSearch, setBookingSearch] = useState('');
    const [browseSearch, setBrowseSearch] = useState('');
    const [browseCategory, setBrowseCategory] = useState('All');

    // Create / Edit event
    const [showCreateForm, setShowCreateForm] = useState(false);
    const [editingEvent, setEditingEvent] = useState(null);
    const [eventForm, setEventForm] = useState({ ...emptyEvent });
    const [formLoading, setFormLoading] = useState(false);

    // Booking success overlay
    const [bookingSuccess, setBookingSuccess] = useState(null);
    const [bookingInProgress, setBookingInProgress] = useState(null);

    const [settings, setSettings] = useState(() => {
        const savedSettings = localStorage.getItem('adminSettings');
        if (savedSettings) {
            try { return JSON.parse(savedSettings); } catch(e){}
        }
        return {
            emailNotifications: true,
            autoApprove: false,
            maintenanceMode: false,
            darkMode: true,
        };
    });

    useEffect(() => {
        localStorage.setItem('adminSettings', JSON.stringify(settings));
        if (settings.darkMode) {
            document.body.classList.add('admin-dark-mode');
        } else {
            document.body.classList.remove('admin-dark-mode');
        }
    }, [settings]);

    useEffect(() => {
        return () => {
            document.body.classList.remove('admin-dark-mode');
        };
    }, []);

    // Fetch admin data
    const loadStats = useCallback(async () => {
        try {
            const data = await api.getAdminStats();
            setStats(data);
        } catch (err) {
            console.error('Stats error:', err);
        }
    }, []);

    const loadUsers = useCallback(async () => {
        try {
            const data = await api.getAdminUsers();
            setUsers(data);
        } catch (err) {
            console.error('Users error:', err);
        }
    }, []);

    const loadBookings = useCallback(async () => {
        try {
            const data = await api.getAdminBookings();
            setBookings(data);
        } catch (err) {
            console.error('Bookings error:', err);
        }
    }, []);

    const loadOffers = useCallback(async () => {
        try {
            const data = await api.getOffers(); // Admins get all offers
            setOffers(data);
        } catch (err) {
            console.error('Offers error:', err);
        }
    }, []);

    useEffect(() => {
        const loadAll = async () => {
            setLoading(true);
            await Promise.all([loadStats(), loadUsers(), loadBookings(), loadOffers()]);
            setLoading(false);
        };
        loadAll();
    }, [loadStats, loadUsers, loadBookings, loadOffers]);

    // Access guard
    if (!user || user.role?.toLowerCase() !== 'admin') {
        return (
            <div className="container section" style={{ textAlign: 'center', paddingTop: '4rem' }}>
                <h2 style={{ color: 'var(--text-primary)', fontWeight: 900 }}>⛔ ACCESS DENIED</h2>
                <p style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-secondary)', marginTop: '1rem' }}>
                    Admin privileges required. Current role: {user?.role || 'None'}
                </p>
                <Link to="/" className="btn btn-primary" style={{ marginTop: '1.5rem' }}>← Home</Link>
            </div>
        );
    }

    // ─── Handlers ───
    const handleDeleteUser = async (userId) => {
        if (!window.confirm('Delete this user permanently?')) return;
        try {
            await api.deleteUser(userId);
            setUsers(prev => prev.filter(u => u._id !== userId));
        } catch (err) {
            alert(err.message);
        }
    };

    const handleRoleChange = async (userId, newRole) => {
        try {
            const updated = await api.updateUserRole(userId, newRole);
            setUsers(prev => prev.map(u => u._id === userId ? { ...u, role: updated.role } : u));
        } catch (err) {
            alert(err.message);
        }
    };

    const handleDeleteEvent = async (eventId) => {
        if (!window.confirm('Delete this event?')) return;
        await deleteEvent(eventId);
    };

    const handleDeleteOffer = async (offerId) => {
        if (!window.confirm('Delete this offer permanently?')) return;
        try {
            await api.deleteOffer(offerId);
            await loadOffers();
        } catch (err) {
            alert(err.message);
        }
    };

    const handleCreateAdminOffer = async () => {
        setAdminOfferError('');
        if (!adminOfferForm.code.trim()) {
            setAdminOfferError('Please enter a Promo Code.');
            return;
        }
        if (!adminOfferForm.discountPercentage || adminOfferForm.discountPercentage < 1 || adminOfferForm.discountPercentage > 100) {
            setAdminOfferError('Discount must be between 1 and 100.');
            return;
        }
        if (!adminOfferForm.eventId) {
            setAdminOfferError('Please select an event.');
            return;
        }
        setAdminOfferLoading(true);
        try {
            await api.createOffer({
                code: adminOfferForm.code,
                discountPercentage: Number(adminOfferForm.discountPercentage),
                eventId: adminOfferForm.eventId,
            });
            setAdminOfferForm({ code: '', discountPercentage: '', eventId: events[0]?._id || '' });
            setShowCreateOfferForm(false);
            await loadOffers();
        } catch (err) {
            setAdminOfferError(err.message);
        }
        setAdminOfferLoading(false);
    };

    // ── Create Event ──
    const openCreateForm = () => {
        setEditingEvent(null);
        setEventForm({ ...emptyEvent });
        setShowCreateForm(true);
    };

    // ── Edit Event ──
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

        setEventForm({
            title: event.title || '',
            description: event.description || '',
            date: validDate,
            time: event.time || '',
            location: event.location || '',
            category: event.category || 'General',
            price: event.price || 0,
            image: event.image || '',
        });
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const cancelEdit = () => {
        setEditingEvent(null);
        setShowCreateForm(false);
        setEventForm({ ...emptyEvent });
    };

    const handleSaveEvent = async () => {
        if (!eventForm.title || !eventForm.date || !eventForm.location) {
            alert('Please fill in Title, Date, and Location.');
            return;
        }
        setFormLoading(true);
        try {
            if (editingEvent) {
                // Update existing
                const result = await updateEvent(editingEvent, eventForm);
                if (result.success) {
                    setEditingEvent(null);
                    setEventForm({ ...emptyEvent });
                } else {
                    alert(result.message || 'Failed to update event');
                }
            } else {
                // Create new
                const result = await addEvent(eventForm);
                if (result.success) {
                    setShowCreateForm(false);
                    setEventForm({ ...emptyEvent });
                } else {
                    alert(result.message || 'Failed to create event');
                }
            }
        } catch (err) {
            alert(err.message);
        }
        setFormLoading(false);
    };

    // ── Book Ticket (admin browse) ──
    const handleBookTicket = async (event) => {
        setBookingInProgress(event._id);
        try {
            const result = await registerForEvent(event._id);
            if (result.success) {
                setBookingSuccess(event);
            } else {
                alert(result.message || 'Booking failed');
            }
        } catch (err) {
            alert(err.message);
        }
        setBookingInProgress(null);
    };

    const isRegistered = (event) => {
        if (!user) return false;
        return event.attendees?.some(a => (typeof a === 'string' ? a : a._id) === user._id);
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

    // ─── Filtered Data ───
    const filteredUsers = (users || []).filter(u => {
        const matchSearch = (u.name || '').toLowerCase().includes((userSearch || '').toLowerCase()) ||
            (u.email || '').toLowerCase().includes((userSearch || '').toLowerCase());
        const matchRole = userRoleFilter === 'All' || u.role === userRoleFilter.toLowerCase();
        return matchSearch && matchRole;
    });

    const filteredEvents = (events || []).filter(e =>
        (e.title || '').toLowerCase().includes((eventSearch || '').toLowerCase()) ||
        (e.category || '').toLowerCase().includes((eventSearch || '').toLowerCase())
    );

    const filteredBookings = (bookings || []).filter(b =>
        (b.event?.title || '').toLowerCase().includes((bookingSearch || '').toLowerCase()) ||
        (b.attendee?.name || '').toLowerCase().includes((bookingSearch || '').toLowerCase())
    );

    const browseEvents = (events || []).filter(e => {
        const matchSearch = (e.title || '').toLowerCase().includes((browseSearch || '').toLowerCase()) ||
            (e.description || '').toLowerCase().includes((browseSearch || '').toLowerCase());
        const matchCat = browseCategory === 'All' || e.category === browseCategory;
        return matchSearch && matchCat;
    });

    const navItems = [
        { id: 'overview', label: 'Analytics', icon: LayoutDashboard },
        { id: 'users', label: 'Users', icon: Users },
        { id: 'events', label: 'Events', icon: CalendarDays },
        { id: 'browse', label: 'Browse', icon: Globe },
        { id: 'bookings', label: 'Bookings', icon: Ticket },
        { id: 'revenue', label: 'Revenue', icon: DollarSign },
        { id: 'offers', label: 'Offers', icon: Tag },
        { id: 'settings', label: 'Settings', icon: Settings },
    ];

    // ── Event Form Component ──
    const renderEventForm = () => (
        <div className="admin-event-form admin-glass" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                <h3 style={{
                    fontFamily: 'var(--font-mono)', fontSize: '0.9rem', fontWeight: 700,
                    textTransform: 'uppercase', color: '#f5e642',
                }}>
                    {editingEvent ? '✏️ Edit Event' : '➕ Create New Event'}
                </h3>
                <button className="admin-btn danger" onClick={cancelEdit}>
                    <X size={12} /> Cancel
                </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div style={{ gridColumn: '1 / -1' }}>
                    <label className="admin-form-label">Title *</label>
                    <input className="admin-form-input" placeholder="Event title..."
                        value={eventForm.title} onChange={e => setEventForm(f => ({ ...f, title: e.target.value }))} />
                </div>
                <div style={{ gridColumn: '1 / -1' }}>
                    <label className="admin-form-label">Description</label>
                    <textarea className="admin-form-input" style={{ minHeight: '80px', resize: 'vertical' }}
                        placeholder="Event description..."
                        value={eventForm.description} onChange={e => setEventForm(f => ({ ...f, description: e.target.value }))} />
                </div>
                <div>
                    <label className="admin-form-label">Date *</label>
                    <input className="admin-form-input" type="date"
                        value={eventForm.date} onChange={e => setEventForm(f => ({ ...f, date: e.target.value }))} />
                </div>
                <div>
                    <label className="admin-form-label">Time</label>
                    <input className="admin-form-input" type="time"
                        value={eventForm.time} onChange={e => setEventForm(f => ({ ...f, time: e.target.value }))} />
                </div>
                <div>
                    <label className="admin-form-label">Location *</label>
                    <input className="admin-form-input" placeholder="Location..."
                        value={eventForm.location} onChange={e => setEventForm(f => ({ ...f, location: e.target.value }))} />
                </div>
                <div>
                    <label className="admin-form-label">Category</label>
                    <select className="admin-form-input"
                        value={eventForm.category} onChange={e => setEventForm(f => ({ ...f, category: e.target.value }))}>
                        {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                </div>
                <div>
                    <label className="admin-form-label">Price (₹)</label>
                    <input className="admin-form-input" type="number" min="0"
                        value={eventForm.price} onChange={e => setEventForm(f => ({ ...f, price: Number(e.target.value) }))} />
                </div>
                <div>
                    <label className="admin-form-label">Image URL</label>
                    <input className="admin-form-input" placeholder="https://..."
                        value={eventForm.image} onChange={e => setEventForm(f => ({ ...f, image: e.target.value }))} />
                </div>
            </div>

            <div style={{ marginTop: '1.25rem', display: 'flex', gap: '0.75rem' }}>
                <button className="admin-btn primary" onClick={handleSaveEvent} disabled={formLoading}
                    style={{ padding: '0.6rem 1.5rem', fontSize: '0.75rem' }}>
                    {formLoading ? '⟳ Saving...' : (editingEvent ? <><Save size={12} /> Update Event</> : <><Plus size={12} /> Create Event</>)}
                </button>
                <button className="admin-btn" onClick={cancelEdit} style={{ padding: '0.6rem 1rem' }}>
                    Cancel
                </button>
            </div>
        </div>
    );

    return (
        <div className={`admin-dashboard ${settings.darkMode ? 'dark-mode' : ''}`}>
            {/* ═══ BOOKING SUCCESS OVERLAY ═══ */}
            {bookingSuccess && (
                <div className="admin-booking-overlay" onClick={() => setBookingSuccess(null)}>
                    <div className="admin-booking-modal admin-glass" onClick={e => e.stopPropagation()}>
                        <CheckCircle size={48} style={{ color: '#4ade80', marginBottom: '1rem' }} />
                        <h2 style={{ color: '#fff', fontWeight: 900, textTransform: 'uppercase', marginBottom: '0.5rem' }}>
                            Ticket Booked!
                        </h2>
                        <p style={{ fontFamily: 'var(--font-mono)', color: 'rgba(255,255,255,0.5)', fontSize: '0.8rem', marginBottom: '1rem' }}>
                            You've registered for <strong style={{ color: '#f5e642' }}>{bookingSuccess.title}</strong>
                        </p>
                        <button className="admin-btn primary" onClick={() => setBookingSuccess(null)}
                            style={{ padding: '0.6rem 2rem' }}>
                            Got It
                        </button>
                    </div>
                </div>
            )}

            {/* ═══ SIDEBAR ═══ */}
            <aside className="admin-sidebar">
                <div className="admin-sidebar-header">
                    <div className="admin-logo">
                        <div className="admin-logo-dot" />
                        Admin Panel
                    </div>
                    <div className="admin-sidebar-role"> Signed in as {user.name}</div>
                </div>
                <nav className="admin-nav">
                    {navItems.map(item => (
                        <button
                            key={item.id}
                            className={`admin-nav-item ${activeTab === item.id ? 'active' : ''}`}
                            onClick={() => setActiveTab(item.id)}
                        >
                            <item.icon size={16} />
                            {item.label}
                        </button>
                    ))}
                    <div className="admin-nav-divider" />
                    <button className="admin-nav-item" onClick={() => navigate('/')}>
                        <ChevronRight size={16} />
                        Back to Site
                    </button>
                </nav>
            </aside>

            {/* ═══ MAIN ═══ */}
            <main className="admin-main">

                {/* ══════ OVERVIEW / ANALYTICS ══════ */}
                {activeTab === 'overview' && (
                    <>
                        <div className="admin-page-header">
                            <h1 className="admin-page-title">ANALYTICS</h1>
                            <p className="admin-page-subtitle">System overview & performance metrics</p>
                        </div>

                        {loading || !stats ? (
                            <div className="admin-loading">⟳ Loading analytics data...</div>
                        ) : (
                            <>

                                <div className="admin-stats-grid">
                                    <div className="admin-stat-card admin-glass">
                                        <div className="admin-stat-icon"><Users size={18} /></div>
                                        <div className="admin-stat-value">{stats.totalUsers}</div>
                                        <div className="admin-stat-label">Total Users</div>
                                        <div className="admin-stat-change up"><ArrowUpRight size={12} /> +{stats.recentSignups} this week</div>
                                    </div>
                                    <div className="admin-stat-card admin-glass">
                                        <div className="admin-stat-icon blue"><CalendarDays size={18} /></div>
                                        <div className="admin-stat-value">{stats.totalEvents}</div>
                                        <div className="admin-stat-label">Total Events</div>
                                    </div>
                                    <div className="admin-stat-card admin-glass">
                                        <div className="admin-stat-icon green"><Ticket size={18} /></div>
                                        <div className="admin-stat-value">{stats.totalBookings}</div>
                                        <div className="admin-stat-label">Total Bookings</div>
                                    </div>
                                    <div className="admin-stat-card admin-glass">
                                        <div className="admin-stat-icon pink"><DollarSign size={18} /></div>
                                        <div className="admin-stat-value">₹{(stats?.totalRevenue || 0).toLocaleString('en-IN')}</div>
                                        <div className="admin-stat-label">Total Revenue</div>
                                    </div>
                                    <div className="admin-stat-card admin-glass">
                                        <div className="admin-stat-icon orange"><ShieldCheck size={18} /></div>
                                        <div className="admin-stat-value">{stats.totalOrganizers}</div>
                                        <div className="admin-stat-label">Organizers</div>
                                    </div>
                                    <div className="admin-stat-card admin-glass">
                                        <div className="admin-stat-icon purple"><Activity size={18} /></div>
                                        <div className="admin-stat-value">{stats.totalAttendees}</div>
                                        <div className="admin-stat-label">Attendees</div>
                                    </div>
                                </div>
                                <div className="admin-charts-grid">
                                    <div className="admin-chart-panel admin-glass">
                                        <div className="admin-chart-title">
                                            <span><BarChart3 size={14} /> Monthly Revenue & Bookings</span>
                                        </div>
                                        <ResponsiveContainer width="100%" height={280}>
                                            <AreaChart data={stats?.monthlyData || []}>
                                                <defs>
                                                    <linearGradient id="gradRevenue" x1="0" y1="0" x2="0" y2="1">
                                                        <stop offset="0%" stopColor="#f5e642" stopOpacity={0.3} />
                                                        <stop offset="100%" stopColor="#f5e642" stopOpacity={0} />
                                                    </linearGradient>
                                                    <linearGradient id="gradBookings" x1="0" y1="0" x2="0" y2="1">
                                                        <stop offset="0%" stopColor="#60a5fa" stopOpacity={0.3} />
                                                        <stop offset="100%" stopColor="#60a5fa" stopOpacity={0} />
                                                    </linearGradient>
                                                </defs>
                                                <CartesianGrid strokeDasharray="3 3" />
                                                <XAxis dataKey="month" />
                                                <YAxis yAxisId="rev" orientation="left" />
                                                <YAxis yAxisId="book" orientation="right" />
                                                <Tooltip content={<CustomTooltip />} />
                                                <Area yAxisId="rev" type="monotone" dataKey="revenue" stroke="#f5e642" fill="url(#gradRevenue)" strokeWidth={2} name="Revenue" />
                                                <Area yAxisId="book" type="monotone" dataKey="bookings" stroke="#60a5fa" fill="url(#gradBookings)" strokeWidth={2} name="Bookings" />
                                            </AreaChart>
                                        </ResponsiveContainer>
                                    </div>


                                    <div className="admin-chart-panel admin-glass">
                                        <div className="admin-chart-title">
                                            <span><PieIcon size={14} /> Events by Category</span>
                                        </div>
                                        <ResponsiveContainer width="100%" height={320}>
                                            <PieChart>
                                                <Pie data={stats?.categoryData || []} dataKey="events" nameKey="name" cx="50%" cy="45%" outerRadius={90} innerRadius={45} strokeWidth={0} label={false} labelLine={false} >
                                                    {(stats?.categoryData || []).map((_, i) => (
                                                        <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                                                    ))}
                                                </Pie>
                                                <Tooltip content={<CustomTooltip />} />
                                                <Legend verticalAlign="bottom" height={48} iconType="circle" iconSize={10} wrapperStyle={{ fontSize: '0.75rem', fontFamily: 'var(--font-mono)' }} formatter={(value) => <span style={{ color: 'var(--text-primary)', fontWeight: 700, marginLeft: '4px' }}>{value}</span>} />
                                            </PieChart>
                                        </ResponsiveContainer>
                                    </div>
                                </div>

                                <div className="admin-chart-panel admin-glass" style={{ marginBottom: '2rem' }}>
                                    <div className="admin-chart-title">
                                        <span><Activity size={14} /> Daily User Signups (Last 7 Days)</span>
                                    </div>
                                    <ResponsiveContainer width="100%" height={220}>
                                        <BarChart data={stats?.dailyActivity || []}>
                                            <CartesianGrid strokeDasharray="3 3" />
                                            <XAxis dataKey="day" />
                                            <YAxis allowDecimals={false} />
                                            <Tooltip content={<CustomTooltip />} />
                                            <Bar dataKey="signups" fill="#f5e642" radius={[4, 4, 0, 0]} name="Signups" />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                            </>
                        )}
                    </>
                )}

                {/* ══════ MANAGE USERS ══════ */}
                {activeTab === 'users' && (
                    <>
                        <div className="admin-page-header">
                            <h1 className="admin-page-title">MANAGE USERS</h1>
                            <p className="admin-page-subtitle">// {users.length} registered users • Admins, Organizers & Attendees</p>
                        </div>

                        <div className="admin-toolbar">
                            <div className="admin-search-wrap">
                                <Search size={14} />
                                <input
                                    placeholder="Search users by name or email..."
                                    value={userSearch}
                                    onChange={(e) => setUserSearch(e.target.value)}
                                />
                            </div>
                            <select className="admin-select" value={userRoleFilter} onChange={(e) => setUserRoleFilter(e.target.value)}>
                                <option value="All">All Roles</option>
                                <option value="Admin">Admin</option>
                                <option value="Organizer">Organizer</option>
                                <option value="Attendee">Attendee</option>
                            </select>
                            <button className="admin-btn primary" onClick={() => handleExportCSV(
                                users.map(u => ({ Name: u.name, Email: u.email, Role: u.role, Joined: new Date(u.createdAt).toLocaleDateString() })),
                                'users-report'
                            )}>
                                <Download size={12} /> Export CSV
                            </button>
                        </div>

                        {filteredUsers.length === 0 ? (
                            <div className="admin-empty">
                                <Users size={48} />
                                <h3>No Users Found</h3>
                                <p>No users match your search criteria</p>
                            </div>
                        ) : (
                            <div className="admin-table-wrap admin-glass">
                                <table className="admin-table">
                                    <thead>
                                        <tr>
                                            <th>User</th>
                                            <th>Email</th>
                                            <th>Role</th>
                                            <th>Joined</th>
                                            <th>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {filteredUsers.map(u => (
                                            <tr key={u._id}>
                                                <td style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{u.name}</td>
                                                <td style={{ fontFamily: 'var(--font-mono)', fontSize: '0.78rem' }}>{u.email}</td>
                                                <td>
                                                    <span className={`admin-badge ${u.role}`}>
                                                        {u.role === 'admin' && <Shield size={10} />}
                                                        {u.role === 'organizer' && <ShieldCheck size={10} />}
                                                        {u.role}
                                                    </span>
                                                </td>
                                                <td style={{ fontFamily: 'var(--font-mono)', fontSize: '0.78rem' }}>
                                                    {new Date(u.createdAt).toLocaleDateString('en-IN')}
                                                </td>
                                                <td>
                                                    <div className="admin-btn-group">
                                                        {u.role === 'attendee' && (
                                                            <button className="admin-btn success" onClick={() => handleRoleChange(u._id, 'organizer')}>
                                                                <UserCheck size={12} /> Make Organizer
                                                            </button>
                                                        )}
                                                        {u.role === 'organizer' && (
                                                            <button className="admin-btn" onClick={() => handleRoleChange(u._id, 'attendee')}>
                                                                <UserX size={12} /> Revoke
                                                            </button>
                                                        )}
                                                        {u._id !== user._id && (
                                                            <button className="admin-btn danger" onClick={() => handleDeleteUser(u._id)}>
                                                                <Trash2 size={12} /> Delete
                                                            </button>
                                                        )}
                                                        {u._id === user._id && (
                                                            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.65rem', color: 'var(--text-secondary)' }}>
                                                                (You)
                                                            </span>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </>
                )}

                {/* ══════ MANAGE EVENTS (Create / Edit / Delete) ══════ */}
                {activeTab === 'events' && (
                    <>
                        <div className="admin-page-header">
                            <h1 className="admin-page-title">MANAGE EVENTS</h1>
                            <p className="admin-page-subtitle">// {events.length} total events • Create, Edit & Delete</p>
                        </div>

                        <div className="admin-toolbar">
                            <div className="admin-search-wrap">
                                <Search size={14} />
                                <input
                                    placeholder="Search events..."
                                    value={eventSearch}
                                    onChange={(e) => setEventSearch(e.target.value)}
                                />
                            </div>
                            <button className="admin-btn primary" onClick={openCreateForm}>
                                <Plus size={12} /> Create Event
                            </button>
                            <button className="admin-btn" onClick={() => handleExportCSV(
                                events.map(e => ({
                                    Title: e.title, Category: e.category, Date: new Date(e.date).toLocaleDateString(),
                                    Location: e.location, Price: e.price, Attendees: e.attendees?.length || 0,
                                })),
                                'events-report'
                            )}>
                                <Download size={12} /> Export CSV
                            </button>
                        </div>

                        {/* Create / Edit Form */}
                        {(showCreateForm || editingEvent) && renderEventForm()}

                        <div className="admin-table-wrap admin-glass">
                            <table className="admin-table">
                                <thead>
                                    <tr>
                                        <th>Event</th>
                                        <th>Category</th>
                                        <th>Date</th>
                                        <th>Location</th>
                                        <th>Price</th>
                                        <th>Attendees</th>
                                        <th>Revenue</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredEvents.map(e => (
                                        <tr key={e._id} style={editingEvent === e._id ? { background: 'var(--accent-yellow)' } : {}}>
                                            <td style={{ fontWeight: 700, color: 'var(--text-primary)', maxWidth: '200px' }}>
                                                <div style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                                    {e.title}
                                                </div>
                                            </td>
                                            <td>
                                                <span className="admin-badge attendee">{e.category}</span>
                                            </td>
                                            <td style={{ fontFamily: 'var(--font-mono)', fontSize: '0.78rem' }}>
                                                {new Date(e.date).toLocaleDateString('en-IN')}
                                            </td>
                                            <td style={{ fontSize: '0.8rem' }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                                                    <MapPin size={11} style={{ color: 'var(--text-secondary)' }} /> {e.location}
                                                </div>
                                            </td>
                                            <td style={{ fontWeight: 700, color: 'var(--text-primary)' }}>₹{e.price?.toLocaleString('en-IN')}</td>
                                            <td style={{ fontWeight: 700 }}>{e.attendees?.length || 0}</td>
                                            <td style={{ fontWeight: 700, color: 'var(--text-primary)' }}>
                                                ₹{((e.price || 0) * (e.attendees?.length || 0)).toLocaleString('en-IN')}
                                            </td>
                                            <td>
                                                <div className="admin-btn-group">
                                                    <Link to={`/events/${e._id}`} className="admin-btn">
                                                        <Eye size={12} />
                                                    </Link>
                                                    <button className="admin-btn success" onClick={() => openEditForm(e)}>
                                                        <Edit3 size={12} /> Edit
                                                    </button>
                                                    <button className="admin-btn danger" onClick={() => handleDeleteEvent(e._id)}>
                                                        <Trash2 size={12} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </>
                )}

                {/* ══════ BROWSE EVENTS (Admin Book Tickets) ══════ */}
                {activeTab === 'browse' && (
                    <>
                        <div className="admin-page-header">
                            <h1 className="admin-page-title">BROWSE EVENTS</h1>
                            <p className="admin-page-subtitle">// Browse all events & book tickets as admin</p>
                        </div>

                        <div className="admin-toolbar">
                            <div className="admin-search-wrap">
                                <Search size={14} />
                                <input
                                    placeholder="Search events..."
                                    value={browseSearch}
                                    onChange={(e) => setBrowseSearch(e.target.value)}
                                />
                            </div>
                            <select className="admin-select" value={browseCategory} onChange={(e) => setBrowseCategory(e.target.value)}>
                                <option value="All">All Categories</option>
                                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                            </select>
                        </div>

                        {browseEvents.length === 0 ? (
                            <div className="admin-empty">
                                <Globe size={48} />
                                <h3>No Events Found</h3>
                                <p>Try a different search or category</p>
                            </div>
                        ) : (
                            <div className="admin-browse-grid">
                                {browseEvents.map(event => {
                                    const booked = isRegistered(event);
                                    const isPast = new Date(event.date) < new Date();
                                    return (
                                        <div key={event._id} className="admin-browse-card admin-glass">
                                            {event.image && (
                                                <div className="admin-browse-img">
                                                    <img src={event.image} alt={event.title}
                                                        onError={(e) => { e.target.style.display = 'none'; }} />
                                                </div>
                                            )}
                                            <div className="admin-browse-body">
                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem' }}>
                                                    <h3 className="admin-browse-title">{event.title}</h3>
                                                    <span className="admin-badge attendee" style={{ flexShrink: 0 }}>{event.category}</span>
                                                </div>

                                                <p className="admin-browse-desc">
                                                    {event.description?.slice(0, 120)}{event.description?.length > 120 ? '...' : ''}
                                                </p>

                                                <div className="admin-browse-meta">
                                                    <span><CalendarDays size={12} /> {new Date(event.date).toLocaleDateString('en-IN')}</span>
                                                    {event.time && <span><Clock size={12} /> {event.time}</span>}
                                                    <span><MapPin size={12} /> {event.location}</span>
                                                </div>

                                                <div className="admin-browse-footer">
                                                    <div>
                                                        <span style={{ fontSize: '1.3rem', fontWeight: 900, color: 'var(--text-primary)' }}>
                                                            ₹{event.price?.toLocaleString('en-IN')}
                                                        </span>
                                                        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.65rem', color: 'var(--text-secondary)', marginLeft: '0.5rem' }}>
                                                            {event.attendees?.length || 0} booked
                                                        </span>
                                                    </div>

                                                    <div className="admin-btn-group">
                                                        <Link to={`/events/${event._id}`} className="admin-btn">
                                                            <Eye size={12} /> View
                                                        </Link>
                                                        {booked ? (
                                                            <span className="admin-badge" style={{ background: '#dcfce7', color: '#166534', borderColor: '#86efac', border: 'var(--border-thin)' }}>
                                                                <CheckCircle size={10} /> Booked
                                                            </span>
                                                        ) : isPast ? (
                                                            <span className="admin-badge" style={{ background: '#f3f4f6', color: '#374151', border: 'var(--border-thin)' }}>
                                                                Past Event
                                                            </span>
                                                        ) : (
                                                            <button
                                                                className="admin-btn primary"
                                                                onClick={() => handleBookTicket(event)}
                                                                disabled={bookingInProgress === event._id}
                                                            >
                                                                <Ticket size={12} />
                                                                {bookingInProgress === event._id ? 'Booking...' : 'Book Ticket'}
                                                            </button>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </>
                )}

                {/* ══════ MANAGE BOOKINGS ══════ */}
                {activeTab === 'bookings' && (
                    <>
                        <div className="admin-page-header">
                            <h1 className="admin-page-title">ALL BOOKINGS</h1>
                            <p className="admin-page-subtitle">// {bookings.length} total bookings across all events</p>
                        </div>

                        <div className="admin-toolbar">
                            <div className="admin-search-wrap">
                                <Search size={14} />
                                <input
                                    placeholder="Search by event or attendee..."
                                    value={bookingSearch}
                                    onChange={(e) => setBookingSearch(e.target.value)}
                                />
                            </div>
                            <button className="admin-btn primary" onClick={() => handleExportCSV(
                                bookings.map(b => ({
                                    Event: b.event?.title, Attendee: b.attendee?.name, Email: b.attendee?.email,
                                    Amount: b.price, Date: new Date(b.event?.date).toLocaleDateString(),
                                })),
                                'bookings-report'
                            )}>
                                <Download size={12} /> Export CSV
                            </button>
                        </div>

                        {filteredBookings.length === 0 ? (
                            <div className="admin-empty">
                                <Ticket size={48} />
                                <h3>No Bookings Found</h3>
                                <p>No bookings match your search criteria</p>
                            </div>
                        ) : (
                            <div className="admin-table-wrap admin-glass">
                                <table className="admin-table">
                                    <thead>
                                        <tr>
                                            <th>Booking ID</th>
                                            <th>Event</th>
                                            <th>Attendee</th>
                                            <th>Price</th>
                                            <th>Event Date</th>
                                            <th>Category</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {filteredBookings.map(b => (
                                            <tr key={b._id}>
                                                <td style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem', color: 'var(--text-secondary)' }}>
                                                    {b._id.slice(0, 12)}...
                                                </td>
                                                <td style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{b.event?.title}</td>
                                                <td>
                                                    <div style={{ fontWeight: 700 }}>{b.attendee?.name}</div>
                                                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.68rem', color: 'var(--text-secondary)' }}>
                                                        {b.attendee?.email}
                                                    </div>
                                                </td>
                                                <td style={{ fontWeight: 700, color: 'var(--text-primary)' }}>₹{b.price?.toLocaleString('en-IN')}</td>
                                                <td style={{ fontFamily: 'var(--font-mono)', fontSize: '0.78rem' }}>
                                                    {new Date(b.event?.date).toLocaleDateString('en-IN')}
                                                </td>
                                                <td><span className="admin-badge attendee">{b.event?.category}</span></td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </>
                )}

                {/* ══════ REVENUE ANALYTICS ══════ */}
                {activeTab === 'revenue' && (
                    <div className="revenue-dashboard-wrapper">
                        <div className="revenue-header">
                            <div className="revenue-title-group">
                                <h1 className="revenue-main-title">Revenue Hub</h1>
                                <p className="revenue-subtitle">Financial performance & insights</p>
                            </div>
                            <button className="revenue-export-btn" onClick={() => handleExportCSV(
                                stats?.monthlyData?.map(m => ({ Month: m.month, Revenue: m.revenue, Bookings: m.bookings, Events: m.events })) || [],
                                'revenue-report'
                            )}>
                                <Download size={16} /> Export Report
                            </button>
                        </div>

                        {loading || !stats ? (
                            <div className="admin-loading" style={{ color: '#EA6A1E' }}>⟳ Loading revenue data...</div>
                        ) : (
                            <>
                                <div className="revenue-stats-container">
                                    <div className="rev-stat-card gold">
                                        <div className="rev-stat-icon-wrapper"><DollarSign size={28} /></div>
                                        <div className="rev-stat-value">₹{(stats?.totalRevenue || 0).toLocaleString('en-IN')}</div>
                                        <div className="rev-stat-label">Total Revenue</div>
                                    </div>
                                    <div className="rev-stat-card orange">
                                        <div className="rev-stat-icon-wrapper"><TrendingUp size={28} /></div>
                                        <div className="rev-stat-value">
                                            ₹{stats.totalBookings > 0 ? Math.round(stats.totalRevenue / stats.totalBookings).toLocaleString('en-IN') : 0}
                                        </div>
                                        <div className="rev-stat-label">Avg / Booking</div>
                                    </div>
                                    <div className="rev-stat-card white-gold">
                                        <div className="rev-stat-icon-wrapper"><Ticket size={28} /></div>
                                        <div className="rev-stat-value">{stats.totalBookings}</div>
                                        <div className="rev-stat-label">Total Transactions</div>
                                    </div>
                                </div>

                                <div className="revenue-charts-wrapper">
                                    <div className="rev-chart-box">
                                        <div className="rev-chart-header">
                                            <div className="rev-chart-title">
                                                <TrendingUp size={18} /> Revenue Trend (6 Months)
                                            </div>
                                        </div>
                                        <ResponsiveContainer width="100%" height={320}>
                                            <AreaChart data={stats.monthlyData}>
                                                <defs>
                                                    <linearGradient id="gradRevLine" x1="0" y1="0" x2="0" y2="1">
                                                        <stop offset="0%" stopColor="#EA6A1E" stopOpacity={0.4} />
                                                        <stop offset="100%" stopColor="#EA6A1E" stopOpacity={0} />
                                                    </linearGradient>
                                                </defs>
                                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(234, 106, 30, 0.1)" />
                                                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{fill: '#666'}} dy={10} />
                                                <YAxis axisLine={false} tickLine={false} tick={{fill: '#666'}} dx={-10} />
                                                <Tooltip content={<CustomTooltip />} cursor={{ stroke: 'rgba(234, 106, 30, 0.2)', strokeWidth: 2 }} />
                                                <Area type="monotone" dataKey="revenue" stroke="#EA6A1E" strokeWidth={4} fill="url(#gradRevLine)" activeDot={{ r: 8, fill: '#fff', stroke: '#EA6A1E' }} name="Revenue" />
                                            </AreaChart>
                                        </ResponsiveContainer>
                                    </div>

                                    {/* Revenue by Category Bar Chart */}
                                    <div className="rev-chart-box">
                                        <div className="rev-chart-header">
                                            <div className="rev-chart-title">
                                                <BarChart3 size={18} /> Revenue by Category
                                            </div>
                                        </div>
                                        <ResponsiveContainer width="100%" height={320}>
                                            <BarChart data={stats.categoryData} barSize={40}>
                                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(234, 106, 30, 0.1)" />
                                                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#666'}} dy={10} />
                                                <YAxis axisLine={false} tickLine={false} tick={{fill: '#666'}} dx={-10} />
                                                <Tooltip content={<CustomTooltip />} cursor={{fill: 'rgba(234, 106, 30, 0.05)'}} />
                                                <Bar dataKey="revenue" radius={[6, 6, 0, 0]} name="Revenue">
                                                    {stats.categoryData.map((_, i) => (
                                                        <Cell key={i} fill={i % 2 === 0 ? '#EA6A1E' : '#FFD700'} />
                                                    ))}
                                                </Bar>
                                            </BarChart>
                                        </ResponsiveContainer>
                                    </div>
                                </div>
                            </>
                        )}
                    </div>
                )}

                {/* ══════ TICKET OFFERS ══════ */}
                {activeTab === 'offers' && (
                    <>
                        <div className="admin-page-header">
                            <h1 className="admin-page-title">PROMO CODES</h1>
                            <p className="admin-page-subtitle">// {offers.length} global promo codes across all organizers</p>
                        </div>

                        <div className="admin-toolbar">
                            <button className="admin-btn primary" onClick={() => {
                                setShowCreateOfferForm(v => !v);
                                setAdminOfferForm({ code: '', discountPercentage: '', eventId: events[0]?._id || '' });
                                setAdminOfferError('');
                            }}>
                                <Plus size={12} /> {showCreateOfferForm ? 'Cancel' : 'New Promo Code'}
                            </button>
                        </div>

                        {showCreateOfferForm && (
                            <div className="admin-glass" style={{ padding: '1.5rem', marginBottom: '1.5rem', borderRadius: '4px' }}>
                                <h3 style={{ fontFamily: 'var(--font-mono)', fontSize: '0.85rem', fontWeight: 700, textTransform: 'uppercase', color: '#f5e642', marginBottom: '1.25rem' }}>
                                    <Tag size={14} style={{ marginRight: '0.5rem' }} /> Create New Promo Code
                                </h3>

                                {adminOfferError && (
                                    <div style={{ background: '#fef2f2', border: '1px solid #fca5a5', color: '#dc2626', padding: '0.75rem', marginBottom: '1rem', fontSize: '0.85rem', borderRadius: '4px' }}>
                                        {adminOfferError}
                                    </div>
                                )}

                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                    <div style={{ gridColumn: '1 / -1' }}>
                                        <label className="admin-form-label">Select Event *</label>
                                        <select
                                            className="admin-form-input"
                                            value={adminOfferForm.eventId}
                                            onChange={e => setAdminOfferForm(f => ({ ...f, eventId: e.target.value }))}
                                        >
                                            {events.map(evt => (
                                                <option key={evt._id} value={evt._id}>{evt.title}</option>
                                            ))}
                                        </select>
                                    </div>

                                    <div>
                                        <label className="admin-form-label">Promo Code *</label>
                                        <input className="admin-form-input" type="text" placeholder="e.g. ADMIN50" value={adminOfferForm.code} onChange={e => setAdminOfferForm(f => ({ ...f, code: e.targetvalue.toUpperCase() }))} />
                                    </div>

                                    <div>
                                        <label className="admin-form-label">Discount % (1–100) *</label>
                                        <input className="admin-form-input" type="number" min="1" max="100" placeholder="e.g. 20" value={adminOfferForm.discountPercentage} onChange={e => setAdminOfferForm(f => ({ ...f, discountPercentage: Number(e.targetvalue) }))} />
                                    </div>
                                </div>

                                <div style={{ marginTop: '1.25rem', display: 'flex', gap: '0.75rem' }}>
                                    <button className="admin-btn primary" onClick={handleCreateAdminOffer} disabled={adminOfferLoading}
                                        style={{ padding: '0.6rem 1.5rem' }}>
                                        {adminOfferLoading ? '⧻ Creating...' : <><Plus size={12} /> Create Promo Code</>}
                                    </button>
                                    <button className="admin-btn" onClick={() => setShowCreateOfferForm(false)}
                                        style={{ padding: '0.6rem 1rem' }}>Cancel</button>
                                </div>
                            </div>
                        )}

                        {offers.length === 0 && !showCreateOfferForm ? (
                            <div className="admin-empty">
                                <Tag size={48} />
                                <h3>No Promo Codes Found</h3>
                                <p>No promo codes have been created yet. Click "New Promo Code" to create one.</p>
                            </div>
                        ) : offers.length > 0 && (
                            <div className="admin-table-wrap admin-glass">
                                <table className="admin-table">
                                    <thead>
                                        <tr>
                                            <th>Promo Code</th>
                                            <th>Discount</th>
                                            <th>Event</th>
                                            <th>Organizer</th>
                                            <th>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {offers.map(offer => (
                                            <tr key={offer._id}>
                                                <td>
                                                    <div style={{ fontWeight: 900, fontFamily: 'var(--font-mono)', fontSize: '1.1rem', letterSpacing: '2px', background: '#f5e642', display: 'inline-block', padding: '0.2rem 0.6rem', border: '2px solid #111', borderRadius: '4px', color: '#111' }}>
                                                        {offer.code}
                                                    </div>
                                                </td>
                                                <td>
                                                    <span style={{ fontWeight: 900, fontSize: '1.2rem', color: 'var(--accent-green)' }}>{offer.discountPercentage}% OFF</span>
                                                </td>
                                                <td style={{ fontWeight: 800 }}>{offer.event?.title}</td>
                                                <td style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem' }}>
                                                    {offer.organizer === user._id ? '(You — Admin)' : offer.organizer}
                                                </td>
                                                <td>
                                                    <button className="admin-btn danger" onClick={() => handleDeleteOffer(offer._id)}>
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

                {/* ══════ SETTINGS ══════ */}
                {activeTab === 'settings' && (
                    <>
                        <div className="admin-page-header">
                            <h1 className="admin-page-title">SETTINGS</h1>
                            <p className="admin-page-subtitle">// System configuration</p>
                        </div>

                        <div className="admin-settings-grid">
                            <div className="admin-settings-card admin-glass">
                                <h3><Bell size={14} /> Notifications</h3>
                                <div className="admin-setting-row">
                                    <div>
                                        <div className="admin-setting-label">Email Notifications</div>
                                        <div className="admin-setting-desc">Receive email alerts for new bookings and signups</div>
                                    </div>
                                    <div
                                        className={`admin-toggle ${settings.emailNotifications ? 'on' : ''}`}
                                        onClick={() => setSettings(s => ({ ...s, emailNotifications: !s.emailNotifications }))}
                                    />
                                </div>
                            </div>

                            <div className="admin-settings-card admin-glass">
                                <h3><ShieldCheck size={14} /> Approvals</h3>
                                <div className="admin-setting-row">
                                    <div>
                                        <div className="admin-setting-label">Auto-Approve Organizers</div>
                                        <div className="admin-setting-desc">Automatically approve new organizer registrations</div>
                                    </div>
                                    <div
                                        className={`admin-toggle ${settings.autoApprove ? 'on' : ''}`}
                                        onClick={() => setSettings(s => ({ ...s, autoApprove: !s.autoApprove }))}
                                    />
                                </div>
                            </div>

                            <div className="admin-settings-card admin-glass">
                                <h3><Palette size={14} /> Appearance</h3>
                                <div className="admin-setting-row">
                                    <div>
                                        <div className="admin-setting-label">Dark Mode</div>
                                        <div className="admin-setting-desc">Use dark theme for the admin panel</div>
                                    </div>
                                    <div
                                        className={`admin-toggle ${settings.darkMode ? 'on' : ''}`}
                                        onClick={() => setSettings(s => ({ ...s, darkMode: !s.darkMode }))}
                                    />
                                </div>
                            </div>

                            <div className="admin-settings-card admin-glass">
                                <h3><Settings size={14} /> System</h3>
                                <div className="admin-setting-row">
                                    <div>
                                        <div className="admin-setting-label">Maintenance Mode</div>
                                        <div className="admin-setting-desc">Take the site offline for maintenance</div>
                                    </div>
                                    <div
                                        className={`admin-toggle ${settings.maintenanceMode ? 'on' : ''}`}
                                        onClick={() => setSettings(s => ({ ...s, maintenanceMode: !s.maintenanceMode }))}
                                    />
                                </div>
                                <div className="admin-setting-row">
                                    <div>
                                        <div className="admin-setting-label">Refresh Data</div>
                                        <div className="admin-setting-desc">Re-fetch all dashboard data from the server</div>
                                    </div>
                                    <button className="admin-btn" onClick={async () => {
                                        setLoading(true);
                                        await Promise.all([loadStats(), loadUsers(), loadBookings(), fetchEvents()]);
                                        setLoading(false);
                                    }}>
                                        <RefreshCw size={12} /> Refresh
                                    </button>
                                </div>
                            </div>
                        </div>
                    </>
                )}

            </main>
        </div>
    );
};

export default AdminDashboard;
