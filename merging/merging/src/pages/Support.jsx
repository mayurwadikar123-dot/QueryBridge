
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Button from '../components/Button';
import Input from '../components/Input';
import { useAuth } from '../context/AuthContext';

const Support = () => {
    const { user } = useAuth();

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        role: '',
        designation: '',
        section: '',
        message: ''
    });

    const [status, setStatus] = useState('idle'); // idle, submitting, success

    // 🔹 Auto-fill user details from Auth Service
    useEffect(() => {
        if (user?.email) {
            const loadUserProfile = async () => {
                try {
                    const res = await fetch(`http://localhost:8081/auth/profile?email=${encodeURIComponent(user.email)}`);

                    if (res.ok) {
                        const userData = await res.json();
                        setFormData(prev => ({
                            ...prev,
                            name: userData.name || '',
                            email: userData.email || '',
                            role: userData.role || '',
                            designation: userData.designation || ''
                        }));
                    } else {
                        console.error('Failed to load user profile:', res.status);
                        // Fallback to session user
                        setFormData(prev => ({
                            ...prev,
                            name: user.name || '',
                            email: user.email || ''
                        }));
                    }
                } catch (err) {
                    console.error("Profile load error:", err);
                    // Fallback to session user
                    setFormData(prev => ({
                        ...prev,
                        name: user.name || '',
                        email: user.email || ''
                    }));
                }
            };

            loadUserProfile();
        }
    }, [user]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setStatus('submitting');

        try {
            const res = await fetch('http://localhost:8085/support', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    name: formData.name,
                    email: formData.email,
                    role: formData.role,
                    designation: formData.designation,
                    issue: formData.section,
                    description: formData.message
                })
            });

            if (res.ok) {
                const savedTicket = await res.json();
                console.log('✅ Support ticket created:', savedTicket);

                setStatus('success');
                // Clear only the problem fields, keep identity fields
                setFormData(prev => ({
                    ...prev,
                    section: '',
                    message: ''
                }));

                setTimeout(() => setStatus('idle'), 5000);
            } else {
                const errorText = await res.text();
                console.error('❌ Support submission failed:', res.status, errorText);
                alert('Failed to submit support request: ' + errorText);
                setStatus('idle');
            }
        } catch (error) {
            console.error("Support submit error:", error);
            alert("Failed to submit support request. Please try again.");
            setStatus('idle');
        }
    };

    const handleChange = (e) =>
        setFormData({ ...formData, [e.target.name]: e.target.value });

    return (
        <div className="container" style={{ padding: '3rem 1rem', maxWidth: '800px', margin: '0 auto' }}>
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="card"
            >
                <h1 style={{ marginBottom: '1rem', fontSize: '2rem' }}>
                    Support & Help
                </h1>

                <p style={{ marginBottom: '2rem', color: 'var(--color-text-muted)' }}>
                    Have a question or running into an issue? Drop us a message below.
                </p>

                {status === 'success' ? (
                    <div
                        className="fade-in"
                        style={{
                            padding: '2rem',
                            backgroundColor: 'rgba(34, 197, 94, 0.1)',
                            color: '#15803d',
                            borderRadius: 'var(--radius-md)',
                            textAlign: 'center',
                            border: '1px solid #15803d'
                        }}
                    >
                        <h3 style={{ marginBottom: '0.5rem', fontWeight: 'bold' }}>
                            Message Sent!
                        </h3>
                        <p style={{ fontWeight: 500 }}>
                            You will get the solution very soon.
                        </p>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit}>
                        {/* Identity Fields (Read-Only) */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
                            <Input
                                label="Name"
                                name="name"
                                value={formData.name}
                                readOnly
                                title="Auto-filled from profile"
                                style={{ opacity: 0.7, cursor: 'not-allowed' }}
                            />

                            <Input
                                label="Email"
                                name="email"
                                type="email"
                                value={formData.email}
                                readOnly
                                title="Auto-filled from profile"
                                style={{ opacity: 0.7, cursor: 'not-allowed' }}
                            />
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
                            <Input
                                label="Role"
                                name="role"
                                value={formData.role}
                                readOnly
                                style={{ opacity: 0.7, cursor: 'not-allowed' }}
                            />

                            <Input
                                label="Designation"
                                name="designation"
                                value={formData.designation}
                                readOnly
                                style={{ opacity: 0.7, cursor: 'not-allowed' }}
                            />
                        </div>

                        {/* Problem Fields (Editable) */}
                        <Input
                            label="Section / Page"
                            name="section"
                            value={formData.section}
                            onChange={handleChange}
                            placeholder="e.g., Login Page, Chat Room..."
                            required
                        />

                        <div style={{ marginBottom: '2rem' }}>
                            <label
                                style={{
                                    display: 'block',
                                    marginBottom: '0.5rem',
                                    fontWeight: 500,
                                    color: 'var(--color-text-muted)'
                                }}
                            >
                                Message / Problem
                            </label>

                            <textarea
                                name="message"
                                className="input-field"
                                rows="5"
                                placeholder="Describe your issue..."
                                value={formData.message}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <Button type="submit" disabled={status === 'submitting'}>
                            {status === 'submitting' ? 'Sending...' : 'Submit Request'}
                        </Button>
                    </form>
                )}
            </motion.div>
        </div>
    );
};

export default Support;
