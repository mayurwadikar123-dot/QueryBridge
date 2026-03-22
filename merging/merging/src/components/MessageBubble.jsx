import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ThumbsUp, ThumbsDown, Trash2, Reply } from 'lucide-react';

const MessageBubble = ({ message, isOwn, onVote, onDelete, canDelete, onReply }) => {
    // const [votes, setVotes] = useState(message.votes || 0); // Removed local state

    // Separate styling for "Answer" Bubbles vs just "Chat"
    // Request says: "Each answer shown as a chat-style bubble" but with "Votes / likes (UI only)"

    return (
        <div
            style={{
                display: 'flex',
                justifyContent: isOwn ? 'flex-end' : 'flex-start',
                marginBottom: '1rem',
                padding: '0 0.5rem',
            }}
        >
            <div style={{
                display: 'flex',
                flexDirection: isOwn ? 'row-reverse' : 'row',
                alignItems: 'flex-end',
                maxWidth: '80%',
                gap: '0.75rem'
            }}>
                {/* Avatar for non-own messages */}
                {!isOwn && (
                    <div style={{ width: 32, height: 32, borderRadius: '50%', overflow: 'hidden', flexShrink: 0, border: '2px solid var(--color-bg-card)' }}>
                        <img src={message.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${message.sender}`} alt="Avatar" style={{ width: '100%', height: '100%' }} />
                    </div>
                )}

                <div style={{ display: 'flex', flexDirection: 'column', alignItems: isOwn ? 'flex-end' : 'flex-start' }}>
                    <div
                        style={{
                            padding: '0.75rem 1rem',
                            borderRadius: '1rem',
                            borderTopLeftRadius: !isOwn ? '0' : '1rem',
                            borderTopRightRadius: isOwn ? '0' : '1rem',
                            backgroundColor: isOwn ? 'var(--color-msg-sent-bg)' : 'var(--color-msg-received-bg)',
                            color: isOwn ? 'var(--color-msg-sent-text)' : 'var(--color-msg-received-text)',
                            boxShadow: 'var(--shadow-sm)',
                            position: 'relative',
                            fontSize: '0.95rem',
                            lineHeight: '1.5'
                        }}
                    >
                        {!isOwn && <div style={{ fontSize: '0.75rem', fontWeight: 700, marginBottom: '0.25rem', opacity: 0.8 }}>{message.senderName || 'Anonymous'}</div>}

                        {/* 🔹 Reply Context */}
                        {message.replyTo && (
                            <div style={{
                                backgroundColor: 'rgba(0,0,0,0.1)',
                                padding: '0.25rem 0.5rem',
                                borderRadius: '0.25rem',
                                marginBottom: '0.5rem',
                                fontSize: '0.8rem',
                                borderLeft: '3px solid var(--color-primary)'
                            }}>
                                <div style={{ fontWeight: 600, fontSize: '0.75rem' }}>Replied to {message.replyTo.author}</div>
                                <div style={{ fontStyle: 'italic', opacity: 0.8, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                    "{message.replyTo.text}"
                                </div>
                            </div>
                        )}

                        {message.text}
                        <div
                            style={{
                                fontSize: '0.7rem',
                                textAlign: 'right',
                                marginTop: '0.25rem',
                                opacity: 0.7
                            }}
                        >
                            {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                    </div>

                    {/* Voting UI - Only show for Answers (messages) */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginTop: '0.25rem', padding: '0 0.5rem' }}>
                        <button
                            onClick={(e) => { e.stopPropagation(); onVote(); }}
                            style={{
                                opacity: message.isVoted ? 1 : 0.6,
                                cursor: 'pointer',
                                border: 'none',
                                background: 'none',
                                color: message.isVoted ? 'var(--color-primary)' : 'inherit',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.25rem'
                            }}
                        >
                            <ThumbsUp size={14} fill={message.isVoted ? 'currentColor' : 'none'} />
                            <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-text-muted)' }}>{message.votes || 0}</span>
                        </button>

                        <button
                            onClick={(e) => { e.stopPropagation(); onReply(); }}
                            style={{
                                opacity: 0.7,
                                cursor: 'pointer',
                                border: 'none',
                                background: 'none',
                                color: 'var(--color-text-muted)',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.25rem'
                            }}
                            title="Reply"
                        >
                            <Reply size={14} />
                            <span style={{ fontSize: '0.75rem' }}>Reply</span>
                        </button>

                        {canDelete && (
                            <button
                                onClick={(e) => { e.stopPropagation(); onDelete(); }}
                                style={{
                                    opacity: 0.7,
                                    cursor: 'pointer',
                                    border: 'none',
                                    background: 'none',
                                    color: '#ef4444',
                                    display: 'flex',
                                    alignItems: 'center',
                                    position: 'relative',
                                    zIndex: 10
                                }}
                                title="Delete Answer"
                            >
                                <Trash2 size={14} />
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default MessageBubble;
