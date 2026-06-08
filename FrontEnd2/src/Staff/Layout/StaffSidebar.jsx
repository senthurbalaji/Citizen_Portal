import { NavLink } from "react-router-dom";
import Logo from "../../Components/Logo";
import "./StaffSidebar.css";

const NAV_ITEMS = [
  { to: "/staff/dashboard", icon: "grid-1x2-fill", label: "Dashboard" },
  { to: "/staff/schedule", icon: "calendar-check-fill", label: "Tasks & Schedule" },
  { to: "/staff/history", icon: "clock-history", label: "Task History" },
  { to: "/staff/services", icon: "lightning-charge-fill", label: "Service Requests" },
  { to: "/staff/alerts", icon: "bell-fill", label: "City Alerts" },
  { to: "/staff/news", icon: "newspaper", label: "News Feed" },
  { to: "/staff/profile", icon: "person-circle", label: "Profile" },
];

const StaffSidebar = ({ isOpen, toggleSidebar }) => {
  const closeSidebarOnMobile = () => {
    if (window.innerWidth < 1024) {
      toggleSidebar();
    }
  };

  return (
    <aside className={`ss-sidebar ${isOpen ? 'ss-sidebar--open' : ''}`}>
      {/* Brand */}
      <div className="ss-brand">
        <div className="ss-brand-logo">
          <Logo style={{ width: '28px', height: '28px' }} />
        </div>
        <span className="ss-brand-name">CityZen Staff</span>
      </div>

      {/* Section label */}
      <div className="ss-section-label">Command Menu</div>

      {/* Nav links */}
      <nav className="ss-nav">
        {NAV_ITEMS.map(({ to, icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) => `ss-link${isActive ? ' ss-link--active' : ''}`}
            onClick={closeSidebarOnMobile}
          >
            <span className="ss-link-icon">
              <i className={`bi bi-${icon}`}></i>
            </span>
            <span className="ss-link-label">{label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Footer Status Card */}
      <div className="ss-footer">
        <div className="ss-status-card">
          <div className="ss-status-icon"><i className="bi bi-shield-fill-check"></i></div>
          <div>
            <div className="ss-status-title">System Status</div>
            <div className="ss-status-badge online">
              <span className="pulse-dot"></span>
              Connected
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default StaffSidebar;
