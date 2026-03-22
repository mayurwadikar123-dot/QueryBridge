
import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Eye, EyeOff, RotateCcw, RefreshCw } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Input from '../components/Input';
import Button from '../components/Button';
import logo from '../assets/cdac_logo.jpg';

const Login = () => {
    const navigate = useNavigate();
    const { login } = useAuth();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);

    // Captcha State
    const [captchaInput, setCaptchaInput] = useState('');
    const [generatedCaptcha, setGeneratedCaptcha] = useState('');

    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    // 🔹 Fetch Captcha from Backend
    const fetchCaptcha = async () => {
        try {
            const res = await fetch("http://localhost:8081/auth/captcha", {
                credentials: "include" // 🔥 MUST
            });
            const text = await res.text();
            setGeneratedCaptcha(text);
        } catch (err) {
            console.error("Error fetching captcha:", err);
        }
    };

    useEffect(() => {
        fetchCaptcha();
    }, []);

    const handleRefreshCaptcha = () => {
        fetchCaptcha();
        setCaptchaInput('');
    };

    const handleLogin = async (e) => {
        e.preventDefault();
        setError('');

        if (!email || !password || !captchaInput) {
            setError('All fields are required');
            return;
        }

        setIsLoading(true);

        try {
            await login(email, password, captchaInput);
            navigate('/');
        } catch (err) {
            setError(err.message || 'Login failed');
        } finally {
            setIsLoading(false);
        }
    };

    const togglePasswordVisibility = () => {
        setShowPassword(!showPassword);
    };

    return (
        <div className="flex-center" style={{ minHeight: '100vh', padding: '1rem' }}>
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="card"
                style={{ width: '100%', maxWidth: '400px' }}
            >
                <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
                    <img
                        src={logo}
                        alt="Logo"
                        style={{
                            height: '120px',
                            objectFit: 'contain'
                        }}
                    />
                </div>
                <div>
                    <h1
                        style={{
                            marginBottom: '0.5rem',
                            textAlign: 'center',
                            fontSize: '2rem',
                            fontWeight: 700
                        }}
                    >
                        Welcome Back
                    </h1>
                    <p
                        style={{
                            textAlign: 'center',
                            marginBottom: '2rem',
                            color: 'var(--color-text-muted)'
                        }}
                    >
                        Sign in to continue to QueryBridge
                    </p>
                </div>

                <form onSubmit={handleLogin}>
                    <Input
                        label="Email"
                        type="email"
                        placeholder="Enter your email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />

                    <Input
                        label="Password"
                        type={showPassword ? "text" : "password"}
                        placeholder="Enter your password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        endAdornment={
                            <div onClick={togglePasswordVisibility}>
                                {showPassword ? (
                                    <EyeOff size={20} />
                                ) : (
                                    <Eye size={20} />
                                )}
                            </div>
                        }
                    />

                    <div style={{ textAlign: 'right', marginTop: '-0.5rem', marginBottom: '1rem' }}>
                        <Link to="/forgot-password" style={{ fontSize: '0.85rem', color: 'var(--color-primary)', textDecoration: 'none' }}>
                            Forgot Password?
                        </Link>
                    </div>

                    {/* Captcha Section */}
                    <div style={{ marginBottom: '1rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                            <label style={{ fontWeight: 500, color: 'var(--color-text-muted)' }}>
                                Captcha
                            </label>
                            <div
                                style={{
                                    background: 'var(--color-input-bg)',
                                    padding: '0.2rem 0.5rem',
                                    borderRadius: '4px',
                                    border: '1px solid var(--color-border)',
                                    fontFamily: 'monospace',
                                    letterSpacing: '2px',
                                    fontWeight: 'bold',
                                    userSelect: 'none'
                                }}
                            >
                                {generatedCaptcha}
                            </div>
                        </div>
                        <Input
                            placeholder="Enter Captcha"
                            value={captchaInput}
                            onChange={(e) => setCaptchaInput(e.target.value)}
                            required
                            endAdornment={
                                <div
                                    onClick={handleRefreshCaptcha}
                                    title="Refresh Captcha"
                                    className="hover-scale"
                                >
                                    <RefreshCw size={18} />
                                </div>
                            }
                        />
                    </div>

                    {error && (
                        <div style={{ color: 'red', marginBottom: '1rem', fontSize: '0.9rem', textAlign: 'center' }}>
                            {error}
                        </div>
                    )}

                    <Button type="submit" disabled={isLoading}>
                        {isLoading ? 'Signing In...' : 'Sign In'}
                    </Button>
                </form>

                <div style={{ marginTop: '1.5rem', textAlign: 'center', fontSize: '0.9rem' }}>
                    Don't have an account?{' '}
                    <Link to="/register" style={{ color: 'var(--color-primary)', fontWeight: 600 }}>
                        Create Account
                    </Link>
                </div>
            </motion.div>
        </div>
    );
};

export default Login;
