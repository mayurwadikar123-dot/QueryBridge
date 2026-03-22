
import React, { useState, useEffect } from 'react';
import QueryList from '../components/QueryList';
import QueryDetail from '../components/QueryDetail';
import { useAuth } from '../context/AuthContext';

const Chat = () => {
    const { user } = useAuth();
    const [queries, setQueries] = useState([]);
    const [view, setView] = useState('list');
    const [selectedQuery, setSelectedQuery] = useState(null);

    // 🔹 safe timeAgo helper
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

    // 🔹 fetch queries (REAL)
    const fetchQueries = async () => {
        try {
            console.log('🔍 Fetching queries from API...');
            const userEmail = user?.email || '';
            const url = `http://localhost:8082/api/queries${userEmail ? `?userEmail=${encodeURIComponent(userEmail)}` : ''}`;
            const res = await fetch(url);
            console.log('📡 Response status:', res.status, res.ok);
            if (res.ok) {
                const data = await res.json();
                console.log('📦 Raw data from API:', data);
                console.log('📦 First query object:', data[0]);
                // Map backend data to UI format
                const uiQueries = data.map(q => ({
                    id: q.id,
                    title: q.title,
                    description: q.body, // Map body -> description
                    author: q.name || "Unknown", // Map name -> author (backend returns 'name')
                    createdAt: q.createdAt,
                    timeAgo: timeAgo(q.createdAt),
                    votes: q.voteCount || 0, // Real vote count from backend
                    answers: q.answerCount || 0, // Real answer count from backend
                    isVoted: q.voted || false // Real voted status from backend
                })).reverse();
                console.log('✅ Mapped queries:', uiQueries);
                setQueries(uiQueries);
            } else {
                console.error('❌ Failed to fetch queries, status:', res.status);
            }
        } catch (err) {
            console.error("❌ Error fetching queries:", err);
        }
    };

    useEffect(() => {
        fetchQueries();
    }, []);

    const handleSelectQuery = (query) => {
        setSelectedQuery(query);
        setView('detail');
    };

    const handleBack = () => {
        setSelectedQuery(null);
        setView('list');
    };

    // 🔹 Vote Logic (REAL Implementation)
    const handleVote = async (queryId) => {
        if (!user) {
            alert("You must be logged in to vote.");
            return;
        }

        try {
            console.log('📤 Toggling vote for query:', queryId);
            const res = await fetch(`http://localhost:8082/api/queries/${queryId}/vote?userEmail=${encodeURIComponent(user.email)}`, {
                method: 'POST'
            });

            if (res.ok) {
                const data = await res.json();
                console.log('✅ Vote toggled:', data);

                // Update local state
                setQueries(prevQueries =>
                    prevQueries.map(q =>
                        q.id === queryId
                            ? { ...q, votes: data.voteCount, isVoted: data.voted }
                            : q
                    )
                );

                // Update selectedQuery if it's the one being voted on
                if (selectedQuery && selectedQuery.id === queryId) {
                    setSelectedQuery(prev => ({
                        ...prev,
                        votes: data.voteCount,
                        isVoted: data.voted
                    }));
                }
            } else {
                const errorText = await res.text();
                console.error('❌ Vote failed:', res.status, errorText);
                alert(`Failed to vote: ${res.status}`);
            }
        } catch (err) {
            console.error('❌ Vote error:', err);
            alert("Error voting: " + err.message);
        }
    };

    // 🔹 Delete Query (REAL Implementation)
    const handleDeleteQuery = async (queryId) => {
        if (user?.role !== 'ADMIN') return;
        if (!window.confirm("Delete this query permanently?")) return;

        try {
            const token = localStorage.getItem('jwt-token');
            const res = await fetch(`http://localhost:8086/admin/queries/${queryId}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (res.ok) {
                // Update UI by removing the deleted query
                setQueries(prevQueries => prevQueries.filter(q => q.id !== queryId));
                alert("Query deleted successfully.");

                // If we're viewing this query, go back to list
                if (selectedQuery?.id === queryId) {
                    handleBack();
                }
            } else {
                const errorText = await res.text();
                console.error('❌ Delete query failed:', res.status, errorText);
                alert(`Failed to delete query: ${res.status}`);
            }
        } catch (err) {
            console.error('❌ Delete query error:', err);
            alert("Failed to delete query: " + err.message);
        }
    };

    // 🔹 create query (REAL)
    const handlePostQuery = async (newQueryData) => {
        if (!user) {
            alert("You must be logged in to post a query.");
            return;
        }

        const payload = {
            name: user.name || user.email,
            title: newQueryData.title,
            body: newQueryData.description
        };
        console.log('📤 Posting query with payload:', payload);

        try {
            const res = await fetch("http://localhost:8082/api/queries", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(payload)
            });

            console.log('📡 POST Response status:', res.status, res.ok);

            if (res.ok) {
                const data = await res.json();
                console.log('✅ Query created:', data);
                await fetchQueries(); // Refresh list
            } else {
                const errorText = await res.text();
                console.error('❌ POST failed:', res.status, errorText);
                alert(`Failed to post query: ${res.status} - ${errorText}`);
            }
        } catch (err) {
            console.error('❌ Post query error:', err);
            alert("Error posting query: " + err.message);
        }
    };

    return (
        <div style={{ height: '100%', width: '100%' }}>
            {view === 'list' && (
                <QueryList
                    queries={queries}
                    onSelectQuery={handleSelectQuery}
                    onPostQuery={handlePostQuery}
                    onVote={handleVote}
                    onDelete={handleDeleteQuery}
                    isAdmin={user?.role === 'ADMIN'}
                />
            )}

            {view === 'detail' && selectedQuery && (
                <QueryDetail
                    query={selectedQuery}
                    onBack={handleBack}
                    onVoteQuery={handleVote}
                    onDelete={handleDeleteQuery}
                    isAdmin={user?.role === 'ADMIN'}
                    updateQueryInList={(updatedQ) => {
                        // Update the query in the list with new answer count
                        setQueries(prevQueries =>
                            prevQueries.map(q =>
                                q.id === updatedQ.id
                                    ? { ...q, answers: updatedQ.answers }
                                    : q
                            )
                        );
                        // Also update selectedQuery
                        setSelectedQuery(prev => ({ ...prev, answers: updatedQ.answers }));
                    }}
                />
            )}
        </div>
    );
};

export default Chat;
