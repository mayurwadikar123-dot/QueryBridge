import React from 'react';
import { motion } from 'framer-motion';
import { MessageCircle, User, Clock, Trash2 } from 'lucide-react';

const QueryListItem = ({ query, onClick, onVote, onDelete, canDelete }) => {
    return (
        <div
            className="card hover-scale"
            onClick={onClick}
            style={{
                marginBottom: '1rem',
                cursor: 'pointer',
                borderLeft: '4px solid var(--color-primary)',
                padding: '1.5rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.5rem',
                position: 'relative',
                transition: 'transform 0.2s, box-shadow 0.2s'
            }}
        >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 700, margin: 0, color: 'var(--color-text-main)', paddingRight: '2rem' }}>
                    {query.title}
                </h3>
                <span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', display: 'flex', alignItems: 'center', gap: '0.25rem', flexShrink: 0 }}>
                    <Clock size={14} />
                    {query.timeAgo}
                </span>
            </div>

            {/* Admin Delete Button */}
            {canDelete && (
                <button
                    onClick={onDelete}
                    className="hover-scale"
                    style={{
                        position: 'absolute',
                        top: '1rem',
                        right: '1rem',
                        background: 'none',
                        border: 'none',
                        color: '#ef4444',
                        cursor: 'pointer',
                        padding: '0.25rem',
                        opacity: 0.7,
                        zIndex: 2
                    }}
                    title="Delete Query"
                >
                    <Trash2 size={16} />
                </button>
            )}

            <p style={{
                color: 'var(--color-text-muted)',
                fontSize: '0.9rem',
                overflow: 'hidden',
                display: '-webkit-box',
                WebkitLineClamp: 2,
                WebkitBoxOrient: 'vertical',
                lineHeight: '1.5'
            }}>
                {query.description}
            </p>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem' }}>
                    <div style={{
                        width: '24px',
                        height: '24px',
                        borderRadius: '50%',
                        backgroundColor: 'var(--color-primary)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'white'
                    }}>
                        <User size={14} />
                    </div>
                    <span style={{ fontWeight: 600 }}>{query.author}</span>
                </div>

                <div style={{ display: 'flex', gap: '1rem' }}>
                    <div
                        onClick={onVote}
                        style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: query.isVoted ? 'var(--color-primary)' : 'var(--color-text-muted)', fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer', zIndex: 2 }}
                        title="Vote"
                    >
                        <span style={{ fontSize: '1.1rem' }}>{query.isVoted ? '★' : '☆'}</span>
                        {/* Or ThumbsUp */}
                        <span>{query.votes || 0}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: 'var(--color-text-muted)', fontSize: '0.85rem', fontWeight: 600 }}>
                        <MessageCircle size={16} />
                        <span>{query.answers || 0}</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default QueryListItem;
