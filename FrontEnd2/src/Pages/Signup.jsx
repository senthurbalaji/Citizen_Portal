import React, { useState, useContext } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";

import Logo from "../Components/Logo";
import AnimatedButton from "../Components/AnimatedButton";
import { ComplaintContext } from "../context/ComplaintContext.jsx";
import api from "../api/api";

import "./login.css";
import "./Signup.css";

export default function Signup() {
    const navigate = useNavigate();
    const { registerCitizen, showToast } = useContext(ComplaintContext);

    // Clear any existing session to prevent interference
    React.useEffect(() => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
    }, []);

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        city: '',
        password: '',
        confirmPassword: '',
        aadhaar: ''
    });

    const [touched, setTouched] = useState({});
    const [verifying, setVerifying] = useState(false);
    const [isVerified, setIsVerified] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState(""); // State for form-wide errors

    const handleInputChange = (e) => {
        const { name, value } = e.target;

        // Enforce numeric only for aadhaar and phone
        if (name === 'aadhaar' || name === 'phone') {
            if (/^\d*$/.test(value)) {
                setFormData(prev => ({ ...prev, [name]: value }));
            }
        } else {
            setFormData(prev => ({ ...prev, [name]: value }));
        }
    };

    const handleBlur = (e) => {
        const { name } = e.target;
        setTouched(prev => ({ ...prev, [name]: true }));
    };

    const handleAadhaarVerify = async () => {
        setError("");
        setTouched(prev => ({ ...prev, aadhaar: true }));

        if (!formData.aadhaar || formData.aadhaar.length !== 12) {
            setError("Enter a valid 12-digit Aadhaar number.");
            return;
        }

        setVerifying(true);
        try {
            // Check if Aadhaar exists in backend
            const response = await api.get(`/api/auth/check-aadhaar/${formData.aadhaar}`);

            if (response.data === true) {
                showToast("Aadhaar number already registered! Please login.", "error");
                setIsVerified(false);
            } else {
                // Aadhaar not found, so it's valid for new registration
                setIsVerified(true);
                showToast("Aadhaar Verified Successfully. You may proceed.", "success");
            }
        } catch (error) {
            console.error(error);
            showToast("Verification failed. Please try again.", "error");
            setIsVerified(false);
        } finally {
            setVerifying(false);
        }
    };

    const getFieldErrors = () => {
        const errors = {};

        if (touched.aadhaar) {
            if (!formData.aadhaar) {
                errors.aadhaar = "Aadhaar number is required.";
            } else if (formData.aadhaar.length !== 12) {
                errors.aadhaar = "Aadhaar must be exactly 12 digits.";
            }
        }

        if (touched.name) {
            if (!formData.name.trim()) {
                errors.name = "Full Name is required.";
            } else if (formData.name.trim().length < 3) {
                errors.name = "Name must be at least 3 characters.";
            }
        }

        if (touched.email) {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!formData.email) {
                errors.email = "Email address is required.";
            } else if (!emailRegex.test(formData.email)) {
                errors.email = "Please enter a valid email address.";
            }
        }

        if (touched.phone) {
            const phoneRegex = /^[0-9]{10}$/;
            if (!formData.phone) {
                errors.phone = "Contact number is required.";
            } else if (!phoneRegex.test(formData.phone)) {
                errors.phone = "Phone number must be exactly 10 digits.";
            }
        }

        if (touched.city) {
            if (!formData.city.trim()) {
                errors.city = "Residential address is required.";
            }
        }

        if (touched.password) {
            if (!formData.password) {
                errors.password = "Password is required.";
            } else if (formData.password.length < 8) {
                errors.password = "Password must be at least 8 characters.";
            }
        }

        if (touched.confirmPassword) {
            if (!formData.confirmPassword) {
                errors.confirmPassword = "Confirm password is required.";
            } else if (formData.password !== formData.confirmPassword) {
                errors.confirmPassword = "Passwords do not match.";
            }
        }

        return errors;
    };

    const errors = getFieldErrors();

    const validateForm = () => {
        setError("");

        // Mark all fields as touched to trigger inline warnings
        const allTouched = {
            name: true,
            email: true,
            phone: true,
            city: true,
            password: true,
            confirmPassword: true,
            aadhaar: true
        };
        setTouched(allTouched);

        if (!isVerified) {
            const msg = "Please verify your Aadhaar number first.";
            setError(msg);
            showToast(msg, "error");
            return false;
        }

        if (formData.name.trim().length < 3) {
            const msg = "Name must be at least 3 characters long.";
            setError(msg);
            showToast(msg, "error");
            return false;
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(formData.email)) {
            const msg = "Please enter a valid email address.";
            setError(msg);
            showToast(msg, "error");
            return false;
        }

        const phoneRegex = /^[0-9]{10}$/;
        if (!phoneRegex.test(formData.phone)) {
            const msg = "Phone number must be exactly 10 digits.";
            setError(msg);
            showToast(msg, "error");
            return false;
        }

        if (formData.password.length < 8) {
            const msg = "Password must be at least 8 characters long.";
            setError(msg);
            showToast(msg, "error");
            return false;
        }

        if (formData.password !== formData.confirmPassword) {
            const msg = "Passwords do not match.";
            setError(msg);
            showToast(msg, "error");
            return false;
        }

        return true;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!validateForm()) {
            return;
        }

        const registerData = {
            name: formData.name,
            email: formData.email,
            password: formData.password,
            aadhaarNumber: formData.aadhaar,
            mobileNumber: formData.phone,
            address: formData.city
        };

        setIsSubmitting(true);
        try {
            await registerCitizen(registerData);
            navigate("/login");
        } catch (err) {
            const errMsg = "Signup failed. Ensure email/Aadhaar is not already in use.";
            setError(errMsg);
            showToast(errMsg, "error");
            console.error("Signup failed", err);
        } finally {
            setIsSubmitting(false);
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
                staggerChildren: 0.06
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
                    className="auth-card signup-card-wide"
                    variants={containerVariants}
                    initial="hidden"
                    animate="visible"
                >
                    <motion.div className="auth-header text-center" variants={itemVariants}>
                        <h2 className="auth-title">Create Account</h2>
                        <p className="auth-subtitle">Join the CityZen network</p>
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

                    <form className="auth-form" onSubmit={handleSubmit}>
                        <div className="row g-3 text-start">
                            <motion.div className="col-12" variants={itemVariants}>
                                <div className="auth-form-group mb-1">
                                    <label className="auth-form-label">Aadhaar Number (12-Digit)</label>
                                    <div className="auth-input-wrapper position-relative text-center d-flex gap-2">
                                        <input
                                            type="text"
                                            name="aadhaar"
                                            className={`auth-form-control no-icon ${touched.aadhaar ? (errors.aadhaar ? 'is-invalid' : (isVerified ? 'is-valid' : '')) : ''} ${isVerified ? 'bg-light' : ''}`}
                                            placeholder="XXXX-XXXX-XXXX"
                                            maxLength="12"
                                            value={formData.aadhaar}
                                            onChange={handleInputChange}
                                            onBlur={handleBlur}
                                            disabled={isVerified}
                                            required
                                        />
                                        {!isVerified ? (
                                            <button
                                                type="button"
                                                className="auth-verify-btn"
                                                onClick={handleAadhaarVerify}
                                                disabled={verifying}
                                            >
                                                {verifying ? (
                                                    <><span className="spinner-border spinner-border-sm me-2"></span>Checking</>
                                                ) : 'Verify'}
                                            </button>
                                        ) : (
                                            <span className="auth-verified-badge">
                                                <i className="bi bi-patch-check-fill"></i> Verified
                                            </span>
                                        )}
                                    </div>
                                    {touched.aadhaar && errors.aadhaar && (
                                        <div className="invalid-feedback-custom">
                                            <i className="bi bi-exclamation-circle-fill"></i> {errors.aadhaar}
                                        </div>
                                    )}
                                    {isVerified && !errors.aadhaar && (
                                        <div className="mt-1 text-success animate-fade-in small font-semibold">
                                            <i className="bi bi-check-circle-fill me-1"></i> Aadhaar Authorized
                                        </div>
                                    )}
                                </div>
                            </motion.div>

                            <motion.div className="col-md-6" variants={itemVariants}>
                                <div className="auth-form-group mb-1">
                                    <label className="auth-form-label">Full Name</label>
                                    <div className="position-relative">
                                        <input
                                            type="text"
                                            name="name"
                                            className={`auth-form-control ${touched.name ? (errors.name ? 'is-invalid' : 'is-valid') : ''}`}
                                            placeholder="Enter Full Name"
                                            value={formData.name}
                                            onChange={handleInputChange}
                                            onBlur={handleBlur}
                                            required
                                        />
                                        <i className="bi bi-person auth-input-icon"></i>
                                    </div>
                                    {touched.name && errors.name && (
                                        <div className="invalid-feedback-custom">
                                            <i className="bi bi-exclamation-circle-fill"></i> {errors.name}
                                        </div>
                                    )}
                                </div>
                            </motion.div>

                            <motion.div className="col-md-6" variants={itemVariants}>
                                <div className="auth-form-group mb-1">
                                    <label className="auth-form-label">Email Address</label>
                                    <div className="position-relative">
                                        <input
                                            type="email"
                                            name="email"
                                            className={`auth-form-control ${touched.email ? (errors.email ? 'is-invalid' : 'is-valid') : ''}`}
                                            placeholder="name@example.com"
                                            value={formData.email}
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
                                </div>
                            </motion.div>

                            <motion.div className="col-md-6" variants={itemVariants}>
                                <div className="auth-form-group mb-1">
                                    <label className="auth-form-label">Contact Number</label>
                                    <div className="position-relative">
                                        <input
                                            type="tel"
                                            name="phone"
                                            className={`auth-form-control ${touched.phone ? (errors.phone ? 'is-invalid' : 'is-valid') : ''}`}
                                            placeholder="10-digit Number"
                                            value={formData.phone}
                                            onChange={handleInputChange}
                                            onBlur={handleBlur}
                                            maxLength="10"
                                            required
                                        />
                                        <i className="bi bi-telephone auth-input-icon"></i>
                                    </div>
                                    {touched.phone && errors.phone && (
                                        <div className="invalid-feedback-custom">
                                            <i className="bi bi-exclamation-circle-fill"></i> {errors.phone}
                                        </div>
                                    )}
                                </div>
                            </motion.div>

                            <motion.div className="col-md-6" variants={itemVariants}>
                                <div className="auth-form-group mb-1">
                                    <label className="auth-form-label">Residential Address</label>
                                    <div className="position-relative">
                                        <input
                                            type="text"
                                            name="city"
                                            className={`auth-form-control ${touched.city ? (errors.city ? 'is-invalid' : 'is-valid') : ''}`}
                                            placeholder="Enter address"
                                            value={formData.city}
                                            onChange={handleInputChange}
                                            onBlur={handleBlur}
                                            required
                                        />
                                        <i className="bi bi-geo-alt auth-input-icon"></i>
                                    </div>
                                    {touched.city && errors.city && (
                                        <div className="invalid-feedback-custom">
                                            <i className="bi bi-exclamation-circle-fill"></i> {errors.city}
                                        </div>
                                    )}
                                </div>
                            </motion.div>

                            <motion.div className="col-md-6" variants={itemVariants}>
                                <div className="auth-form-group mb-1">
                                    <label className="auth-form-label">Password</label>
                                    <div className="position-relative">
                                        <input
                                            type="password"
                                            name="password"
                                            className={`auth-form-control ${touched.password ? (errors.password ? 'is-invalid' : 'is-valid') : ''}`}
                                            placeholder="Min 8 chars"
                                            value={formData.password}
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
                                </div>
                            </motion.div>

                            <motion.div className="col-md-6" variants={itemVariants}>
                                <div className="auth-form-group mb-1">
                                    <label className="auth-form-label">Confirm Password</label>
                                    <div className="position-relative">
                                        <input
                                            type="password"
                                            name="confirmPassword"
                                            className={`auth-form-control ${touched.confirmPassword ? (errors.confirmPassword ? 'is-invalid' : 'is-valid') : ''}`}
                                            placeholder="Re-type password"
                                            value={formData.confirmPassword}
                                            onChange={handleInputChange}
                                            onBlur={handleBlur}
                                            required
                                        />
                                        <i className="bi bi-shield-check auth-input-icon"></i>
                                    </div>
                                    {touched.confirmPassword && errors.confirmPassword && (
                                        <div className="invalid-feedback-custom">
                                            <i className="bi bi-exclamation-circle-fill"></i> {errors.confirmPassword}
                                        </div>
                                    )}
                                </div>
                            </motion.div>
                        </div>

                        <motion.div className="mt-4" variants={itemVariants}>
                            <AnimatedButton
                                type="submit"
                                className="auth-submit-btn"
                                disabled={isSubmitting}
                            >
                                {isSubmitting ? 'Creating Account...' : 'Create Your Account'}
                            </AnimatedButton>
                        </motion.div>
                    </form>

                    <motion.div className="auth-footer text-center mt-3 pt-3" variants={itemVariants}>
                        <p className="auth-footer-text mb-1">
                            Already have an account? <Link to="/login" className="auth-link">Sign In</Link>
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
}
