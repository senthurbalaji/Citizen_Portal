import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useComplaints } from "../../context/ComplaintContext";
import "./AdminTopbar.css";

const LAST_SEEN_KEY = "admin_last_seen_complaint_count";

const AdminTopbar = ({ toggleSidebar }) => {
  const navigate = useNavigate();
  const { currentUser, complaints } = useComplaints();

  const userDisplayName = currentUser?.name || "System Admin";
  const userInitials = userDisplayName.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);

  // --- Notification Badge Logic ---
  const [newComplaintCount, setNewComplaintCount] = useState(0);

  useEffect(() => {
    if (!complaints || complaints.length === 0) return;
    const lastSeen = parseInt(localStorage.getItem(LAST_SEEN_KEY) || "0", 10);
    const current = complaints.length;
    const unseen = Math.max(0, current - lastSeen);
    setNewComplaintCount(unseen);
  }, [complaints]);

  const handleBellClick = () => {
    localStorage.setItem(LAST_SEEN_KEY, String(complaints.length));
    setNewComplaintCount(0);
    navigate("/admin/complaints");
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate("/WelcomeLogin");
  };

  return (
    <header className="at-topbar">
      {/* Left: greeting / breadcrumb pill */}
      <div className="at-left">
        <button
          className="btn d-lg-none p-0 border-0 text-dark me-3"
          onClick={toggleSidebar}
          style={{ fontSize: '1.5rem', display: 'flex', alignItems: 'center' }}
        >
          <i className="bi bi-list"></i>
        </button>
        <div className="at-greeting-pill" title="Admin Control Dashboard">
          <i className="bi bi-shield-fill-check at-sun-icon" style={{ color: 'var(--primary)' }}></i>
          <span>Overview • System Administration</span>
        </div>
      </div>

      {/* Right: actions */}
      <div className="at-right">
        {/* Notification bell */}
        <div className="at-bell-wrap" onClick={handleBellClick}>
          <button className="at-bell-btn">
            <i className="bi bi-bell-fill"></i>
          </button>
          {newComplaintCount > 0 && (
            <span className="at-badge">{newComplaintCount > 99 ? '99+' : newComplaintCount}</span>
          )}
        </div>

        {/* Profile Dropdown */}
        <div className="dropdown">
          <button
            className="at-profile-btn d-flex align-items-center"
            data-bs-toggle="dropdown"
            aria-expanded="false"
            style={{ border: '1.5px solid var(--border)', background: 'var(--bg-soft)', borderRadius: '12px' }}
          >
            <div className="at-profile-text d-none d-md-flex" style={{ marginRight: '10px' }}>
              <span className="at-profile-name">{userDisplayName}</span>
              <span className="at-profile-city">Super User</span>
            </div>
            <div className="at-avatar">{userInitials}</div>
            <i className="bi bi-chevron-down ms-2 small opacity-50" style={{ fontSize: '0.75rem' }}></i>
          </button>

          <ul className="dropdown-menu dropdown-menu-end at-dropdown-menu animate-slide-up">
            <li className="px-3 py-2 border-bottom mb-2">
              <div className="fw-bold small">{userDisplayName}</div>
              <div className="text-muted extra-small" style={{ fontSize: '0.7rem' }}>{currentUser?.email || 'admin@cityzen.gov'}</div>
            </li>
            <li>
              <button className="dropdown-item" onClick={() => navigate('/admin/profile')}>
                <i className="bi bi-person me-2"></i> My Profile
              </button>
            </li>
            <li>
              <button className="dropdown-item" onClick={() => navigate('/admin/complaints')}>
                <i className="bi bi-inbox-fill me-2"></i> Complaints Control
              </button>
            </li>
            <li><hr className="dropdown-divider" /></li>
            <li>
              <button className="dropdown-item text-danger" onClick={handleLogout}>
                <i className="bi bi-box-arrow-right me-2"></i> Sign Out
              </button>
            </li>
          </ul>
        </div>
      </div>
    </header>
  );
};

export default AdminTopbar;
