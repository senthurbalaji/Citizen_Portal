import { NavLink } from "react-router-dom";
import logo from "../../assets/logo/cityzen-logo.png";
import Logo from "../../Components/Logo";
import "./AdminSidebar.css";

const AdminSidebar = ({ isOpen, toggleSidebar }) => {
  const closeSidebarOnMobile = () => {
    if (window.innerWidth < 1024) {
      toggleSidebar();
    }
  };

  return (
    <aside className={`sidebar-container ${isOpen ? 'open' : ''}`}>
      {/* Logo Section */}
      <div className="sidebar-header">
        <Logo className="sidebar-logo" style={{ width: '32px', height: '32px' }} />
        <span className="sidebar-brand">CityZen Admin</span>
      </div>

      <div className="sidebar-nav">
        {/* Dashboard */}
        <NavLink
          to="/admin/dashboard"
          className={({ isActive }) => `sidebar-link ${isActive ? "active" : ""}`}
          onClick={closeSidebarOnMobile}
        >
          <i className="bi bi-grid-1x2-fill"></i> Dashboard
        </NavLink>

        {/* User Management */}
        <div className="sidebar-section-title">People</div>
        <NavLink
          to="/admin/users/staff"
          className={({ isActive }) => `sidebar-link ${isActive ? "active" : ""}`}
          onClick={closeSidebarOnMobile}
        >
          <i className="bi bi-people-fill"></i> Manage Staff
        </NavLink>
        <NavLink
          to="/admin/users/citizens"
          className={({ isActive }) => `sidebar-link ${isActive ? "active" : ""}`}
          onClick={closeSidebarOnMobile}
        >
          <i className="bi bi-person-badge-fill"></i> Citizens
        </NavLink>

        {/* Reports */}
        <div className="sidebar-section-title">Operations</div>
        <NavLink
          to="/admin/complaints"
          className={({ isActive }) => `sidebar-link ${isActive ? "active" : ""}`}
          onClick={closeSidebarOnMobile}
        >
          <i className="bi bi-inbox-fill"></i> Complaints
        </NavLink>

        {/* Services */}
        <div className="sidebar-section-title">Services</div>
        <NavLink
          to="/admin/services/bookings"
          className={({ isActive }) => `sidebar-link ${isActive ? "active" : ""}`}
          onClick={closeSidebarOnMobile}
        >
          <i className="bi bi-bag-check-fill"></i> Utility Bookings
        </NavLink>

        {/* Departments */}
        <div className="sidebar-section-title">Infrastructure</div>
        <NavLink
          to="/admin/department/emergency"
          className={({ isActive }) => `sidebar-link ${isActive ? "active" : ""}`}
          onClick={closeSidebarOnMobile}
        >
          <i className="bi bi-cone-striped"></i> Emergency Alerts
        </NavLink>
        <NavLink
          to="/admin/department/schedule"
          className={({ isActive }) => `sidebar-link ${isActive ? "active" : ""}`}
          onClick={closeSidebarOnMobile}
        >
          <i className="bi bi-calendar-check-fill"></i> Scheduled Maintenance
        </NavLink>

        {/* Communication */}
        <div className="sidebar-section-title">Communication</div>
        <NavLink
          to="/admin/alerts/send"
          className={({ isActive }) => `sidebar-link ${isActive ? "active" : ""}`}
          onClick={closeSidebarOnMobile}
        >
          <i className="bi bi-broadcast"></i> Broadcast Alerts
        </NavLink>
        <NavLink
          to="/admin/alerts/news"
          className={({ isActive }) => `sidebar-link ${isActive ? "active" : ""}`}
          onClick={closeSidebarOnMobile}
        >
          <i className="bi bi-newspaper"></i> City News
        </NavLink>

        <div className="sidebar-section-title">Account</div>
        <NavLink
          to="/admin/profile"
          className={({ isActive }) => `sidebar-link ${isActive ? "active" : ""}`}
          onClick={closeSidebarOnMobile}
        >
          <i className="bi bi-person-circle"></i> My Profile
        </NavLink>
      </div>
    </aside>
  );
};

export default AdminSidebar;
