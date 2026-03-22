
import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import Input from '../components/Input';
import Button from '../components/Button';
import { Camera } from 'lucide-react';

const Profile = () => {
    const { user, updateUser } = useAuth(); // Logged in user (from session)

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        role: '',
        designation: '',
        bio: ''
    });

    const [isEditing, setIsEditing] = useState(false);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    // 🔹 LOAD PROFILE FROM AUTH SERVICE
    useEffect(() => {
        if (!user?.email) return;

        const loadProfile = async () => {
            try {
                const res = await fetch(`http://localhost:8081/auth/profile?email=${encodeURIComponent(user.email)}`);

                if (res.ok) {
                    const userData = await res.json();
                    setFormData({
                        name: userData.name || '',
                        email: userData.email || user.email,
                        role: userData.role || '',
                        designation: userData.designation || '',
                        bio: userData.bio || ''
                    });
                } else {
                    console.error('Failed to load profile:', res.status);
                    // Fallback to user session data
                    setFormData(prev => ({ ...prev, email: user.email }));
                }
            } catch (err) {
                console.error("Profile load error", err);
                alert('Failed to load profile. Please try again.');
            } finally {
                setLoading(false);
            }
        };

        loadProfile();
    }, [user]);

    const handleChange = (e) => {
        setFormData(prev => ({
            ...prev,
            [e.target.name]: e.target.value
        }));
    };

    // 🔹 SAVE PROFILE TO AUTH SERVICE
    const handleSave = async () => {
        try {
            setSaving(true);

            const res = await fetch(`http://localhost:8081/auth/profile?email=${encodeURIComponent(user.email)}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    name: formData.name,
                    designation: formData.designation,
                    bio: formData.bio
                })
            });

            if (res.ok) {
                const updatedUser = await res.json();
                console.log('✅ Profile updated:', updatedUser);

                // Update local form data with response
                setFormData({
                    name: updatedUser.name || '',
                    email: updatedUser.email || user.email,
                    role: updatedUser.role || '',
                    designation: updatedUser.designation || '',
                    bio: updatedUser.bio || ''
                });

                // 🔄 Update AuthContext so all components see the new name
                updateUser({
                    name: updatedUser.name,
                    designation: updatedUser.designation,
                    bio: updatedUser.bio
                });

                setIsEditing(false);
            } else {
                const errorText = await res.text();
                console.error('❌ Profile save failed:', res.status, errorText);
                alert('Profile save failed: ' + errorText);
            }
        } catch (err) {
            console.error(err);
            alert('Profile save failed: ' + err.message);
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return <p style={{ textAlign: 'center', marginTop: '2rem' }}>Loading profile...</p>;
    }

    return (
        <div className="container" style={{ padding: '2rem 1rem', maxWidth: '800px' }}>
            <h1 style={{ marginBottom: '2rem', fontSize: '2rem', fontWeight: 700 }}>
                Profile
            </h1>

            <div className="card fade-in">
                {/* HEADER */}
                <div
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '2rem',
                        marginBottom: '2rem',
                        flexWrap: 'wrap'
                    }}
                >
                    {/* AVATAR */}
                    <div style={{ position: 'relative' }}>
                        <div
                            style={{
                                width: '120px',
                                height: '120px',
                                borderRadius: '50%',
                                overflow: 'hidden',
                                border: '4px solid var(--color-bg-main)',
                                boxShadow: 'var(--shadow-md)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                backgroundColor: '#6366f1',
                                color: 'white',
                                fontSize: '3rem',
                                fontWeight: 'bold',
                                textTransform: 'uppercase'
                            }}
                        >
                            {/* Dynamic Avatar based on first letter of current Name state */}
                            {formData.name?.charAt(0) || 'U'}
                        </div>

                        {isEditing && (
                            <button
                                style={{
                                    position: 'absolute',
                                    bottom: '0',
                                    right: '0',
                                    backgroundColor: 'var(--color-primary)',
                                    color: 'white',
                                    padding: '0.5rem',
                                    borderRadius: '50%'
                                }}
                                title="Change Avatar (future)"
                            >
                                <Camera size={18} />
                            </button>
                        )}
                    </div>

                    <div>
                        <h2 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>
                            {formData.name}
                        </h2>
                        <p style={{ color: 'var(--color-text-muted)' }}>
                            {formData.email}
                        </p>
                        <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
                            {formData.role && (
                                <span style={{
                                    background: 'var(--color-primary)',
                                    color: 'white',
                                    padding: '0.2rem 0.6rem',
                                    borderRadius: '1rem',
                                    fontSize: '0.8rem'
                                }}>
                                    {formData.role}
                                </span>
                            )}
                            {formData.designation && (
                                <span style={{
                                    background: 'var(--color-border)',
                                    color: 'var(--color-text-main)',
                                    padding: '0.2rem 0.6rem',
                                    borderRadius: '1rem',
                                    fontSize: '0.8rem'
                                }}>
                                    {formData.designation}
                                </span>
                            )}
                        </div>
                    </div>
                </div>

                {/* FORM */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>

                    <Input
                        label="Name"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        disabled={!isEditing}
                    />

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                        <div>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500, color: 'var(--color-text-muted)' }}>
                                Role
                            </label>
                            <input
                                className="input-field"
                                name="role"
                                value={formData.role}
                                disabled={true} // Always disabled
                                style={{ opacity: 0.6, cursor: 'not-allowed' }}
                            />
                        </div>

                        <Input
                            label="Designation"
                            name="designation"
                            value={formData.designation}
                            onChange={handleChange}
                            disabled={!isEditing}
                        />
                    </div>

                    <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500, color: 'var(--color-text-muted)' }}>
                            Bio
                        </label>
                        <textarea
                            className="input-field"
                            rows="4"
                            name="bio"
                            value={formData.bio}
                            onChange={handleChange}
                            disabled={!isEditing}
                            style={{ resize: 'none', opacity: !isEditing ? 0.7 : 1 }}
                        />
                    </div>

                    {/* ACTIONS */}
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
                        {isEditing ? (
                            <>
                                <Button
                                    onClick={() => setIsEditing(false)}
                                    style={{
                                        width: 'auto',
                                        backgroundColor: 'transparent',
                                        border: '1px solid var(--color-border)',
                                        color: 'var(--color-text-main)'
                                    }}
                                    disabled={saving}
                                >
                                    Cancel
                                </Button>

                                <Button
                                    onClick={handleSave}
                                    style={{ width: 'auto' }}
                                    disabled={saving}
                                >
                                    {saving ? 'Saving...' : 'Save Changes'}
                                </Button>
                            </>
                        ) : (
                            <Button onClick={() => setIsEditing(true)} style={{ width: 'auto' }}>
                                Edit Profile
                            </Button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Profile;
