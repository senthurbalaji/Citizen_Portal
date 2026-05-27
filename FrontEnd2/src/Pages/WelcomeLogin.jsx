import React, { useEffect } from "react";
import bgGif from "../assets/video/back.gif";
import logo from "../assets/logo/cityzen-logo.png";
import Logo from "../Components/Logo";
import SpotlightNavbar from "../Components/SpotlightNavbar";
import AnimatedButton from "../Components/AnimatedButton";
import CreepyButton from "../Components/CreepyButton";
import "./WelcomeLogin.css";
import "bootstrap-icons/font/bootstrap-icons.css";
import { useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";

export default function WelcomeLogin() {
    const navigate = useNavigate();

    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    const fadeUp = {
        hidden: { opacity: 0, y: 30 },
        visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } }
    };

    const staggerContainer = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: { staggerChildren: 0.2 }
        }
    };

    return (
        <main className="landing-page">
            <header className="landing-header">
                <div className="logo-box" onClick={() => navigate("/")} style={{ cursor: 'pointer' }}>
                    <Logo className="logo-img" style={{ width: '42px', height: '42px' }} />
                    <h1 className="logo-text">CityZen</h1>
                </div>

                <nav className="landing-nav-links">
                    <a href="#features" className="nav-link">Features</a>
                    <a href="#how" className="nav-link">How It Works</a>
                    <a href="/about-us" className="nav-link">About</a>
                    <a href="#contact" className="nav-link">Contact</a>
                    <a href="#Security" className="nav-link">Security</a>
                </nav>

                <div className="header-actions">
                    <button
                        onClick={() => navigate("/login")}
                        className="landing-btn-secondary"
                    >
                        Login
                    </button>
                    <CreepyButton
                        onClick={() => navigate("/signup")}
                        className="creepy-header-btn"
                        coverClassName="creepy-header-cover"
                    >
                        Sign Up
                    </CreepyButton>
                </div>
            </header>

            <section className="landing-hero">
                <motion.div 
                    className="hero-content-wrapper"
                    initial="hidden"
                    animate="visible"
                    variants={staggerContainer}
                >
                    <div className="hero-text-box">
                        <motion.div variants={fadeUp} className="hero-badge-glass">
                            <i className="bi bi-shield-check me-2 text-accent"></i>
                            <span className="fw-semibold">Official Citizen Portal</span>
                        </motion.div>

                        <motion.h2 variants={fadeUp} className="hero-title">
                            <span>Smart City Management,</span>
                            <br />
                            <span className="text-gradient">Unified.</span>
                        </motion.h2>

                        <motion.p variants={fadeUp} className="hero-subtitle">
                            An enterprise-grade civic ecosystem. Streamline issue reporting, manage municipal utilities, and track community services through a single, secure interface.
                        </motion.p>

                        <motion.div variants={fadeUp} className="hero-cta-group">
                            <CreepyButton
                                onClick={() => navigate("/signup")}
                                className="creepy-hero-btn"
                                coverClassName="creepy-hero-cover"
                            >
                                Get Started Now <i className="bi bi-arrow-right-short ms-2 fs-4"></i>
                            </CreepyButton>
                            <button
                                onClick={() => document.getElementById('features').scrollIntoView({ behavior: 'smooth' })}
                                className="landing-btn-outline"
                            >
                                Explore Features
                            </button>
                        </motion.div>
                    </div>

                    <motion.div variants={fadeUp} className="hero-visual-box">
                        <div className="hero-image-wrapper glass-card">
                            <img
                                src={bgGif}
                                alt="Smart City Animation"
                                className="hero-image"
                                loading="lazy"
                            />
                            <div className="hero-glow-effect"></div>
                        </div>
                    </motion.div>
                </motion.div>
            </section>

            <section className="stats-section z-10 relative">
                <div className="stats-grid glass-card">
                    <StatItem count="50K+" label="Active Residents" icon="bi-people" />
                    <StatItem count="12K+" label="Grievances Resolved" icon="bi-check2-circle" />
                    <StatItem count="24/7" label="Platform Uptime" icon="bi-clock-history" />
                    <StatItem count="15min" label="Response SLA" icon="bi-lightning-charge" />
                </div>
            </section>

            <section id="features" className="landing-section">
                <div className="section-header text-center">
                    <span className="section-badge">Civic Services</span>
                    <h3 className="section-title">Everything You Need in One Place</h3>
                    <div className="section-divider"></div>
                    <p className="section-subtitle max-w-2xl mx-auto text-muted">We've modernized how you interact with your local government. No more waiting in lines—just quick, accessible services from your phone or computer.</p>
                </div>

                <div className="features-grid">
                    <FeatureCard
                        icon="bi-file-earmark-text"
                        title="Report Issues Instantly"
                        desc="Notice a pothole or broken streetlight? Snap a photo, drop a pin, and we'll route it to the right department immediately."
                    />
                    <FeatureCard
                        icon="bi-droplet"
                        title="Request Utilities"
                        desc="Easily apply for new water connections, schedule waste pickups, and manage your household services."
                    />
                    <FeatureCard
                        icon="bi-credit-card"
                        title="Pay Bills Online"
                        desc="Securely pay your property taxes and utility bills with zero hassle and get instant digital receipts."
                    />
                    <FeatureCard
                        icon="bi-bar-chart-line"
                        title="Track Progress"
                        desc="No more guessing. Watch the status of your requests update in real-time as our staff gets to work."
                    />
                    <FeatureCard
                        icon="bi-shield-lock"
                        title="Secure & Private"
                        desc="Your personal data is encrypted and protected. We take your privacy just as seriously as you do."
                    />
                    <FeatureCard
                        icon="bi-bell-fill"
                        title="Community Alerts"
                        desc="Receive important notifications about local emergencies, road closures, and neighborhood events."
                    />
                </div>
            </section>

            <section id="capabilities" className="landing-section">
                <div className="capabilities-container">
                    <div className="section-header text-center">
                        <span className="section-badge">Advanced Capabilities</span>
                        <h3 className="section-title">Engineered for Modern Cities</h3>
                        <div className="section-divider"></div>
                        <p className="section-subtitle max-w-2xl mx-auto text-muted">Behind the simple interface lies a robust, enterprise-grade architecture designed to handle complex municipal workflows with ease.</p>
                    </div>

                    <div className="capability-row">
                        <div className="capability-content">
                            <div className="cap-icon"><i className="bi bi-robot"></i></div>
                            <h4>Intelligent Grievance Routing</h4>
                            <p>Gone are the days of lost paperwork and manual sorting. Our system automatically categorizes incoming citizen requests and routes them directly to the specialized department or field worker best equipped to handle them. This drastically reduces response times and eliminates administrative bottlenecks.</p>
                            <ul className="cap-list">
                                <li><i className="bi bi-check-circle-fill"></i> Automated categorization and prioritization</li>
                                <li><i className="bi bi-check-circle-fill"></i> Smart escalation for overdue tickets</li>
                            </ul>
                        </div>
                        <div className="capability-visual glass-card p-6">
                            <div className="mock-ui-box">
                                <div className="mock-ui-header">Ticket #4928 - High Priority</div>
                                <div className="mock-ui-body">
                                    <div className="mock-line w-3/4"></div>
                                    <div className="mock-line w-1/2"></div>
                                    <div className="mock-status routing">Routing to: Public Works...</div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="capability-row reverse">
                        <div className="capability-content">
                            <div className="cap-icon"><i className="bi bi-geo-alt"></i></div>
                            <h4>Geographic Information System (GIS)</h4>
                            <p>Visualize your city's operational health in real-time. Whether it is tracking a water line leak, mapping pothole repairs, or optimizing waste collection routes, our integrated GIS tools give municipal staff the spatial awareness they need to make data-driven field decisions.</p>
                            <ul className="cap-list">
                                <li><i className="bi bi-check-circle-fill"></i> Precision location tagging for citizens</li>
                                <li><i className="bi bi-check-circle-fill"></i> Heatmaps of frequent grievance areas</li>
                            </ul>
                        </div>
                        <div className="capability-visual glass-card p-6">
                            <div className="mock-ui-box">
                                <div className="mock-map">
                                    <i className="bi bi-geo-alt-fill map-pin pin-1"></i>
                                    <i className="bi bi-geo-alt-fill map-pin pin-2"></i>
                                    <i className="bi bi-geo-alt-fill map-pin pin-3"></i>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="capability-row">
                        <div className="capability-content">
                            <div className="cap-icon"><i className="bi bi-shield-lock"></i></div>
                            <h4>Comprehensive Audit Trails</h4>
                            <p>Transparency is the cornerstone of public trust. Every action taken within CityZen—from a citizen submitting a bill payment to an administrator changing system roles—is permanently logged in an immutable, cryptographically secure audit trail, ensuring complete accountability.</p>
                            <ul className="cap-list">
                                <li><i className="bi bi-check-circle-fill"></i> Granular role-based access control (RBAC)</li>
                                <li><i className="bi bi-check-circle-fill"></i> Exportable compliance and activity logs</li>
                            </ul>
                        </div>
                        <div className="capability-visual glass-card p-6">
                            <div className="mock-ui-box">
                                <div className="mock-ui-header">System Audit Log</div>
                                <div className="mock-log-item"><span className="time">10:42 AM</span> Admin updated RBAC policy</div>
                                <div className="mock-log-item"><span className="time">11:15 AM</span> Payment #992 processed</div>
                                <div className="mock-log-item"><span className="time">01:03 PM</span> Ticket #4928 marked resolved</div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <section id="portals" className="landing-section relative">
                <div className="section-bg-glow alt"></div>
                <div className="section-header text-center relative z-10">
                    <span className="section-badge">Built For Everyone</span>
                    <h3 className="section-title">A Connected Community</h3>
                    <div className="section-divider"></div>
                </div>
                
                <div className="portals-grid relative z-10">
                    <div className="portal-card glass-card hover-lift">
                        <div className="portal-icon text-accent"><i className="bi bi-person-badge"></i></div>
                        <h4>For Citizens</h4>
                        <p>Your personal hub for civic life. Raise complaints, pay bills, and stay informed about your neighborhood.</p>
                        <ul className="portal-features">
                            <li><i className="bi bi-check2 text-success"></i> Simple issue reporting</li>
                            <li><i className="bi bi-check2 text-success"></i> Direct utility management</li>
                            <li><i className="bi bi-check2 text-success"></i> Safe digital payments</li>
                        </ul>
                    </div>
                    <div className="portal-card glass-card hover-lift">
                        <div className="portal-icon text-primary"><i className="bi bi-briefcase"></i></div>
                        <h4>For City Staff</h4>
                        <p>A streamlined toolkit to help our municipal workers respond faster and coordinate fieldwork efficiently.</p>
                        <ul className="portal-features">
                            <li><i className="bi bi-check2 text-success"></i> Clear task prioritization</li>
                            <li><i className="bi bi-check2 text-success"></i> On-the-go status updates</li>
                            <li><i className="bi bi-check2 text-success"></i> Easy cross-team routing</li>
                        </ul>
                    </div>
                    <div className="portal-card glass-card hover-lift">
                        <div className="portal-icon text-warning"><i className="bi bi-speedometer2"></i></div>
                        <h4>For Administrators</h4>
                        <p>The control center for city officials to ensure everything runs smoothly and transparently.</p>
                        <ul className="portal-features">
                            <li><i className="bi bi-check2 text-success"></i> Live city-wide analytics</li>
                            <li><i className="bi bi-check2 text-success"></i> Secure staff management</li>
                            <li><i className="bi bi-check2 text-success"></i> Full transparency logs</li>
                        </ul>
                    </div>
                </div>
            </section>

            <section id="how" className="landing-section relative">
                <div className="section-bg-glow"></div>
                <div className="section-header text-center relative z-10">
                    <span className="section-badge">How It Works</span>
                    <h3 className="section-title">Three Simple Steps</h3>
                    <div className="section-divider"></div>
                </div>

                <div className="steps-grid relative z-10">
                    <StepCard num="01" icon="bi-person-plus" title="Create an Account"
                        desc="Sign up securely using your local address to verify your residency and get started." />
                    <StepCard num="02" icon="bi-chat-right-text" title="Submit a Request"
                        desc="Whether it's a bill payment or a neighborhood concern, just fill out a quick form." />
                    <StepCard num="03" icon="bi-stars" title="We Handle the Rest"
                        desc="Our team gets notified immediately. Track the resolution right from your dashboard." />
                </div>
            </section>

            <section id="Security" className="landing-section">
                <div className="security-banner glass-card">
                    <div className="security-content">
                        <span className="section-badge">Privacy First</span>
                        <h3 className="security-title">We Take Your Trust Seriously</h3>
                        <p className="security-desc">
                            We use bank-level encryption to ensure your personal data, payments, and communications remain strictly confidential and safe.
                        </p>
                        <div className="tech-badges">
                            <span className="glass-badge"><i className="bi bi-lock me-2"></i>End-to-End Encryption</span>
                            <span className="glass-badge"><i className="bi bi-person-check me-2"></i>Privacy Protected</span>
                            <span className="glass-badge"><i className="bi bi-file-earmark-lock me-2"></i>Secure Backups</span>
                        </div>
                    </div>
                    <div className="security-visual">
                        <div className="shield-container">
                            <i className="bi bi-shield-lock-fill shield-icon"></i>
                            <div className="shield-ring ring-1"></div>
                            <div className="shield-ring ring-2"></div>
                            <div className="shield-ring ring-3"></div>
                        </div>
                    </div>
                </div>
            </section>

            <section id="contact" className="landing-section">
                <div className="section-header text-center">
                    <span className="section-badge">Get in Touch</span>
                    <h3 className="section-title">We're Here to Help</h3>
                    <div className="section-divider"></div>
                </div>
                    <div className="contact-grid">
                        <div className="contact-card glass-card">
                            <div className="contact-icon"><i className="bi bi-envelope-at"></i></div>
                            <h4>Email Us</h4>
                            <p>support@cityzen.gov</p>
                        </div>
                        <div className="contact-card glass-card">
                            <div className="contact-icon"><i className="bi bi-telephone-outbound"></i></div>
                            <h4>Call Support</h4>
                            <p>1-800-CITYZEN</p>
                        </div>
                        <div className="contact-card glass-card">
                            <div className="contact-icon"><i className="bi bi-geo-alt"></i></div>
                            <h4>Headquarters</h4>
                            <p>Global Civic Operations</p>
                        </div>
                </div>
            </section>



            <footer className="landing-footer">
                <div className="footer-grid">
                    <div className="footer-brand">
                        <div className="logo-box mb-4">
                            <Logo className="logo-img" style={{ width: '42px', height: '42px', filter: 'brightness(0) invert(1)' }} />
                            <h4 className="logo-text text-xl">CityZen</h4>
                        </div>
                        <p className="footer-desc">Elevating urban governance through secure digital ecosystems and citizen-centric technology. Smarter cities, empowered people.</p>
                    </div>

                    <div className="footer-links-col">
                        <h5>Platform</h5>
                        <ul>
                            <li><a href="#features">Features</a></li>
                            <li><a href="#how">How it Works</a></li>
                            <li><Link to="/about-us">About Us</Link></li>
                        </ul>
                    </div>

                    <div className="footer-links-col">
                        <h5>Support</h5>
                        <ul>
                            <li><a href="#Security">Security Overview</a></li>
                            <li><a href="#contact">Contact Support</a></li>
                            <li><Link to="/privacy">Privacy Policy</Link></li>
                            <li><Link to="/terms">Terms & Conditions</Link></li>
                        </ul>
                    </div>

                    <div className="footer-contact-col">
                        <h5>Reach Us</h5>
                        <ul>
                            <li><i className="bi bi-envelope me-2 text-accent"></i> support@cityzen.gov</li>
                            <li><i className="bi bi-telephone me-2 text-accent"></i> 1-800-CITYZEN</li>
                            <li><i className="bi bi-geo-alt me-2 text-accent"></i> Global Civic Operations</li>
                        </ul>
                    </div>
                </div>
                <div className="footer-bottom">
                    <p>&copy; {new Date().getFullYear()} CityZen. All rights reserved.</p>
                    <div className="social-links">
                        <a href="#"><i className="bi bi-twitter-x"></i></a>
                        <a href="#"><i className="bi bi-linkedin"></i></a>
                        <a href="#"><i className="bi bi-github"></i></a>
                    </div>
                </div>
            </footer>
        </main>
    );
}

function StatItem({ count, label, icon }) {
    return (
        <div className="stat-item text-center">
            <div className="stat-icon glass-icon">
                <i className={`bi ${icon}`}></i>
            </div>
            <h4 className="stat-count text-gradient">{count}</h4>
            <p className="stat-label">{label}</p>
        </div>
    );
}

function FeatureCard({ icon, title, desc }) {
    return (
        <div className="feature-card glass-card hover-lift">
            <div className="feature-icon glass-icon">
                <i className={`bi ${icon}`}></i>
            </div>
            <h4 className="feature-title">{title}</h4>
            <p className="feature-desc">{desc}</p>
        </div>
    );
}

function StepCard({ icon, title, desc, num }) {
    return (
        <div className="step-card glass-card hover-lift">
            <div className="step-number">{num}</div>
            <div className="step-icon glass-icon">
                <i className={`bi ${icon}`}></i>
            </div>
            <h4 className="step-title">{title}</h4>
            <p className="step-desc">{desc}</p>
        </div>
    );
}
