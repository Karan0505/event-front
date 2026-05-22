import React from 'react';
import { useAuth } from '../context/AuthContext';
import { Navigate } from 'react-router-dom';
import Organizer from './Organizer';
import AdminDashboard from './AdminDashboard';
import UserDashboard from './UserDashboard';

class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, error: null };
    }
    static getDerivedStateFromError(error) {
        return { hasError: true, error };
    }
    render() {
        if (this.state.hasError) {
            return (
                <div style={{ padding: '2rem', background: '#ffebee', color: '#990000', border: '2px solid red' }}>
                    <h2>Dashboard Crashed!</h2>
                    <pre style={{ whiteSpace: 'pre-wrap' }}>{this.state.error?.toString()}</pre>
                    <pre>{this.state.error?.stack}</pre>
                </div>
            );
        }
        return this.props.children;
    }
}

const DashboardSwitcher = () => {
    const { user, loading } = useAuth();

    if (loading) {
        return (
            <div className="container section text-center">
                <p style={{ fontFamily: 'var(--font-mono)', textTransform: 'uppercase' }}>Loading dashboard...</p>
            </div>
        );
    }

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    const role = user.role?.toLowerCase();

    return (
        <ErrorBoundary>
            {role === 'admin' && <AdminDashboard />}
            {role === 'organizer' && <Organizer />}
            {role !== 'admin' && role !== 'organizer' && <UserDashboard />}
        </ErrorBoundary>
    );
};

export default DashboardSwitcher;
