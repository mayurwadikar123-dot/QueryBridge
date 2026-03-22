
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Trash2, Shield, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Button from '../components/Button';

const Members = () => {
    const { user } = useAuth();
    const [members, setMembers] = useState([]);

    useEffect(() => {
        // Load members from admin service
        const loadMembers = async () => {
            try {
                const token = localStorage.getItem('jwt-token');
                const res = await fetch('http://localhost:8086/admin/users', {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });

                if (res.ok) {
                    const users = await res.json();
                    setMembers(users);
                } else {
                    console.error('Failed to load members:', res.status);
                    setMembers([]);
                }
            } catch (err) {
                console.error('Error loading members:', err);
                setMembers([]);
            }
        };
        loadMembers();
    }, []);

    const handleDeleteUser = async (targetEmail) => {
        if (!window.confirm("Are you sure? This will delete the user permanently.")) {
            return;
        }

        try {
            const token = localStorage.getItem('jwt-token');
            const res = await fetch(`http://localhost:8086/admin/users/${encodeURIComponent(targetEmail)}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (res.ok) {
                // Update UI by removing the deleted user
                setMembers(prevMembers => prevMembers.filter(u => u.email !== targetEmail));
                alert("User deleted successfully.");
            } else {
                const errorText = await res.text();
                console.error('❌ Delete user failed:', res.status, errorText);
                alert(`Failed to delete user: ${res.status}`);
            }
        } catch (err) {
            console.error("Delete user error:", err);
            alert("Failed to delete user: " + err.message);
        }
    };

    if (user?.role !== 'ADMIN') {
        return (
            <div className="flex-center" style={{ height: '100%' }}>
                <p>Access Denied. Admins only.</p>
            </div>
        );
    }

    return (
        <div style={{ padding: '2rem', height: '100%', overflowY: 'auto' }}>
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                style={{ maxWidth: '1000px', margin: '0 auto' }}
            >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                    <h1 style={{ fontSize: '1.75rem', fontWeight: 700, margin: 0 }}>
                        Manage Members
                    </h1>
                    <div style={{
                        background: 'var(--color-bg-card)',
                        padding: '0.5rem 1rem',
                        borderRadius: '2rem',
                        boxShadow: 'var(--shadow-sm)',
                        fontWeight: 600,
                        color: 'var(--color-primary)'
                    }}>
                        Total Members: {members.length}
                    </div>
                </div>

                <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                    <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '600px' }}>
                            <thead style={{ backgroundColor: 'var(--color-bg-sidebar)', borderBottom: '1px solid var(--color-border)' }}>
                                <tr>
                                    <th style={{ padding: '1rem', textAlign: 'left', fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>MEMBER</th>
                                    <th style={{ padding: '1rem', textAlign: 'left', fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>ROLE</th>
                                    <th style={{ padding: '1rem', textAlign: 'left', fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>DESIGNATION</th>
                                    <th style={{ padding: '1rem', textAlign: 'right', fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>ACTION</th>
                                </tr>
                            </thead>
                            <tbody>
                                {members.map((member, index) => (
                                    <tr
                                        key={member.email || index}
                                        style={{
                                            borderBottom: index !== members.length - 1 ? '1px solid var(--color-border)' : 'none'
                                        }}
                                    >
                                        <td style={{ padding: '1rem' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                                <div style={{
                                                    width: '36px',
                                                    height: '36px',
                                                    borderRadius: '50%',
                                                    backgroundColor: member.role === 'ADMIN' ? 'var(--color-primary)' : 'var(--color-bg-sidebar)',
                                                    color: member.role === 'ADMIN' ? 'white' : 'var(--color-text-main)',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    fontWeight: 'bold'
                                                }}>
                                                    {member.name ? member.name.charAt(0).toUpperCase() : <User size={18} />}
                                                </div>
                                                <div>
                                                    <div style={{ fontWeight: 600 }}>{member.name || 'Unknown'}</div>
                                                    <div style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>{member.email}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td style={{ padding: '1rem' }}>
                                            <span style={{
                                                display: 'inline-flex',
                                                alignItems: 'center',
                                                gap: '0.25rem',
                                                padding: '0.25rem 0.5rem',
                                                borderRadius: '9999px',
                                                fontSize: '0.75rem',
                                                fontWeight: 600,
                                                backgroundColor: member.role === 'ADMIN' ? 'rgba(99, 102, 241, 0.1)' : 'rgba(100, 116, 139, 0.1)',
                                                color: member.role === 'ADMIN' ? 'var(--color-primary)' : 'var(--color-text-muted)'
                                            }}>
                                                {member.role === 'ADMIN' && <Shield size={12} />}
                                                {member.role}
                                            </span>
                                        </td>
                                        <td style={{ padding: '1rem', fontSize: '0.9rem' }}>
                                            {member.designation || '-'}
                                        </td>
                                        <td style={{ padding: '1rem', textAlign: 'right' }}>
                                            {member.role !== 'ADMIN' && (
                                                <button
                                                    onClick={() => handleDeleteUser(member.email)}
                                                    className="hover-fade"
                                                    style={{
                                                        background: 'none',
                                                        border: 'none',
                                                        color: '#ef4444',
                                                        cursor: 'pointer',
                                                        padding: '0.5rem',
                                                        borderRadius: '4px'
                                                    }}
                                                    title="Delete User"
                                                >
                                                    <Trash2 size={18} />
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </motion.div>
        </div>
    );
};

export default Members;
