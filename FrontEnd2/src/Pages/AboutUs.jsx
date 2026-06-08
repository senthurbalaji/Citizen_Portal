import React from 'react';
import { useNavigate } from 'react-router-dom';
import Logo from "../Components/Logo";
import AnimatedButton from "../Components/AnimatedButton";
import "./AboutUs.css"; // Dedicated styles for About Us page

const AboutUs = () => {
    const navigate = useNavigate();

    return (
        <div className="about-page-container">
            <div className="section-header text-center mb-5 animate-slide-up" style={{ position: 'relative', zIndex: 2 }}>
                <div className="logo-box mb-4 d-flex justify-content-center">
                    <Logo className="logo-img" style={{ height: '60px', width: '60px' }} />
                </div>
                <h2 className="fw-extrabold text-slate-900" style={{ fontFamily: 'Plus Jakarta Sans', fontSize: '2.5rem', fontWeight: 800, letterSpacing: '-1px' }}>About CityZen</h2>
                <div className="divider mx-auto" style={{ width: '60px', height: '4px', background: 'var(--primary)', borderRadius: '2px', marginTop: '1rem' }}></div>
            </div>

            <div className="container" style={{ maxWidth: '1100px', margin: '0 auto', position: 'relative', zIndex: 2 }}>
                <div className="about-card mb-5">
                    <div className="row g-5 align-items-center">
                        <div className="col-lg-7">
                            <h4 className="gradient-text mb-4" style={{ color: 'var(--primary)', fontWeight: 800, fontSize: '1.5rem' }}>Our Mission</h4>
                            <p className="lead" style={{ fontSize: '1.15rem', color: '#334155', fontWeight: 500 }}>
                                CityZen is more than just a portal; it's a movement towards
                                digital democracy. We bridge the gap between citizens
                                and municipal administration through technology that
                                is transparent, efficient, and accessible to all.
                            </p>
                            <p className="mt-4 text-slate-600">
                                Founded in 2024, our platform aims to transform urban
                                management by giving every resident a powerful voice
                                in their city's development.
                            </p>
                        </div>
                        <div className="col-lg-5 text-center d-none d-lg-block">
                            <i className="bi bi-buildings" style={{ fontSize: '8rem', color: 'var(--primary)', opacity: 0.15 }}></i>
                        </div>
                    </div>
                </div>

                <div className="about-grid">
                    <div className="about-card">
                        <div className="about-feature-icon">
                            <i className="bi bi-shield-lock"></i>
                        </div>
                        <h4>Secure & Private</h4>
                        <p>Built with enterprise-grade security, ensuring citizen data privacy through advanced encryption and role-based access control.</p>
                    </div>
                    <div className="about-card">
                        <div className="about-feature-icon">
                            <i className="bi bi-lightning-charge"></i>
                        </div>
                        <h4>Real-time Resolution</h4>
                        <p>Our intelligent routing system ensures that every grievance reaches the right department instantly for rapid response.</p>
                    </div>
                    <div className="about-card">
                        <div className="about-feature-icon">
                            <i className="bi bi-graph-up-arrow"></i>
                        </div>
                        <h4>Data-Driven City</h4>
                        <p>We provide municipal authorities with actionable insights to optimize resource allocation and improve public infrastructure.</p>
                    </div>
                </div>

                <div className="features-list-card mb-5">
                    <h4 className="mb-5 text-center fw-extrabold" style={{ fontFamily: 'Plus Jakarta Sans', fontWeight: 800 }}>Key Features of the Application</h4>
                    <div className="row g-4">
                        <div className="col-md-6 col-lg-4">
                            <div className="feature-list-item">
                                <i className="bi bi-check-circle-fill"></i>
                                <span>Multi-role Dashboards (Citizen, Staff, Admin)</span>
                            </div>
                        </div>
                        <div className="col-md-6 col-lg-4">
                            <div className="feature-list-item">
                                <i className="bi bi-check-circle-fill"></i>
                                <span>Automated Service Booking & Tracking</span>
                            </div>
                        </div>
                        <div className="col-md-6 col-lg-4">
                            <div className="feature-list-item">
                                <i className="bi bi-check-circle-fill"></i>
                                <span>Emergency Broadcast & Smart Alerts</span>
                            </div>
                        </div>
                        <div className="col-md-6 col-lg-4">
                            <div className="feature-list-item">
                                <i className="bi bi-check-circle-fill"></i>
                                <span>AI-Assisted Complaint Validation</span>
                            </div>
                        </div>
                        <div className="col-md-6 col-lg-4">
                            <div className="feature-list-item">
                                <i className="bi bi-check-circle-fill"></i>
                                <span>Interactive News & Community Portal</span>
                            </div>
                        </div>
                        <div className="col-md-6 col-lg-4">
                            <div className="feature-list-item">
                                <i className="bi bi-check-circle-fill"></i>
                                <span>Digital ID Verification (Aadhaar Integration)</span>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="text-center mt-5" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2rem' }}>
                    <AnimatedButton 
                        className="auth-submit-btn" 
                        onClick={() => navigate(-1)} 
                        style={{ maxWidth: '260px', margin: '0 auto' }}
                    >
                        <i className="bi bi-arrow-left me-2"></i> Go Back to Portal
                    </AnimatedButton>

                    <div className="text-secondary text-center mt-3">
                        <p className="mb-1" style={{ fontSize: '0.9rem' }}>Technical Inquiries: tech@cityzen.gov.in</p>
                        <p style={{ fontSize: '0.85rem' }}>© 2026 CityZen Portal. Crafted for Smart Cities.</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AboutUs;
