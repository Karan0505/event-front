import { createContext, useState, useEffect, useContext, useCallback, useMemo } from 'react';
import api from '../api';

const EventContext = createContext();

export const useEvents = () => useContext(EventContext);

export const EventProvider = ({ children }) => {
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);

    // Fetch all events from API on mount
    const fetchEvents = useCallback(async () => {
        try {
            const data = await api.getEvents();
            setEvents(Array.isArray(data) ? data : (data.events || []));
        } catch (error) {
            console.error('Failed to fetch events:', error.message);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchEvents();
    }, [fetchEvents]);

    const addEvent = useCallback(async (eventData) => {
        try {
            const newEvent = await api.createEvent(eventData);
            setEvents((prev) => [...prev, newEvent]);
            return { success: true, event: newEvent };
        } catch (error) {
            return { success: false, message: error.message };
        }
    }, []);

    const updateEvent = useCallback(async (id, eventData) => {
        try {
            const updated = await api.updateEvent(id, eventData);
            setEvents((prev) => prev.map((e) => (e._id === id ? updated : e)));
            return { success: true, event: updated };
        } catch (error) {
            return { success: false, message: error.message };
        }
    }, []);

    const deleteEvent = useCallback(async (id) => {
        try {
            await api.deleteEvent(id);
            setEvents((prev) => prev.filter((e) => e._id !== id));
            return { success: true };
        } catch (error) {
            return { success: false, message: error.message };
        }
    }, []);

    const registerForEvent = useCallback(async (eventId, quantity = 1, seats = []) => {
        try {
            const updatedEvent = await api.registerForEvent(eventId, quantity, seats);
            setEvents((prev) => prev.map((e) => (e._id === eventId ? updatedEvent : e)));
            return { success: true };
        } catch (error) {
            return { success: false, message: error.message };
        }
    }, []);

    const cancelRegistration = useCallback(async (eventId, quantity = 1) => {
        try {
            const updatedEvent = await api.cancelRegistration(eventId, quantity);
            setEvents((prev) => prev.map((e) => (e._id === eventId ? updatedEvent : e)));
            return { success: true };
        } catch (error) {
            return { success: false, message: error.message };
        }
    }, []);

    const rebookRegistration = useCallback(async (eventId, quantity = 1) => {
        try {
            const updatedEvent = await api.rebookRegistration(eventId, quantity);
            setEvents((prev) => prev.map((e) => (e._id === eventId ? updatedEvent : e)));
            return { success: true };
        } catch (error) {
            return { success: false, message: error.message };
        }
    }, []);

    const contextValue = useMemo(() => ({
        events,
        loading,
        addEvent,
        updateEvent,
        deleteEvent,
        registerForEvent,
        cancelRegistration,
        rebookRegistration,
        fetchEvents
    }), [events, loading, addEvent, updateEvent, deleteEvent, registerForEvent, cancelRegistration, rebookRegistration, fetchEvents]);

    return (
        <EventContext.Provider value={contextValue}>
            {children}
        </EventContext.Provider>
    );
};
