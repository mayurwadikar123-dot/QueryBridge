
import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import Input from '../components/Input';
import Button from '../components/Button';
import { Eye, EyeOff, RefreshCw } from 'lucide-react';
import logo from '../assets/cdac_logo.jpg';

const Register = () => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    // Role & Designation State
    const [role, setRole] = useState('User'); // Default to User
    const [designation, setDesignation] = useState('');
    const [customDesignation, setCustomDesignation] = useState('');

    // Visibility Toggles
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    // Captcha
    const [captchaInput, setCaptchaInput] = useState('');
    const [generatedCaptcha, setGeneratedCaptcha] = useState('');

    const { register } = useAuth();
    const navigate = useNavigate();
    const [isLoading, setIsLoading] = useState(false);

    // 🔹 Fetch Captcha from Backend
    const fetchCaptcha = async () => {
        try {
            const res = await fetch("http://localhost:8081/auth/captcha", {
                credentials: "include" // 🔥 MUST
            });
            const text = await res.text();
            setGeneratedCaptcha(text);
            setCaptchaInput(''); // Clear input on refresh
        } catch (err) {
            console.error("Error fetching captcha:", err);
        }
    };

    // Fetch Captcha on Mount
    useEffect(() => {
        fetchCaptcha();
    }, []);

    const generateCaptcha = () => {
        fetchCaptcha();
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (password !== confirmPassword) {
            alert("Passwords do not match");
            return;
        }

        // Determine final designation
        let finalDesignation = '';
        if (role === 'Admin') {
            finalDesignation = '';
        } else {
            finalDesignation = designation === 'Others' ? customDesignation : designation;
            if (!finalDesignation) {
                alert("Please select or enter a designation");
                return;
            }
        }

        try {
            setIsLoading(true);
            await register(name, email, password, finalDesignation, captchaInput);
            alert("Account Created Successfully");
            navigate('/login');
        } catch (err) {
            alert(err.message);
        } finally {
            setIsLoading(false);
        }
    };

    const handleRoleChange = (e) => {
        // Even if enabled, we might want to alert or prevent change if "fixed for user"
        // But for "fixed default", we can just let it be or disable the select.
        setRole(e.target.value);
    };

    // Removed the problematic custom selectStyle to rely on css classes
    const labelStyle = {
        display: 'block',
        marginBottom: '0.5rem',
        fontWeight: 500,
        fontSize: '0.9rem',
        color: 'var(--color-text-muted)'
    };

    return (
        <div className="flex-center" style={{ minHeight: '100vh', padding: '1rem', paddingTop: '2rem' }}>
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="card"
                style={{ width: '100%', maxWidth: '500px' }}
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
                <h1 style={{ marginBottom: '1.5rem', textAlign: 'center', fontSize: '1.75rem' }}>
                    Create Account
                </h1>

                <form onSubmit={handleSubmit}>
                    <Input
                        label="Name"
                        type="text"
                        placeholder="Your Name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                        name="name"
                    />

                    <Input
                        label="Email"
                        type="email"
                        placeholder="Enter your email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        name="email"
                    />

                    {/* Side-by-Side Role and Designation */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                        {/* Role Selection */}
                        <div style={{ width: '100%' }}>
                            <label style={labelStyle}>
                                Role
                            </label>
                            <select
                                value={role}
                                onChange={handleRoleChange}
                                required
                                className="input-field"
                                style={{
                                    appearance: 'none',
                                    color: 'var(--color-text-main)',
                                    backgroundColor: 'var(--color-input-bg)',
                                    backgroundImage: `url("data:image/svg+xml;charset=US-ASCII,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22292.4%22%20height%3D%22292.4%22%3E%3Cpath%20fill%3D%22%2364748b%22%20d%3D%22M287%2069.4a17.6%2017.6%200%200%200-13-5.4H18.4c-5%200-9.3%201.8-12.9%205.4A17.6%2017.6%200%200%200%200%2082.2c0%205%201.8%209.3%205.4%2012.9l128%20127.9c3.6%203.6%207.8%205.4%2012.8%205.4s9.2-1.8%2012.8-5.4L287%2095c3.5-3.5%205.4-7.8%205.4-12.8%200-5-1.9-9.2-5.5-12.8z%22%2F%3E%3C%2Fsvg%3E")`,
                                    backgroundRepeat: 'no-repeat',
                                    backgroundPosition: 'right 0.7rem top 50%',
                                    backgroundSize: '0.65rem auto',
                                    paddingRight: '2.5rem'
                                }}
                            >
                                <option value="User">User</option>
                                <option value="Admin" disabled>Admin</option>
                            </select>
                        </div>

                        {/* Designation Selection */}
                        <div style={{ width: '100%' }}>
                            <label style={labelStyle}>
                                Designation
                            </label>
                            <select
                                value={designation}
                                onChange={(e) => setDesignation(e.target.value)}
                                required
                                className="input-field"
                                style={{
                                    appearance: 'none',
                                    color: 'var(--color-text-main)',
                                    backgroundColor: 'var(--color-input-bg)',
                                    backgroundImage: `url("data:image/svg+xml;charset=US-ASCII,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22292.4%22%20height%3D%22292.4%22%3E%3Cpath%20fill%3D%22%2364748b%22%20d%3D%22M287%2069.4a17.6%2017.6%200%200%200-13-5.4H18.4c-5%200-9.3%201.8-12.9%205.4A17.6%2017.6%200%200%200%200%2082.2c0%205%201.8%209.3%205.4%2012.9l128%20127.9c3.6%203.6%207.8%205.4%2012.8%205.4s9.2-1.8%2012.8-5.4L287%2095c3.5-3.5%205.4-7.8%205.4-12.8%200-5-1.9-9.2-5.5-12.8z%22%2F%3E%3C%2Fsvg%3E")`,
                                    backgroundRepeat: 'no-repeat',
                                    backgroundPosition: 'right 0.7rem top 50%',
                                    backgroundSize: '0.65rem auto',
                                    paddingRight: '2.5rem'
                                }}
                            >
                                <option value="" disabled>Select</option>
                                <option value="Project Engineer">Project Engineer</option>
                                <option value="Database Engineer">Database Engineer</option>
                                <option value="Developer">Developer</option>
                                <option value="UI Developer">UI Developer</option>
                                <option value="PG-Student">PG-Student</option>
                                <option value="Intern">Intern</option>
                                <option value="Others">Others</option>
                            </select>
                        </div>
                    </div>

                    {/* Custom Designation Input (Only if Designation is 'Others') */}
                    {designation === 'Others' && (
                        <div className="fade-in" style={{ marginBottom: '1rem' }}>
                            <Input
                                label="Specify Designation"
                                type="text"
                                placeholder="Enter your designation"
                                value={customDesignation}
                                onChange={(e) => setCustomDesignation(e.target.value)}
                                required
                                name="customDesignation"
                            />
                        </div>
                    )}

                    <Input
                        label="Password"
                        type={showPassword ? "text" : "password"}
                        placeholder="Create a password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        name="password"
                        endAdornment={
                            <div onClick={() => setShowPassword(!showPassword)}>
                                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                            </div>
                        }
                    />

                    <Input
                        label="Confirm Password"
                        type={showConfirmPassword ? "text" : "password"}
                        placeholder="Confirm your password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        required
                        name="confirmPassword"
                        endAdornment={
                            <div onClick={() => setShowConfirmPassword(!showConfirmPassword)}>
                                {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                            </div>
                        }
                    />

                    {password && confirmPassword && password !== confirmPassword && (
                        <p style={{ color: 'red', fontSize: '0.8rem', marginTop: '-0.5rem', marginBottom: '1rem' }}>
                            Passwords do not match
                        </p>
                    )}

                    {/* Captcha Section */}
                    <div style={{ marginBottom: '1rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                            <label style={{ fontWeight: 500, fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>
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
                            name="captcha"
                            endAdornment={
                                <div
                                    onClick={() => {
                                        generateCaptcha();
                                        setCaptchaInput('');
                                    }}
                                    title="Refresh Captcha"
                                    className="hover-scale"
                                >
                                    <RefreshCw size={18} />
                                </div>
                            }
                        />
                    </div>

                    <div style={{ marginTop: '1.5rem' }}>
                        <Button type="submit" disabled={isLoading}>
                            {isLoading ? 'Creating Account...' : 'Create Account'}
                        </Button>
                    </div>
                </form>

                <p style={{ marginTop: '1.5rem', textAlign: 'center', fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>
                    Already have an account?{' '}
                    <Link to="/login" style={{ color: 'var(--color-primary)', fontWeight: 600 }}>
                        Login
                    </Link>
                </p>
            </motion.div>
        </div>
    );
};

export default Register;
