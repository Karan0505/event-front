import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Bell, Check, Trash2, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../api';
import './NotificationsDropdown.css';

const NotificationsDropdown = () => {
    const { user, logout } = useAuth();
    const [notifications, setNotifications] = useState([]);
    const [isOpen, setIsOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const dropdownRef = useRef(null);

    const handleAuthError = useCallback((requestError) => {
        if (requestError.status === 401) {
            logout();
            setNotifications([]);
        } else {
            setError('Notifications are unavailable right now.');
        }
    }, [logout]);

    const fetchNotifications = useCallback(async () => {
        if (!user) {
            setNotifications([]);
            return;
        }

        if (!api.hasValidToken()) {
            logout();
            setNotifications([]);
            return;
        }

        try {
            setLoading(true);
            setError('');
            const data = await api.getNotifications();
            setNotifications(data);
        } catch (error) {
            handleAuthError(error);
        } finally {
            setLoading(false);
        }
    }, [handleAuthError, logout, user]);

    useEffect(() => {
        if (!isOpen) return;

        fetchNotifications();

        // Poll only while the dropdown is open so backend outages do not spam every page load.
        const interval = setInterval(fetchNotifications, 30000);
        return () => clearInterval(interval);
    }, [fetchNotifications, isOpen]);

    // Close dropdown when typing outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const markAsRead = async (id) => {
        try {
            await api.markNotificationAsRead(id);
            setNotifications(prev => prev.map(n => n._id === id ? { ...n, isRead: true } : n));
        } catch (error) {
            handleAuthError(error);
        }
    };

    const markAllAsRead = async () => {
        try {
            await api.markAllNotificationsAsRead();
            setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
        } catch (error) {
            handleAuthError(error);
        }
    };

    const deleteNotification = async (id, e) => {
        e.stopPropagation();
        try {
            await api.deleteNotification(id);
            setNotifications(prev => prev.filter(n => n._id !== id));
        } catch (error) {
            handleAuthError(error);
        }
    };

    const unreadCount = notifications.filter(n => !n.isRead).length;

    return (
        <div className="notifications-wrapper" ref={dropdownRef}>
            <button
                className="notifications-bell"
                onClick={() => setIsOpen(!isOpen)}
                aria-label="Notifications"
            >
                <Bell size={20} />
                {unreadCount > 0 && <span className="notifications-badge">{unreadCount}</span>}
            </button>

            {isOpen && (
                <div className="notifications-dropdown">
                    <div className="notifications-header">
                        <h3>Notifications</h3>
                        <div className="notifications-actions">
                            {unreadCount > 0 && (
                                <button onClick={markAllAsRead} className="mark-all-read" title="Mark all as read">
                                    <Check size={16} />
                                </button>
                            )}
                            <button onClick={() => setIsOpen(false)} className="close-dropdown">
                                <X size={16} />
                            </button>
                        </div>
                    </div>
                    
                    <div className="notifications-list">
                        {loading && notifications.length === 0 ? (
                            <div className="notifications-empty">Loading...</div>
                        ) : error ? (
                            <div className="notifications-empty">{error}</div>
                        ) : notifications.length === 0 ? (
                            <div className="notifications-empty">No notifications yet</div>
                        ) : (
                            notifications.map(notification => (
                                <div 
                                    key={notification._id} 
                                    className={`notification-item ${!notification.isRead ? 'unread' : ''}`}
                                    onClick={() => !notification.isRead && markAsRead(notification._id)}
                                >
                                    <div className="notification-content">
                                        <p>{notification.message}</p>
                                        <span className="notification-time">
                                            {new Date(notification.createdAt).toLocaleString()}
                                        </span>
                                    </div>
                                    <button 
                                        className="notification-delete" 
                                        onClick={(e) => deleteNotification(notification._id, e)}
                                        title="Delete"
                                    >
                                        <Trash2 size={14} />
                                    </button>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default NotificationsDropdown;
