export const API_BASE = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
    ? 'http://localhost:5000/api'
    : 'https://event-back-wo4f.onrender.com/api';
const TOKEN_KEY = 'token';

const getStoredToken = () => localStorage.getItem(TOKEN_KEY);
const setStoredToken = (token) => localStorage.setItem(TOKEN_KEY, token);
const clearStoredToken = () => localStorage.removeItem(TOKEN_KEY);

const createApiError = (message, status) => {
    const error = new Error(message || 'Request failed');
    error.status = status;
    return error;
};

const readJson = async (res) => {
    const text = await res.text();
    if (!text) return {};

    try {
        return JSON.parse(text);
    } catch {
        return {};
    }
};

const getJwtPayload = (token) => {
    const parts = token?.split('.');
    if (parts?.length !== 3) return null;

    try {
        const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
        const padded = base64.padEnd(base64.length + ((4 - base64.length % 4) % 4), '=');
        return JSON.parse(atob(padded));
    } catch {
        return null;
    }
};

const hasUsableToken = () => {
    const token = getStoredToken();
    const payload = getJwtPayload(token);

    if (!token || !payload || (payload.exp && Date.now() >= payload.exp * 1000)) {
        clearStoredToken();
        return false;
    }

    return true;
};

const requireAuthToken = () => {
    if (!hasUsableToken()) {
        throw createApiError('Please log in again.', 401);
    }
};

