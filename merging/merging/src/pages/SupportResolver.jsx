
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle, Clock } from 'lucide-react';

const SupportResolver = () => {
    const [tickets, setTickets] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadTickets();
    }, []);

    const loadTickets = async () => {
        try {
            const token = localStorage.getItem('jwt-token');
            const res = await fetch('http://localhost:8086/admin/support', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (res.ok) {
                const data = await res.json();
                // Sort by newest first and filter unresolved
                const unresolved = data.filter(t => !t.resolved);
                const sorted = unresolved.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
                setTickets(sorted);
            } else {
                console.error('Failed to load support tickets:', res.status);
                setTickets([]);
            }
        } catch (err) {
            console.error('Error loading support tickets:', err);
            setTickets([]);
        } finally {
            setLoading(false);
        }
    };

    const handleResolve = async (ticketId) => {
        if (!window.confirm("Mark this ticket as resolved?")) return;

        try {
            const token = localStorage.getItem('jwt-token');
            const res = await fetch(`http://localhost:8086/admin/support/${ticketId}/resolve`, {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (res.ok) {
                // Remove from UI
                setTickets(prevTickets => prevTickets.filter(t => t.id !== ticketId));
                alert("Ticket marked as resolved.");
            } else {
                const errorText = await res.text();
                console.error('Failed to resolve ticket:', res.status, errorText);
                alert(`Failed to resolve ticket: ${res.status}`);
            }
        } catch (err) {
            console.error("Error resolving ticket:", err);
            alert("Failed to resolve ticket: " + err.message);
        }
    };

    return (
        <div className="container" style={{ padding: '2rem', maxWidth: '1000px', margin: '0 auto' }}>
            <h1 style={{ marginBottom: '2rem', fontSize: '1.75rem', fontWeight: 700 }}>
                Support Tickets
            </h1>

            {loading ? (
                <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--color-text-muted)' }}>
                    <p>Loading tickets...</p>
                </div>
            ) : tickets.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--color-text-muted)' }}>
                    <CheckCircle size={48} style={{ marginBottom: '1rem', opacity: 0.5 }} />
                    <p>All clear! No pending support tickets.</p>
                </div>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    {tickets.map(ticket => (
                        <motion.div
                            key={ticket.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="card"
                            style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}
                        >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                <div>
                                    <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700 }}>{ticket.issue} Issue</h3>
                                    <div style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)', marginTop: '0.25rem' }}>
                                        from <span style={{ fontWeight: 600, color: 'var(--color-text-main)' }}>{ticket.name}</span> ({ticket.role})
                                    </div>
                                </div>
                                <div style={{ textAlign: 'right' }}>
                                    <span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', display: 'flex', alignItems: 'center', gap: '0.25rem', justifyContent: 'flex-end' }}>
                                        <Clock size={14} />
                                        {new Date(ticket.createdAt).toLocaleDateString()} {new Date(ticket.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    </span>
                                    <div style={{ fontSize: '0.8rem', opacity: 0.7, marginTop: '0.25rem' }}>{ticket.email}</div>
                                </div>
                            </div>

                            <div style={{ background: 'var(--color-bg-sidebar)', padding: '1rem', borderRadius: '0.5rem', fontSize: '0.95rem', lineHeight: '1.5' }}>
                                {ticket.description}
                            </div>

                            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                                <button
                                    onClick={() => handleResolve(ticket.id)}
                                    className="btn-primary"
                                    style={{ background: '#10b981', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                                >
                                    <CheckCircle size={18} />
                                    Mark Resolved
                                </button>
                            </div>
                        </motion.div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default SupportResolver;
