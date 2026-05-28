import React, { useState } from 'react';
import { Send, MapPin, Phone, Mail } from 'lucide-react';
import './Contact.css';
import { API_BASE } from '../api';

const Contact = () => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        message: ''
    });

    const [isLoading, setIsLoading] = useState(false);
    const [statusMessage, setStatusMessage] = useState({ text: '', type: '' });

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setStatusMessage({ text: '', type: '' });

        try {
            const response = await fetch(`${API_BASE}/contact`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(formData)
            });

            const data = await response.json();

            if (response.ok) {
                setStatusMessage({ text: "Thanks for reaching out! We'll get back to you shortly.", type: 'success' });
                setFormData({ name: '', email: '', message: '' });
                // Clear success message after 5 seconds
                setTimeout(() => setStatusMessage({ text: '', type: '' }), 5000);
            } else {
                setStatusMessage({ text: data.msg || "Failed to send message. Please try again later.", type: 'error' });
            }
        } catch (error) {
            console.error('Error sending message:', error);
            setStatusMessage({ text: "An error occurred. Please try again later.", type: 'error' });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="contact-page">
            <section className="contact-hero">
                <div className="shape-blue float-anim" style={{ left: '15%', top: '40%' }} />
                <div className="shape-dot" style={{ right: '20%', top: '25%' }} />

                <div className="container">
                    <h1 className="hero-title" style={{ fontSize: 'clamp(3rem, 8vw, 6rem)', marginBottom: '1rem' }}>
                        GET IN <span className="text-outline">TOUCH</span>
                    </h1>
                    <div className="hero-tagline" style={{ transform: 'rotate(1deg)' }}>
                        <p style={{ fontSize: '1.2rem', fontWeight: '800' }}>
                            We'd love to hear from you. Drop us a line below.
                        </p>
                    </div>
                </div>
            </section>

            <section className="container section">
                <div className="contact-grid">
                    {/* Contact Information */}
                    <div className="contact-info-card">
                        <div className="info-item">
                            <div className="info-icon">
                                <MapPin size={24} />
                            </div>
                            <div className="info-text">
                                <h3>Headquarters</h3>
                                <p>123 EventX Boulevard<br />Cyber City, TX 78901</p>
                                <p style={{ marginTop: '0.5rem', color: 'var(--accent-pink)' }}>[ Open for tours ]</p>
                            </div>
                        </div>

                        <div className="info-item">
                            <div className="info-icon">
                                <Phone size={24} />
                            </div>
                            <div className="info-text">
                                <h3>Call Us</h3>
                                <p>+1 (555) 123-4567<br />Mon-Fri, 9am - 6pm EST</p>
                            </div>
                        </div>

                        <div className="info-item">
                            <div className="info-icon">
                                <Mail size={24} />
                            </div>
                            <div className="info-text">
                                <h3>Email</h3>
                                <p>support@eventx.com<br />partnerships@eventx.com</p>
                            </div>
                        </div>
                    </div>

                    {/* Contact Form */}
                    <div className="contact-form-card">
                        <h2 style={{ fontSize: '2.5rem', fontWeight: 900, textTransform: 'uppercase', marginBottom: '2rem', borderBottom: 'var(--border-thick)', paddingBottom: '1rem' }}>
                            Send a Message
                        </h2>

                        <form className="contact-form" onSubmit={handleSubmit}>
                            <div className="form-group">
                                <label htmlFor="name">Full Name</label>
                                <input
                                    type="text" id="name" name="name" placeholder="JOHN DOE" value={formData.name} onChange={handleChange} required
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="email">Email Address</label>
                                <input
                                    type="email" id="email" name="email" placeholder="JOHN@EXAMPLE.COM" value={formData.email} onChange={handleChange} required
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="message">Message</label>
                                <textarea
                                    id="message" name="message" placeholder="HOW CAN WE HELP YOU?" value={formData.message}  onChange={handleChange} required 
                                />
                            </div>

                            {statusMessage.text && (
                                <div style={{ 
                                    padding: '10px', 
                                    marginBottom: '15px', 
                                    borderRadius: '4px', 
                                    textAlign: 'center',
                                    fontWeight: 'bold',
                                    backgroundColor: statusMessage.type === 'success' ? '#d4edda' : '#f8d7da',
                                    color: statusMessage.type === 'success' ? '#155724' : '#721c24',
                                    border: `1px solid ${statusMessage.type === 'success' ? '#c3e6cb' : '#f5c6cb'}`
                                }}>
                                    {statusMessage.text}
                                </div>
                            )}

                            <button type="submit" className="contact-submit-btn" disabled={isLoading} style={{ opacity: isLoading ? 0.7 : 1 }}>
                                {isLoading ? 'Sending...' : 'Send Message'} {!isLoading && <Send size={20} />}
                            </button>
                        </form>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default Contact;