const api = {
    // Get stored token
    getToken: getStoredToken,
    setToken: setStoredToken,
    clearToken: clearStoredToken,
    hasValidToken: hasUsableToken,

    // Set auth header
    authHeader: () => {
        const token = getStoredToken();
        const headers = { 'Content-Type': 'application/json' };
        if (token) headers.Authorization = `Bearer ${token}`;
        return headers;
    },

    // ===== AUTH =====
    signup: async (name, email, password, role) => {
        const res = await fetch(`${API_BASE}/auth/signup`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, email, password, role }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.message);
        return data;
    },

    login: async (email, password) => {
        const res = await fetch(`${API_BASE}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.message);
        return data;
    },

    getMe: async () => {
        requireAuthToken();
        const res = await fetch(`${API_BASE}/auth/me`, {
            headers: api.authHeader(),
        });
        const data = await readJson(res);
        if (!res.ok) {
            if (res.status === 401) api.clearToken();
            throw createApiError(data.message || 'Failed to load your session.', res.status);
        }
        return data;
    },

    forgotPassword: async (email) => {
        const res = await fetch(`${API_BASE}/auth/forgotpassword`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.message);
        return data;
    },

    resetPassword: async (token, password) => {
        const res = await fetch(`${API_BASE}/auth/resetpassword/${token}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ password }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.message);
        return data;
    },

    // ===== EVENTS =====
    getEvents: async () => {
        const res = await fetch(`${API_BASE}/events`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.message);
        return data;
    },

    getEvent: async (id) => {
        const res = await fetch(`${API_BASE}/events/${id}`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.message);
        return data;
    },

    createEvent: async (eventData) => {
        const res = await fetch(`${API_BASE}/events`, {
            method: 'POST',
            headers: api.authHeader(),
            body: JSON.stringify(eventData),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.message);
        return data;
    },

    updateEvent: async (id, eventData) => {
        const res = await fetch(`${API_BASE}/events/${id}`, {
            method: 'PUT',
            headers: api.authHeader(),
            body: JSON.stringify(eventData),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.message);
        return data;
    },

    deleteEvent: async (id) => {
        const res = await fetch(`${API_BASE}/events/${id}`, {
            method: 'DELETE',
            headers: api.authHeader(),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.message);
        return data;
    },

    registerForEvent: async (id, quantity = 1, seats = []) => {
        const res = await fetch(`${API_BASE}/events/${id}/register`, {
            method: 'POST',
            headers: api.authHeader(),
            body: JSON.stringify({ quantity, seats }) // Added quantity and seats argument
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.message);
        return data;
    },

    cancelRegistration: async (id, quantity = 1) => {
        const res = await fetch(`${API_BASE}/events/${id}/cancel`, {
            method: 'POST',
            headers: api.authHeader(),
            body: JSON.stringify({ quantity })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.message);
        return data;
    },

    rebookRegistration: async (id, quantity = 1) => {
        const res = await fetch(`${API_BASE}/events/${id}/rebook`, {
            method: 'POST',
            headers: api.authHeader(),
            body: JSON.stringify({ quantity })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.message);
        return data;
    },

    // ===== PAYMENTS =====
    createPaymentOrder: async (amount) => {
        const res = await fetch(`${API_BASE}/payment/create-order`, {
            method: 'POST',
            headers: api.authHeader(),
            body: JSON.stringify({ amount })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || 'Failed to create order');
        return data;
    },

    verifyPayment: async (paymentData) => {
        const res = await fetch(`${API_BASE}/payment/verify`, {
            method: 'POST',
            headers: api.authHeader(),
            body: JSON.stringify(paymentData)
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || 'Payment verification failed');
        return data;
    },

    getMyEvents: async () => {
        const res = await fetch(`${API_BASE}/events/user/my-events`, {
            headers: api.authHeader(),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.message);
        return data;
    },

    getMyTickets: async () => {
        const res = await fetch(`${API_BASE}/events/user/my-tickets`, {
            headers: api.authHeader(),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.message);
        return data;
    },

    // ===== ADMIN =====
    getAdminStats: async () => {
        const res = await fetch(`${API_BASE}/admin/stats`, { headers: api.authHeader() });
        const data = await res.json();
        if (!res.ok) throw new Error(data.message);
        return data;
    },

    getAdminUsers: async () => {
        const res = await fetch(`${API_BASE}/admin/users`, { headers: api.authHeader() });
        const data = await res.json();
        if (!res.ok) throw new Error(data.message);
        return data;
    },

    updateUserRole: async (userId, role) => {
        const res = await fetch(`${API_BASE}/admin/users/${userId}/role`, {
            method: 'PUT',
            headers: api.authHeader(),
            body: JSON.stringify({ role }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.message);
        return data;
    },

    deleteUser: async (userId) => {
        const res = await fetch(`${API_BASE}/admin/users/${userId}`, {
            method: 'DELETE',
            headers: api.authHeader(),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.message);
        return data;
    },

    getAdminBookings: async () => {
        const res = await fetch(`${API_BASE}/admin/bookings`, { headers: api.authHeader() });
        const data = await res.json();
        if (!res.ok) throw new Error(data.message);
        return data;
    },

    // ===== ORGANIZER =====
    getOrganizerStats: async () => {
        const res = await fetch(`${API_BASE}/organizer/stats`, { headers: api.authHeader() });
        const data = await res.json();
        if (!res.ok) throw new Error(data.message);
        return data;
    },

    getOrganizerBookings: async () => {
        const res = await fetch(`${API_BASE}/organizer/my-bookings`, { headers: api.authHeader() });
        const data = await res.json();
        if (!res.ok) throw new Error(data.message);
        return data;
    },

    updateBookingStatus: async (eventId, attendeeId, status) => {
        const res = await fetch(`${API_BASE}/organizer/bookings/${eventId}/attendee/${attendeeId}/status`, {
            method: 'PUT',
            headers: api.authHeader(),
            body: JSON.stringify({ status })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.message);
        return data;
    },

    updateProfile: async (profileData) => {
        const res = await fetch(`${API_BASE}/organizer/profile`, {
            method: 'PUT',
            headers: api.authHeader(),
            body: JSON.stringify(profileData),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.message);
        return data;
    },

    // ===== OFFERS =====
    getOffers: async () => {
        const res = await fetch(`${API_BASE}/offers/organizer`, { headers: api.authHeader() });
        const data = await res.json();
        if (!res.ok) throw new Error(data.message);
        return data;
    },

    getEventOffers: async (eventId) => {
        const res = await fetch(`${API_BASE}/offers/event/${eventId}`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.message);
        return data;
    },

    createOffer: async (offerData) => {
        const res = await fetch(`${API_BASE}/offers`, {
            method: 'POST',
            headers: api.authHeader(),
            body: JSON.stringify(offerData),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.message);
        return data;
    },

    deleteOffer: async (id) => {
        const res = await fetch(`${API_BASE}/offers/${id}`, {
            method: 'DELETE',
            headers: api.authHeader(),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.message);
        return data;
    },

    validateOffer: async (code, eventId) => {
        const res = await fetch(`${API_BASE}/offers/validate`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ code, eventId }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.message);
        return data;
    },

    // ===== NOTIFICATIONS =====
    getNotifications: async () => {
        requireAuthToken();
        const res = await fetch(`${API_BASE}/notifications`, { headers: api.authHeader() });
        const data = await readJson(res);
        if (!res.ok) {
            if (res.status === 401) api.clearToken();
            throw createApiError(data.message || 'Failed to load notifications.', res.status);
        }
        return Array.isArray(data) ? data : data.notifications || [];
    },

    markNotificationAsRead: async (id) => {
        requireAuthToken();
        const res = await fetch(`${API_BASE}/notifications/${id}/read`, {
            method: 'PUT',
            headers: api.authHeader(),
        });
        const data = await readJson(res);
        if (!res.ok) {
            if (res.status === 401) api.clearToken();
            throw createApiError(data.message || 'Failed to mark notification as read.', res.status);
        }
        return data;
    },

    markAllNotificationsAsRead: async () => {
        requireAuthToken();
        const res = await fetch(`${API_BASE}/notifications/read-all`, {
            method: 'PUT',
            headers: api.authHeader(),
        });
        const data = await readJson(res);
        if (!res.ok) {
            if (res.status === 401) api.clearToken();
            throw createApiError(data.message || 'Failed to mark notifications as read.', res.status);
        }
        return data;
    },

    deleteNotification: async (id) => {
        requireAuthToken();
        const res = await fetch(`${API_BASE}/notifications/${id}`, {
            method: 'DELETE',
            headers: api.authHeader(),
        });
        const data = await readJson(res);
        if (!res.ok) {
            if (res.status === 401) api.clearToken();
            throw createApiError(data.message || 'Failed to delete notification.', res.status);
        }
        return data;
    },
};

export default api;
