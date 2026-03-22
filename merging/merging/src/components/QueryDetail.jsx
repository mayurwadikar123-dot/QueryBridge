import React, { useState, useEffect, useRef } from 'react';
import { Send, ArrowLeft, X } from 'lucide-react';
import MessageBubble from './MessageBubble';
import QuestionCard from './QuestionCard';
import { useAuth } from '../context/AuthContext';

const QueryDetail = ({ query, onBack, onVoteQuery, updateQueryInList, onDelete, isAdmin }) => {
    const { user } = useAuth();
    const [messages, setMessages] = useState([]);
    const [inputText, setInputText] = useState('');
    const [replyingTo, setReplyingTo] = useState(null); // 🔹 Track reply state
    const messagesEndRef = useRef(null);

    // 🔹 safe timeAgo
    const timeAgo = (timestamp) => {
        if (!timestamp) return 'Just now';

        const time = new Date(timestamp).getTime();
        if (isNaN(time)) return 'Just now';

        const diff = Date.now() - time;
        const minutes = Math.floor(diff / 60000);
        const hours = Math.floor(minutes / 60);
        const days = Math.floor(hours / 24);

        if (minutes < 1) return 'Just now';
        if (minutes < 60) return `${minutes} min ago`;
        if (hours < 24) return `${hours} hr ago`;
        return `${days} day ago`;
    };

    // 🔹 load messages (answers) from REAL API with vote counts
    useEffect(() => {
        const loadMessages = async () => {
            try {
                console.log('🔍 Fetching answers for query:', query.id);
                const userEmail = user?.email || '';
                const url = `http://localhost:8083/api/answers/query/${query.id}${userEmail ? `?userEmail=${encodeURIComponent(userEmail)}` : ''}`;
                const res = await fetch(url);
                console.log('📡 Response status:', res.status, res.ok);

                if (res.ok) {
                    const data = await res.json();
                    console.log('📦 Raw answers from API:', data);

                    const mapped = data.map(m => ({
                        id: m.id,
                        text: m.content,
                        senderName: m.username || 'Anonymous',
                        senderEmail: m.username, // Using username as identifier
                        timestamp: m.createdAt,
                        votes: m.voteCount || 0, // Real vote count from backend
                        isVoted: m.voted || false, // Real voted status from backend
                        replyTo: m.comment ? { text: m.comment } : null // Use comment field for reply context
                    }));
                    console.log('✅ Mapped answers:', mapped);
                    setMessages(mapped);
                } else {
                    console.error('❌ Failed to fetch answers, status:', res.status);
                    setMessages([]);
                }
            } catch (err) {
                console.error('❌ Error fetching answers:', err);
                setMessages([]);
            }
        };

        loadMessages();
    }, [query.id, user]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    // 🔹 Handle Reply Click
    const handleReply = (msg) => {
        setReplyingTo({
            id: msg.id,
            author: msg.senderName,
            text: msg.text
        });
        // Optional: Focus input
        // document.querySelector('.input-field')?.focus();
    };

    // 🔹 send reply (REAL API)
    const handleSend = async (e) => {
        e.preventDefault();
        if (!inputText.trim()) return;

        const payload = {
            queryId: query.id,
            username: user.name || user.email,
            content: inputText,
            comment: replyingTo ? `Reply to ${replyingTo.author}: "${replyingTo.text}"` : null
        };
        console.log('📤 Posting answer with payload:', payload);

        try {
            const res = await fetch('http://localhost:8083/api/answers', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(payload)
            });

            console.log('📡 POST Response status:', res.status, res.ok);

            if (res.ok) {
                const newAnswer = await res.json();
                console.log('✅ Answer created:', newAnswer);

                // Add to local state
                setMessages(prev => [
                    ...prev,
                    {
                        id: newAnswer.id,
                        text: newAnswer.content,
                        senderName: newAnswer.username || 'Anonymous',
                        senderEmail: newAnswer.username,
                        timestamp: newAnswer.createdAt,
                        votes: 0,
                        isVoted: false,
                        replyTo: newAnswer.comment ? { text: newAnswer.comment } : null
                    }
                ]);

                // Update query answer count if callback provided
                if (updateQueryInList) {
                    updateQueryInList({ ...query, answers: messages.length + 1 });
                }

                setInputText('');
                setReplyingTo(null);
            } else {
                const errorText = await res.text();
                console.error('❌ POST failed:', res.status, errorText);
                alert(`Failed to post answer: ${res.status} - ${errorText}`);
            }
        } catch (err) {
            console.error('❌ Error posting answer:', err);
            alert('Error posting answer: ' + err.message);
        }
    };

    // 🔹 Handle Answer Vote (REAL Implementation)
    const handleAnswerVote = async (answerId) => {
        if (!user) {
            alert("You must be logged in to vote.");
            return;
        }

        try {
            console.log('📤 Toggling vote for answer:', answerId);
            const res = await fetch(`http://localhost:8083/api/answers/${answerId}/vote?userEmail=${encodeURIComponent(user.email)}`, {
                method: 'POST'
            });

            if (res.ok) {
                const data = await res.json();
                console.log('✅ Answer vote toggled:', data);

                // Update local state
                setMessages(prev =>
                    prev.map(m =>
                        m.id === answerId
                            ? { ...m, votes: data.voteCount, isVoted: data.voted }
                            : m
                    )
                );
            } else {
                const errorText = await res.text();
                console.error('❌ Answer vote failed:', res.status, errorText);
                alert(`Failed to vote on answer: ${res.status}`);
            }
        } catch (err) {
            console.error('❌ Answer vote error:', err);
            alert("Error voting on answer: " + err.message);
        }
    };

    // 🔹 Delete Answer (REAL Implementation)
    const handleDeleteAnswer = async (answerId) => {
        if (!isAdmin) return;
        if (!window.confirm("Delete this answer permanently?")) return;

        try {
            const token = localStorage.getItem('jwt-token');
            const res = await fetch(`http://localhost:8086/admin/answers/${answerId}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (res.ok) {
                // Update UI by removing the deleted answer
                setMessages(prev => prev.filter(m => m.id !== answerId));

                // Update query answer count
                if (updateQueryInList) {
                    updateQueryInList({ ...query, answers: messages.length - 1 });
                }

                alert("Answer deleted successfully.");
            } else {
                const errorText = await res.text();
                console.error('❌ Delete answer failed:', res.status, errorText);
                alert(`Failed to delete answer: ${res.status}`);
            }
        } catch (err) {
            console.error('❌ Delete answer error:', err);
            alert("Failed to delete answer: " + err.message);
        }
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', height: '100%', width: '100%' }}>
            {/* Messages */}
            <div style={{ flex: 1, padding: '1rem', overflowY: 'auto' }}>
                <button
                    onClick={onBack}
                    style={{
                        color: 'var(--color-primary)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        marginBottom: '1rem',
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer'
                    }}
                >
                    <ArrowLeft size={20} />
                    Back
                </button>

                <QuestionCard
                    question={query}
                    onVote={() => onVoteQuery(query.id)}
                    canDelete={isAdmin}
                    onDelete={() => onDelete(query.id)}
                />

                {messages.map(msg => (
                    <MessageBubble
                        key={msg.id}
                        message={{ ...msg, timeAgo: timeAgo(msg.timestamp) }}
                        isOwn={msg.senderEmail === user?.email}
                        onVote={() => handleAnswerVote(msg.id)}
                        canDelete={isAdmin}
                        onDelete={() => handleDeleteAnswer(msg.id)}
                        onReply={() => handleReply(msg)} // 🔹 Pass reply handler
                    />
                ))}

                <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div style={{
                borderTop: '1px solid var(--color-border)',
                background: 'var(--color-bg-card)',
                padding: '1rem',
            }}>
                {/* 🔹 Replying Banner */}
                {replyingTo && (
                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '0.5rem 1rem',
                        marginBottom: '0.5rem',
                        backgroundColor: 'var(--color-bg-main)',
                        borderRadius: '0.5rem',
                        borderLeft: '4px solid var(--color-primary)',
                        fontSize: '0.9rem'
                    }}>
                        <div>
                            <span style={{ fontWeight: 'bold', color: 'var(--color-primary)' }}>Replying to {replyingTo.author}</span>
                            <div style={{ fontSize: '0.8rem', opacity: 0.7, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '300px' }}>
                                "{replyingTo.text}"
                            </div>
                        </div>
                        <button
                            onClick={() => setReplyingTo(null)}
                            style={{ background: 'none', border: 'none', cursor: 'pointer', opacity: 0.6 }}
                        >
                            <X size={16} />
                        </button>
                    </div>
                )}

                <form
                    onSubmit={handleSend}
                    style={{
                        display: 'flex',
                        gap: '1rem',
                    }}
                >
                    <input
                        className="input-field"
                        value={inputText}
                        onChange={(e) => setInputText(e.target.value)}
                        placeholder={replyingTo ? `Reply to ${replyingTo.author}...` : "Type reply..."}
                        autoFocus
                    />
                    <button className="btn-primary" type="submit">
                        <Send size={20} />
                    </button>
                </form>
            </div>
        </div>
    );
};

export default QueryDetail;
