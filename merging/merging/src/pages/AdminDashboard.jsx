import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Users, MessageSquare, HelpCircle, Activity, TrendingUp, AlertCircle, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const AdminDashboard = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [stats, setStats] = useState({
        totalUsers: 0,
        totalQueries: 0,
        pendingTickets: 0,
        loading: true
    });

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const token = localStorage.getItem('jwt-token');

                // Fetch users count
                const usersRes = await fetch('http://localhost:8086/admin/users', {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                const users = usersRes.ok ? await usersRes.json() : [];

                // Fetch queries count
                const queriesRes = await fetch('http://localhost:8082/api/queries');
                const queries = queriesRes.ok ? await queriesRes.json() : [];

                // Fetch support tickets from backend
                const ticketsRes = await fetch('http://localhost:8086/admin/support', {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                const allTickets = ticketsRes.ok ? await ticketsRes.json() : [];
                // Count only unresolved tickets
                const tickets = allTickets.filter(t => !t.resolved);

                setStats({
                    totalUsers: users.length || 0,
                    totalQueries: queries.length || 0,
                    pendingTickets: tickets.length || 0,
                    loading: false
                });
            } catch (err) {
                console.error('Failed to fetch stats:', err);
                setStats(prev => ({ ...prev, loading: false }));
            }
        };

        fetchStats();
    }, []);

    if (user?.role !== 'ADMIN') {
        return (
            <div className="flex-center" style={{ height: '100%' }}>
                <p>Access Denied. Admins only.</p>
            </div>
        );
    }

    const statCards = [
        {
            title: 'Total Users',
            value: stats.totalUsers,
            icon: Users,
            color: '#6366f1',
            bgColor: 'rgba(99, 102, 241, 0.1)',
            trend: '+12%',
            trendUp: true
        },
        {
            title: 'Total Queries',
            value: stats.totalQueries,
            icon: MessageSquare,
            color: '#10b981',
            bgColor: 'rgba(16, 185, 129, 0.1)',
            trend: '+8%',
            trendUp: true
        },
        {
            title: 'Issues',
            value: stats.pendingTickets,
            icon: HelpCircle,
            color: '#f59e0b',
            bgColor: 'rgba(245, 158, 11, 0.1)',
            trend: stats.pendingTickets > 5 ? 'High' : 'Normal',
            trendUp: false
        },
        {
            title: 'System Status',
            value: 'Healthy',
            icon: Activity,
            color: '#10b981',
            bgColor: 'rgba(16, 185, 129, 0.1)',
            trend: '100%',
            trendUp: true
        }
    ];

    const quickActions = [
        {
            title: 'Manage Members',
            description: 'View and manage all registered users',
            icon: Users,
            color: '#6366f1',
            path: '/members'
        },
        {
            title: 'Issues',
            description: 'Review and resolve support requests',
            icon: HelpCircle,
            color: '#f59e0b',
            path: '/support-resolver',
            badge: stats.pendingTickets > 0 ? stats.pendingTickets : null
        },
        {
            title: 'View Queries',
            description: 'Monitor all chat room queries',
            icon: MessageSquare,
            color: '#10b981',
            path: '/'
        }
    ];

    return (
        <div style={{ padding: '2rem', height: '100%', overflowY: 'auto', background: 'var(--color-bg-main)' }}>
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                style={{ maxWidth: '1200px', margin: '0 auto' }}
            >
                {/* Header */}
                <div style={{ marginBottom: '2rem' }}>
                    <h1 style={{ fontSize: '2rem', fontWeight: 700, marginBottom: '0.5rem' }}>
                        Admin Dashboard
                    </h1>
                    <p style={{ color: 'var(--color-text-muted)', fontSize: '0.95rem' }}>
                        Welcome back, {user?.name || 'Admin'}. Here's what's happening today.
                    </p>
                </div>

                {/* Statistics Cards */}
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                    gap: '1.5rem',
                    marginBottom: '2rem'
                }}>
                    {statCards.map((stat, index) => (
                        <motion.div
                            key={stat.title}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.1 }}
                            className="card hover-scale"
                            style={{
                                padding: '1.5rem',
                                background: `linear-gradient(135deg, ${stat.bgColor} 0%, var(--color-bg-card) 100%)`,
                                borderLeft: `4px solid ${stat.color}`,
                                position: 'relative',
                                overflow: 'hidden'
                            }}
                        >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                <div>
                                    <p style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', marginBottom: '0.5rem', fontWeight: 500 }}>
                                        {stat.title}
                                    </p>
                                    <h2 style={{ fontSize: '2rem', fontWeight: 700, margin: 0, color: stat.color }}>
                                        {stats.loading ? '...' : stat.value}
                                    </h2>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', marginTop: '0.5rem' }}>
                                        {stat.trendUp && <TrendingUp size={14} color={stat.color} />}
                                        {!stat.trendUp && stat.title === 'Support Tickets' && <AlertCircle size={14} color={stat.color} />}
                                        <span style={{ fontSize: '0.8rem', color: stat.color, fontWeight: 600 }}>
                                            {stat.trend}
                                        </span>
                                    </div>
                                </div>
                                <div style={{
                                    width: '50px',
                                    height: '50px',
                                    borderRadius: '12px',
                                    background: stat.bgColor,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center'
                                }}>
                                    <stat.icon size={24} color={stat.color} />
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>

                {/* Quick Actions */}
                <div style={{ marginBottom: '2rem' }}>
                    <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1rem' }}>
                        Quick Actions
                    </h2>
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                        gap: '1rem'
                    }}>
                        {quickActions.map((action, index) => (
                            <motion.div
                                key={action.title}
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: index * 0.1 }}
                                className="card hover-scale"
                                onClick={() => navigate(action.path)}
                                style={{
                                    padding: '1.5rem',
                                    cursor: 'pointer',
                                    position: 'relative',
                                    borderLeft: `4px solid ${action.color}`
                                }}
                            >
                                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem' }}>
                                    <div style={{
                                        width: '48px',
                                        height: '48px',
                                        borderRadius: '12px',
                                        background: `${action.color}15`,
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        flexShrink: 0
                                    }}>
                                        <action.icon size={24} color={action.color} />
                                    </div>
                                    <div style={{ flex: 1 }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                                            <h3 style={{ fontSize: '1rem', fontWeight: 700, margin: 0 }}>
                                                {action.title}
                                            </h3>
                                            {action.badge && (
                                                <span style={{
                                                    background: '#ef4444',
                                                    color: 'white',
                                                    padding: '0.15rem 0.5rem',
                                                    borderRadius: '1rem',
                                                    fontSize: '0.75rem',
                                                    fontWeight: 600
                                                }}>
                                                    {action.badge}
                                                </span>
                                            )}
                                        </div>
                                        <p style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', margin: 0 }}>
                                            {action.description}
                                        </p>
                                    </div>
                                    <ArrowRight size={20} color="var(--color-text-muted)" style={{ flexShrink: 0 }} />
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>

                {/* Recent Activity */}
                <div>
                    <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1rem' }}>
                        System Overview
                    </h2>
                    <div className="card" style={{ padding: '1.5rem' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem', background: 'var(--color-bg-sidebar)', borderRadius: '0.5rem' }}>
                                <span style={{ fontWeight: 600 }}>Active Services</span>
                                <span style={{ color: '#10b981', fontWeight: 600 }}>All Online</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem', background: 'var(--color-bg-sidebar)', borderRadius: '0.5rem' }}>
                                <span style={{ fontWeight: 600 }}>Database Status</span>
                                <span style={{ color: '#10b981', fontWeight: 600 }}>Connected</span>
                            </div>
                        </div>
                    </div>
                </div>
            </motion.div>
        </div>
    );
};

export default AdminDashboard;
