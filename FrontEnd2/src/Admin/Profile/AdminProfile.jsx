import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useComplaints } from "../../context/ComplaintContext";
import "./AdminProfile.css";

const AdminProfile = () => {
    const navigate = useNavigate();
    const { currentUser, logout, fetchUserProfile } = useComplaints();

    useEffect(() => {
        fetchUserProfile();
    }, []);

    if (!currentUser) {
        return <div className="p-5 text-center mt-5"><span className="spinner-border text-primary" role="status"></span><p className="mt-2 text-muted">Loading profile...</p></div>;
    }

    const adminData = currentUser;

    const handleLogout = () => {
        logout();
        navigate("/WelcomeLogin");
    };

    return (
        <div className="container-fluid admin-profile-container">
            <div className="admin-profile-header d-flex justify-content-between align-items-center">
                <div>
                    <h3 className="admin-profile-title">Admin Profile</h3>
                    <p className="admin-profile-subtitle">Your personal account and security settings.</p>
                </div>
            </div>

            <div className="row g-4">
                <div className="col-lg-4">
                    <div className="admin-profile-card">
                        <div className="admin-profile-icon-wrapper">
                            <i className="bi bi-shield-lock-fill admin-profile-icon"></i>
                        </div>
                        <h4 className="admin-profile-name">{adminData.name}</h4>
                        <p className="admin-profile-credentials">{adminData.role?.toUpperCase()}</p>

                        <div className="admin-profile-actions">
                            <button
                                className="admin-profile-btn-logout ripple w-100"
                                onClick={handleLogout}
                            >
                                <i className="bi bi-power me-2"></i>
                                Logout
                            </button>
                        </div>
                    </div>
                </div>

                <div className="col-lg-8">
                    <div className="admin-profile-details-card">
                        <h5 className="admin-profile-card-title">
                            <i className="bi bi-person-lines-fill text-accent"></i>
                            Account Details
                        </h5>
                        <div className="row g-4">
                            <div className="col-md-6">
                                <label className="admin-profile-label">Full Name</label>
                                <p className="admin-profile-value">{adminData.name}</p>
                            </div>
                            <div className="col-md-6">
                                <label className="admin-profile-label">Username</label>
                                <p className="admin-profile-value">{adminData.username || adminData.email}</p>
                            </div>
                            <div className="col-md-6">
                                <label className="admin-profile-label">Role</label>
                                <p className="admin-profile-value text-accent">{adminData.role?.toUpperCase()}</p>
                            </div>
                            <div className="col-md-6">
                                <label className="admin-profile-label">Last Login</label>
                                <p className="admin-profile-value text-muted small">{adminData.lastLogin || "Securely Logged In"}</p>
                            </div>
                            <div className="col-md-6">
                                <label className="admin-profile-label">Account Status</label>
                                <p className="admin-profile-value text-success">
                                    <i className="bi bi-shield-check-fill me-1"></i> {adminData.status || "Authenticated"}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminProfile;
