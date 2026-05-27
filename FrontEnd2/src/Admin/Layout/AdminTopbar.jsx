import { useEffect, useState } from "react";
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
    // Mark all current complaints as seen then navigate
    localStorage.setItem(LAST_SEEN_KEY, String(complaints.length));
    setNewComplaintCount(0);
    navigate("/admin/complaints");
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate("/WelcomeLogin");
  };

  return (
    <header className="topbar-container">
      <div className="topbar-content">
        <div className="d-flex align-items-center gap-3">
          <button
            className="btn d-lg-none p-0 border-0 text-dark"
            onClick={toggleSidebar}
            style={{ fontSize: '1.5rem' }}
          >
            <i className="bi bi-list"></i>
          </button>

          <div className="topbar-title-section" onClick={() => navigate("/admin/dashboard")} style={{ cursor: 'pointer' }}>
            <h5 className="topbar-title">Overview</h5>
            <small className="topbar-subtitle">System Administration</small>
          </div>
        </div>

        <div className="topbar-actions">
          {/* Notification Bell */}
          <div
            className="topbar-icon-btn me-2"
            onClick={handleBellClick}
            title={newComplaintCount > 0 ? `${newComplaintCount} new complaint${newComplaintCount > 1 ? 's' : ''}` : 'No new complaints'}
            style={{ cursor: 'pointer' }}
          >
            <i className="bi bi-bell"></i>
            {newComplaintCount > 0 && (
              <span className="topbar-notif-badge">{newComplaintCount > 99 ? '99+' : newComplaintCount}</span>
            )}
          </div>

          {/* Profile Dropdown */}
          <div className="dropdown">
            <button
              className="topbar-profile-trigger"
              data-bs-toggle="dropdown"
              aria-expanded="false"
              onClick={() => navigate("/admin/profile")}
            >
              <div className="topbar-avatar-circle">
                {userInitials}
              </div>
              <div className="topbar-user-info d-none d-md-block">
                <span className="topbar-user-name">{userDisplayName}</span>
                <span className="topbar-user-role">Super User</span>
              </div>
              <i className="bi bi-chevron-down ms-2 small opacity-50"></i>
            </button>

            <ul className="dropdown-menu dropdown-menu-end topbar-dropdown-menu animate-slide-up">
              <li className="px-3 py-2 border-bottom mb-2">
                <div className="fw-bold small">{userDisplayName}</div>
                <div className="text-muted extra-small">{currentUser?.email || 'admin@cityzen.gov'}</div>
              </li>
              <li>
                <button
                  className="dropdown-item"
                  onClick={() => navigate("/admin/profile")}
                >
                  <i className="bi bi-person me-2"></i> My Profile
                </button>
              </li>
              <li>
                <button
                  className="dropdown-item"
                  onClick={() => navigate("/admin/settings")}
                >
                  <i className="bi bi-gear me-2"></i> Settings
                </button>
              </li>
              <li><hr className="dropdown-divider" /></li>
              <li>
                <button
                  className="dropdown-item text-danger"
                  onClick={handleLogout}
                >
                  <i className="bi bi-box-arrow-right me-2"></i> Logout
                </button>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </header>
  );
};

export default AdminTopbar;
