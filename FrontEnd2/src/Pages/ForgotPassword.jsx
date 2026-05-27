import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { useComplaints } from "../context/ComplaintContext";
import Logo from "../Components/Logo";
import AnimatedButton from "../Components/AnimatedButton";
import "./login.css";

const ForgotPassword = () => {
    const { resetPassword } = useComplaints(); // Use context
    const [email, setEmail] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [touched, setTouched] = useState({});
    const [submitted, setSubmitted] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const navigate = useNavigate();

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        if (name === "email") setEmail(value);
        if (name === "newPassword") setNewPassword(value);
    };

    const handleBlur = (e) => {
        const { name } = e.target;
        setTouched(prev => ({ ...prev, [name]: true }));
    };

    const getFieldErrors = () => {
        const errors = {};
        if (touched.email) {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!email) {
                errors.email = "Email address is required.";
            } else if (!emailRegex.test(email)) {
                errors.email = "Please enter a valid email address.";
            }
        }
        if (touched.newPassword) {
            if (!newPassword) {
                errors.newPassword = "New password is required.";
            } else if (newPassword.length < 6) {
                errors.newPassword = "Password must be at least 6 characters.";
            }
        }
        return errors;
    };

    const errors = getFieldErrors();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        // Touch all fields to show validation warnings
        setTouched({ email: true, newPassword: true });

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!email || !emailRegex.test(email) || !newPassword || newPassword.length < 6) {
            setError("Please resolve form validation errors before resetting.");
            return;
        }

        setLoading(true);
        try {
            await resetPassword(email, newPassword);
            setSubmitted(true);
        } catch (err) {
            setError(err.message || "Password reset failed. Please check your email and try again.");
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const containerVariants = {
        hidden: { opacity: 0, y: 30 },
        visible: {
            opacity: 1,
            y: 0,
            transition: {
                duration: 0.6,
                ease: [0.16, 1, 0.3, 1], // easeOutExpo
                staggerChildren: 0.08
            }
        }
    };

    const itemVariants = {
        hidden: { opacity: 0, y: 15 },
        visible: {
            opacity: 1,
            y: 0,
            transition: { duration: 0.5, ease: "easeOut" }
        }
    };

    return (
        <main className="auth-page-container">
            {/* Header branding matching landing page */}
            <header className="auth-header-nav">
                <div className="logo-box" onClick={() => navigate("/")} style={{ cursor: 'pointer' }}>
                    <Logo className="logo-img" style={{ width: '42px', height: '42px' }} />
                    <h1 className="logo-text">CityZen</h1>
                </div>
                <button
                    onClick={() => navigate("/")}
                    className="landing-btn-secondary d-flex align-items-center gap-2"
                >
                    <i className="bi bi-house-door"></i> Back to Hub
                </button>
            </header>

            {/* Centered card */}
            <div className="auth-form-wrapper">
                <motion.div
                    className="auth-card"
                    variants={containerVariants}
                    initial="hidden"
                    animate="visible"
                >
                    <motion.div className="auth-header text-center" variants={itemVariants}>
                        <h2 className="auth-title">Reset Password</h2>
                        <p className="auth-subtitle">Create a new password for your account</p>
                    </motion.div>

                    {error && (
                        <motion.div
                            className="alert alert-danger py-2 small text-center mb-3 border-0 bg-soft-danger text-danger"
                            role="alert"
                            style={{ borderRadius: '12px' }}
                            variants={itemVariants}
                        >
                            <i className="bi bi-exclamation-triangle-fill me-2"></i>
                            {error}
                        </motion.div>
                    )}

                    {!submitted ? (
                        <form className="auth-form" onSubmit={handleSubmit}>
                            <motion.div className="auth-form-group" variants={itemVariants}>
                                <label className="auth-form-label">Registered Email</label>
                                <div className="position-relative">
                                    <input
                                        type="email"
                                        name="email"
                                        className={`auth-form-control ${touched.email ? (errors.email ? 'is-invalid' : 'is-valid') : ''}`}
                                        placeholder="name@cityzen.gov"
                                        value={email}
                                        onChange={handleInputChange}
                                        onBlur={handleBlur}
                                        required
                                    />
                                    <i className="bi bi-envelope auth-input-icon"></i>
                                </div>
                                {touched.email && errors.email && (
                                    <div className="invalid-feedback-custom">
                                        <i className="bi bi-exclamation-circle-fill"></i> {errors.email}
                                    </div>
                                )}
                            </motion.div>

                            <motion.div className="auth-form-group mt-3" variants={itemVariants}>
                                <label className="auth-form-label">New Password</label>
                                <div className="position-relative">
                                    <input
                                        type="password"
                                        name="newPassword"
                                        className={`auth-form-control ${touched.newPassword ? (errors.newPassword ? 'is-invalid' : 'is-valid') : ''}`}
                                        placeholder="Enter new password"
                                        value={newPassword}
                                        onChange={handleInputChange}
                                        onBlur={handleBlur}
                                        required
                                        minLength={6}
                                    />
                                    <i className="bi bi-lock auth-input-icon"></i>
                                </div>
                                {touched.newPassword && errors.newPassword && (
                                    <div className="invalid-feedback-custom">
                                        <i className="bi bi-exclamation-circle-fill"></i> {errors.newPassword}
                                    </div>
                                )}
                            </motion.div>

                            <motion.div className="mt-4" variants={itemVariants}>
                                <AnimatedButton
                                    type="submit"
                                    className="auth-submit-btn"
                                    disabled={loading}
                                >
                                    {loading ? 'Resetting...' : 'Reset Password'}
                                </AnimatedButton>
                            </motion.div>
                        </form>
                    ) : (
                        <div className="text-center py-4">
                            <motion.div className="mb-4" style={{ position: 'relative', display: 'inline-block' }} variants={itemVariants}>
                                <div className="bg-success bg-opacity-10 p-4 rounded-circle d-inline-flex">
                                    <i className="bi bi-check-lg text-success" style={{ fontSize: "2.5rem" }}></i>
                                </div>
                            </motion.div>
                            <motion.h4 className="fw-800 text-blue-900 mb-2" variants={itemVariants}>Password Reset Successful</motion.h4>
                            <motion.p className="text-muted small mb-4" variants={itemVariants}>You can now login with your new password.</motion.p>
                            <motion.div variants={itemVariants}>
                                <AnimatedButton
                                    className="auth-submit-btn"
                                    onClick={() => navigate("/login")}
                                >
                                    Return to Sign In
                                </AnimatedButton>
                            </motion.div>
                        </div>
                    )}

                    <motion.div className="auth-footer text-center mt-4" variants={itemVariants}>
                        <button
                            className="auth-back-btn d-flex align-items-center justify-content-center w-100"
                            onClick={() => navigate("/login")}
                        >
                            <i className="bi bi-arrow-left me-2"></i> Back to Login Portal
                        </button>
                    </motion.div>
                </motion.div>
            </div>
        </main>
    );
};

export default ForgotPassword;
