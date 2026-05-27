import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Logo from "../Components/Logo";
import { motion } from "framer-motion";
import "./WelcomeLogin.css"; // Reuse landing page styles for consistency

export default function TermsAndConditions() {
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
                        <span className="section-badge">Legal</span>
                        <h2 className="section-title" style={{ fontSize: '2.5rem', color: '#0f172a' }}>Terms & Conditions</h2>
                        <p className="text-muted mt-2">Last updated: May 2026</p>
                    </div>

                    <div style={{ color: '#475569', lineHeight: '1.8', fontSize: '1.05rem' }}>
                        <h4 style={{ color: '#0f172a', fontWeight: '700', marginTop: '2rem', marginBottom: '1rem' }}>1. Acceptance of Terms</h4>
                        <p>By accessing or using the CityZen platform, you agree to be bound by these Terms and Conditions. This platform is provided as an enterprise-grade civic management ecosystem for authorized residents and municipal staff.</p>

                        <h4 style={{ color: '#0f172a', fontWeight: '700', marginTop: '2rem', marginBottom: '1rem' }}>2. User Responsibilities</h4>
                        <p>Users must provide accurate information when reporting grievances or submitting forms. Misuse of the emergency alert system or submission of false information may result in the suspension of access to civic digital services.</p>

                        <h4 style={{ color: '#0f172a', fontWeight: '700', marginTop: '2rem', marginBottom: '1rem' }}>3. Service Availability</h4>
                        <p>While we strive for 99.9% uptime, CityZen operations may occasionally be interrupted for scheduled maintenance or critical updates. Municipal authorities are not liable for delays in physical service resolutions due to unforeseen circumstances.</p>

                        <h4 style={{ color: '#0f172a', fontWeight: '700', marginTop: '2rem', marginBottom: '1rem' }}>4. Payments & Billing</h4>
                        <p>All utility and tax payments processed through CityZen are encrypted. Users are responsible for ensuring sufficient funds. Failed transactions due to banking errors must be resolved with the respective financial institution.</p>
                        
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
