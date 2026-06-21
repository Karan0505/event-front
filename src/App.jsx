import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { EventProvider } from './context/EventContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import Events from './pages/Events';
import About from './pages/About';
import Contact from './pages/Contact';
import './index.css';

import Login from './pages/Login';
import Signup from './pages/Signup';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import EventDetails from './pages/EventDetails';

import { lazy, Suspense } from 'react';

const Organizer = lazy(() => import('./pages/Organizer'));
const UserDashboard = lazy(() => import('./pages/UserDashboard'));
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));
const DashboardSwitcher = lazy(() => import('./pages/DashboardSwitcher'));
const TicketShow = lazy(() => import('./pages/TicketShow'));

function App() {
  return (
    <Router>
      <AuthProvider>
        <EventProvider>
          <div className="app">
            <Navbar />
            <Suspense fallback={
              <div className="container section text-center">
                <p style={{ fontFamily: 'var(--font-mono)', textTransform: 'uppercase' }}>Loading page...</p>
              </div>
            }>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/about" element={<About />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/events" element={<Events />} />
                <Route path="/events/:id" element={<EventDetails />} />
                <Route path="/login" element={<Login />} />
                <Route path="/signup" element={<Signup />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />
                <Route path="/reset-password/:token" element={<ResetPassword />} />
                <Route path="/organizer" element={<Organizer />} />
                <Route path="/my-dashboard" element={<DashboardSwitcher />} />
                <Route path="/my-tickets" element={<UserDashboard />} />
                <Route path="/admin" element={<AdminDashboard />} />
                <Route path="/ticket/:id" element={<TicketShow />} />
              </Routes>
            </Suspense>
            <Footer />
          </div>
        </EventProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;

