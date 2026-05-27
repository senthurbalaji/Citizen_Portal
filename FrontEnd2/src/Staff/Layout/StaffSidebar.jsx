import { NavLink } from "react-router-dom";
import logo from "../../assets/logo/cityzen-logo.png";
import Logo from "../../Components/Logo";
import "./StaffSidebar.css";

const StaffSidebar = () => {
  return (
    <aside className="sidebar-container">
      {/* Logo Section */}
      <div className="sidebar-header">
        <Logo className="sidebar-logo" style={{ width: '32px', height: '32px' }} />
        <span className="sidebar-brand">CityZen</span>
      </div>

      <nav className="sidebar-nav">
        <NavLink
          to="/staff/dashboard"
          className={({ isActive }) => `sidebar-link ${isActive ? "active" : ""}`}
        >
          <i className="bi bi-speedometer2"></i>
          Dashboard
        </NavLink>

        <NavLink
          to="/staff/schedule"
          className={({ isActive }) => `sidebar-link ${isActive ? "active" : ""}`}
        >
          <i className="bi bi-calendar-check"></i>
          Tasks & Schedule
        </NavLink>

        <NavLink
          to="/staff/history"
          className={({ isActive }) => `sidebar-link ${isActive ? "active" : ""}`}
        >
          <i className="bi bi-clock-history"></i>
          Task History
        </NavLink>

        <NavLink
          to="/staff/services"
          className={({ isActive }) => `sidebar-link ${isActive ? "active" : ""}`}
        >
          <i className="bi bi-gear-wide-connected"></i>
          Service Requests
        </NavLink>

        <NavLink
          to="/staff/alerts"
          className={({ isActive }) => `sidebar-link ${isActive ? "active" : ""}`}
        >
          <i className="bi bi-bell"></i>
          City Alerts
        </NavLink>

        <NavLink
          to="/staff/news"
          className={({ isActive }) => `sidebar-link ${isActive ? "active" : ""}`}
        >
          <i className="bi bi-newspaper"></i>
          News Feed
        </NavLink>

        <NavLink
          to="/staff/profile"
          className={({ isActive }) => `sidebar-link ${isActive ? "active" : ""}`}
        >
          <i className="bi bi-person-circle"></i>
          Profile
        </NavLink>
      </nav>

      <div className="sidebar-footer">
        <div className="p-3 rounded-3 bg-soft-primary border border-primary-subtle">
          <p className="text-secondary text-uppercase fw-bold mb-2" style={{ fontSize: '0.7rem' }}>Status</p>
          <div className="d-flex align-items-center text-success fw-bold small">
            <i className="bi bi-circle-fill me-2" style={{ fontSize: '8px' }}></i>
            <span>Connected Online</span>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default StaffSidebar;
