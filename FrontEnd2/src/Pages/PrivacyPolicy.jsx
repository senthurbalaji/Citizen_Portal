import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Logo from "../Components/Logo";
import { motion } from "framer-motion";
import "./WelcomeLogin.css"; // Reuse landing page styles for consistency

export default function PrivacyPolicy() {
    const navigate = useNavigate();

    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    const fadeUp = {
        hidden: { opacity: 0, y: 30 },
        visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } }
    };

    return (
        <main className="landing-page" style={{ background: '#f8fafc', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
            <header className="landing-header" style={{ position: 'sticky', background: '#ffffff' }}>
                <div className="logo-box" onClick={() => navigate("/")} style={{ cursor: 'pointer' }}>
                    <Logo className="logo-img" style={{ width: '42px', height: '42px' }} />
                    <h1 className="logo-text">CityZen</h1>
                </div>
                <nav className="landing-nav-links">
                    <a href="/#features" className="nav-link">Features</a>
                    <button onClick={() => navigate("/login")} className="landing-btn-secondary">Login</button>
                </nav>
            </header>

            <section className="landing-section" style={{ flex: 1, paddingTop: '4rem' }}>
                <motion.div 
                    initial="hidden"
                    animate="visible"
                    variants={fadeUp}
                    className="glass-card" 
                    style={{ maxWidth: '900px', margin: '0 auto', padding: '4rem', background: '#ffffff', borderRadius: '16px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}
                >
                    <div className="text-center mb-5">
                        <span className="section-badge">Privacy First</span>
                        <h2 className="section-title" style={{ fontSize: '2.5rem', color: '#0f172a' }}>Privacy Policy</h2>
                        <p className="text-muted mt-2">Transparency and Accountability</p>
                    </div>

                    <div style={{ color: '#475569', lineHeight: '1.8', fontSize: '1.05rem' }}>
                        <h4 style={{ color: '#0f172a', fontWeight: '700', marginTop: '2rem', marginBottom: '1rem' }}>1. Data Collection</h4>
                        <p>CityZen collects essential citizen data including contact information, verifiable identification details, and geographical coordinates for grievance reporting. This ensures accurate departmental routing and valid identity management across our ecosystem.</p>

                        <h4 style={{ color: '#0f172a', fontWeight: '700', marginTop: '2rem', marginBottom: '1rem' }}>2. Usage of Information</h4>
                        <p>Collected data is strictly utilized for municipal service optimization, emergency alerts, and administrative resolution tracking. We do not sell or share citizen data with third-party commercial entities under any circumstances.</p>

                        <h4 style={{ color: '#0f172a', fontWeight: '700', marginTop: '2rem', marginBottom: '1rem' }}>3. Security Measures</h4>
                        <p>We employ enterprise-grade encryption (AES-256) and granular Role-Based Access Control (RBAC) to ensure that only authorized municipal staff can access relevant data fragments necessary for their specific duties.</p>

                        <h4 style={{ color: '#0f172a', fontWeight: '700', marginTop: '2rem', marginBottom: '1rem' }}>4. Citizen Rights</h4>
                        <p>As a citizen within the CityZen network, you retain the right to audit your data footprint, request corrections to your municipal profile, and receive clarity on how your reports are handled within the government ecosystem.</p>
                        
                        <div className="mt-5 pt-4 border-top text-center">
                            <button onClick={() => navigate(-1)} className="landing-btn-secondary">
                                <i className="bi bi-arrow-left me-2"></i> Go Back
                            </button>
                        </div>
                    </div>
                </motion.div>
            </section>

            <footer className="landing-footer" style={{ marginTop: 'auto' }}>
                <div className="footer-bottom" style={{ borderTop: 'none', paddingTop: '1rem' }}>
                    <p>&copy; {new Date().getFullYear()} CityZen. All rights reserved.</p>
                </div>
            </footer>
        </main>
    );
}
