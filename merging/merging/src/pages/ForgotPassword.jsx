
import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Eye, EyeOff, ArrowLeft, RefreshCw } from 'lucide-react';
import Input from '../components/Input';
import Button from '../components/Button';
import logo from '../assets/cdac_logo.jpg';

const ForgotPassword = () => {
    const navigate = useNavigate();

    const [email, setEmail] = useState('');
    const [otp, setOtp] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    // Captcha State
    const [captchaInput, setCaptchaInput] = useState('');
    const [generatedCaptcha, setGeneratedCaptcha] = useState('');

    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [isOtpSending, setIsOtpSending] = useState(false);
    const [otpSent, setOtpSent] = useState(false);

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

    const handleSendOtp = async () => {
        if (!email) {
            alert("Please enter your email address first");
            return;
        }
        if (!email.includes('@')) {
            alert("Please enter a valid email address");
            return;
        }

        if (!captchaInput) {
            alert("Please enter the captcha to send OTP");
            return;
        }

        setIsOtpSending(true);
        try {
            const res = await fetch("http://localhost:8081/auth/send-otp", {
                method: "POST",
                credentials: "include", // Match AuthContext pattern
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    email,
                    captcha: captchaInput
                })
            });

            if (!res.ok) {
                let errorMessage = `Server error: ${res.status}`;
                try {
                    const errorData = await res.json();
                    errorMessage = errorData.message || errorData.error || errorMessage;

                    if ((errorData.message || "").toLowerCase().includes('captcha')) {
                        fetchCaptcha();
                        setCaptchaInput('');
                    }
                } catch (e) {
                    const textError = await res.text();
                    errorMessage = textError || errorMessage;
                    if (errorMessage.toLowerCase().includes('captcha')) {
                        fetchCaptcha();
                        setCaptchaInput('');
                    }
                }
                throw new Error(errorMessage);
            }

            const data = await res.text();
            setOtpSent(true);
            alert(data || `OTP sent to ${email}`);
        } catch (error) {
            console.error("OTP Error:", error);
            alert(`Failed to send OTP: ${error.message}`);
        } finally {
            setIsOtpSending(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!email || !otp || !newPassword || !confirmPassword || !captchaInput) {
            alert("All fields are required");
            return;
        }

        if (captchaInput !== generatedCaptcha) {
            alert("Invalid Captcha! Please try again.");
            generateCaptcha(); // Refresh on error
            setCaptchaInput('');
            return;
        }

        if (newPassword !== confirmPassword) {
            alert("Passwords do not match");
            return;
        }

        setIsLoading(true);

        try {
            const res = await fetch("http://localhost:8081/auth/reset", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    email,
                    otp,
                    newPassword,
                    confirmPassword
                })
            });

            if (!res.ok) {
                const data = await res.text();
                let errorMessage = "Failed to reset password";
                try {
                    const errorData = JSON.parse(data);
                    errorMessage = errorData.message || errorData.error || errorMessage;
                } catch (e) {
                    errorMessage = data || errorMessage;
                }
                throw new Error(errorMessage);
            }

            alert("Password reset successfully! Please login with your new password.");
            navigate('/login');
        } catch (error) {
            console.error("Reset Error:", error);
            alert(error.message || "Something went wrong");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex-center" style={{ minHeight: '100vh', padding: '1rem' }}>
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="card"
                style={{ width: '100%', maxWidth: '400px', position: 'relative' }}
            >
                <Link to="/login" style={{ position: 'absolute', top: '1.5rem', left: '1.5rem', color: 'var(--color-text-muted)' }}>
                    <ArrowLeft size={20} />
                </Link>

                <div style={{ textAlign: 'center', marginBottom: '1rem', marginTop: '1.5rem' }}>
                    <img
                        src={logo}
                        alt="Logo"
                        style={{
                            height: '120px',
                            objectFit: 'contain'
                        }}
                    />
                </div>

                <h1
                    style={{
                        marginBottom: '0.5rem',
                        textAlign: 'center',
                        fontSize: '1.75rem',
                        fontWeight: 700,
                        marginTop: '1rem'
                    }}
                >
                    Reset Password
                </h1>

                <p
                    style={{
                        textAlign: 'center',
                        marginBottom: '1.5rem',
                        color: 'var(--color-text-muted)'
                    }}
                >
                    Enter your details to reset password
                </p>

                <form onSubmit={handleSubmit}>
                    <Input
                        label="Email"
                        type="email"
                        placeholder="Enter your email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />

                    <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '-0.5rem', marginBottom: '1rem' }}>
                        <button
                            type="button"
                            onClick={handleSendOtp}
                            disabled={isOtpSending || otpSent}
                            style={{
                                background: 'transparent',
                                border: 'none',
                                color: otpSent ? 'var(--color-success)' : 'var(--color-primary)',
                                fontWeight: 600,
                                cursor: isOtpSending || otpSent ? 'default' : 'pointer',
                                fontSize: '0.9rem'
                            }}
                        >
                            {isOtpSending ? 'Sending...' : otpSent ? 'OTP Sent' : 'Send OTP'}
                        </button>
                    </div>

                    {/* OTP Field */}
                    <Input
                        label="OTP"
                        type="text"
                        placeholder="Enter OTP sent to email"
                        value={otp}
                        onChange={(e) => setOtp(e.target.value)}
                        required
                        disabled={!otpSent} // Optional: disable until OTP is sent
                    />

                    <Input
                        label="New Password"
                        type={showNewPassword ? "text" : "password"}
                        placeholder="Enter new password"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        required
                        endAdornment={
                            <div onClick={() => setShowNewPassword(!showNewPassword)}>
                                {showNewPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                            </div>
                        }
                    />

                    <Input
                        label="Confirm Password"
                        type={showConfirmPassword ? "text" : "password"}
                        placeholder="Confirm new password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        required
                        endAdornment={
                            <div onClick={() => setShowConfirmPassword(!showConfirmPassword)}>
                                {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                            </div>
                        }
                    />

                    {newPassword && confirmPassword && newPassword !== confirmPassword && (
                        <p style={{ color: 'red', fontSize: '0.8rem', marginTop: '-0.5rem', marginBottom: '1rem' }}>
                            Passwords do not match
                        </p>
                    )}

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

                    <div style={{ marginTop: '1.5rem' }}>
                        <Button type="submit" disabled={isLoading}>
                            {isLoading ? 'Resetting...' : 'Reset Password'}
                        </Button>
                    </div>
                </form>
            </motion.div>
        </div>
    );
};

export default ForgotPassword;
