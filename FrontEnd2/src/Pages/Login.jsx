import React, { useState, useContext } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";

import Logo from "../Components/Logo";
import AnimatedButton from "../Components/AnimatedButton";
import { ComplaintContext } from "../context/ComplaintContext.jsx";

import "./login.css";

const Login = () => {
    const [inputName, setInputName] = useState("");
    const [password, setPassword] = useState("");
    const [touched, setTouched] = useState({});
    const [error, setError] = useState("");

    const { login, showToast } = useContext(ComplaintContext);
    const navigate = useNavigate();

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        if (name === "inputName") setInputName(value);
        if (name === "password") setPassword(value);
    };

    const handleBlur = (e) => {
        const { name } = e.target;
        setTouched(prev => ({ ...prev, [name]: true }));
    };

    const getFieldErrors = () => {
        const errors = {};
        if (touched.inputName) {
            if (!inputName.trim()) {
                errors.inputName = "Email, ID or Username is required.";
            }
        }
        if (touched.password) {
            if (!password) {
                errors.password = "Password is required.";
            }
        }
        return errors;
    };

    const errors = getFieldErrors();

    const handleLogin = async (e) => {
        e.preventDefault();
        setError("");

        // Touch all fields to trigger validation styles
        setTouched({ inputName: true, password: true });

        if (!inputName.trim() || !password) {
            const validationMsg = "Please fill out all required fields.";
            setError(validationMsg);
            showToast(validationMsg, "error");
            return;
        }

        try {
            const user = await login({
                email: inputName,
                password: password
            });

            if (user) {
                if (user.role === 'admin') navigate("/admin/dashboard");
                else if (user.role === 'staff') navigate("/staff/dashboard");
                else navigate("/citizen/dashboard");
            } else {
                // Fallback attempt to read from storage if login didn't return (unlikely given current logic)
                const storedUser = JSON.parse(localStorage.getItem('user'));
                if (storedUser) {
                    if (storedUser.role === 'admin') navigate("/admin/dashboard");
                    else if (storedUser.role === 'staff') navigate("/staff/dashboard");
                    else navigate("/citizen/dashboard");
                } else {
                    navigate("/citizen/dashboard"); // Default fallback
                }
            }

        } catch (err) {
            console.error(err);
            const failMsg = "Invalid credentials. Please try again.";
            setError(failMsg);
            showToast(failMsg, "error");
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
        <div className="auth-page-container">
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

            <div className="auth-form-wrapper">
                <motion.div
                    className="auth-card"
                    variants={containerVariants}
                    initial="hidden"
                    animate="visible"
                >
                    <motion.div className="auth-header text-center" variants={itemVariants}>
                        <h2 className="auth-title">Welcome Back</h2>
                        <p className="auth-subtitle">Sign in to your CityZen account</p>
                    </motion.div>

                    {error && (
                        <motion.div
                            className="alert alert-danger py-2.5 small text-center mb-3 border-0 bg-soft-danger text-danger"
                            role="alert"
                            style={{ borderRadius: '12px', border: '1px solid rgba(239, 68, 68, 0.2)' }}
                            animate={{ x: [0, -10, 10, -10, 10, -5, 5, 0] }}
                            transition={{ duration: 0.5 }}
                        >
                            <i className="bi bi-exclamation-triangle-fill me-2"></i>
                            {error}
                        </motion.div>
                    )}

                    <form className="auth-form" onSubmit={handleLogin}>
                        <motion.div className="auth-form-group" variants={itemVariants}>
                            <label className="auth-form-label">Email, ID or Username</label>
                            <div className="position-relative">
                                <input
                                    type="text"
                                    name="inputName"
                                    className={`auth-form-control ${touched.inputName ? (errors.inputName ? 'is-invalid' : 'is-valid') : ''}`}
                                    placeholder="name@cityzen.gov"
                                    value={inputName}
                                    onChange={handleInputChange}
                                    onBlur={handleBlur}
                                    required
                                />
                                <i className="bi bi-envelope auth-input-icon"></i>
                            </div>
                            {touched.inputName && errors.inputName && (
                                <div className="invalid-feedback-custom">
                                    <i className="bi bi-exclamation-circle-fill"></i> {errors.inputName}
                                </div>
                            )}
                        </motion.div>

                        <motion.div className="auth-form-group" variants={itemVariants}>
                            <div className="d-flex justify-content-between align-items-center mb-1">
                                <label className="auth-form-label mb-0">Password</label>
                                <Link to="/forgot-page" className="small auth-link text-decoration-none" style={{ fontSize: '0.8rem' }}>Forgot Password?</Link>
                            </div>
                            <div className="position-relative">
                                <input
                                    type="password"
                                    name="password"
                                    className={`auth-form-control ${touched.password ? (errors.password ? 'is-invalid' : 'is-valid') : ''}`}
                                    placeholder="Enter the Password"
                                    value={password}
                                    onChange={handleInputChange}
                                    onBlur={handleBlur}
                                    required
                                />
                                <i className="bi bi-shield-lock auth-input-icon"></i>
                            </div>
                            {touched.password && errors.password && (
                                <div className="invalid-feedback-custom">
                                    <i className="bi bi-exclamation-circle-fill"></i> {errors.password}
                                </div>
                            )}
                        </motion.div>

                        <motion.div className="mt-4" variants={itemVariants}>
                            <AnimatedButton
                                type="submit"
                                className="auth-submit-btn"
                            >
                                Sign In to Portal
                            </AnimatedButton>
                        </motion.div>
                    </form>

                    <motion.div className="auth-footer text-center" variants={itemVariants}>
                        <p className="auth-footer-text mb-2">
                            Don't have an account? <Link to="/signup" className="auth-link">Get Started</Link>
                        </p>
                        <button
                            className="auth-back-btn mt-2 d-flex align-items-center justify-content-center w-100"
                            onClick={() => navigate("/")}
                        >
                            <i className="bi bi-arrow-left me-2"></i> Return to Main Hub
                        </button>
                    </motion.div>
                </motion.div>
            </div>
        </div>
    );
};

export default Login;
