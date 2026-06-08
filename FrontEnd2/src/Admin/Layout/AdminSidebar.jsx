import { NavLink } from "react-router-dom";
import Logo from "../../Components/Logo";
import "./AdminSidebar.css";

const AdminSidebar = ({ isOpen, toggleSidebar }) => {
  const closeSidebarOnMobile = () => {
    if (window.innerWidth < 1024) {
      toggleSidebar();
    }
  };

  return (
    <aside className={`ad-sidebar ${isOpen ? 'ad-sidebar--open' : ''}`}>
      {/* Logo Section */}
      <div className="ad-brand">
        <div className="ad-brand-logo">
          <Logo style={{ width: '28px', height: '28px' }} />
        </div>
        <span className="ad-brand-name">CityZen Admin</span>
      </div>

      <div className="ad-section-label">Main Menu</div>

      <nav className="ad-nav">
        {/* Dashboard */}
        <NavLink
          to="/admin/dashboard"
          className={({ isActive }) => `ad-link${isActive ? ' ad-link--active' : ''}`}
          onClick={closeSidebarOnMobile}
        >
          <span className="ad-link-icon"><i className="bi bi-grid-1x2-fill"></i></span>
          <span className="ad-link-label">Dashboard</span>
        </NavLink>

        {/* User Management */}
        <div className="ad-section-label">People</div>
        <NavLink
          to="/admin/users/staff"
          className={({ isActive }) => `ad-link${isActive ? ' ad-link--active' : ''}`}
          onClick={closeSidebarOnMobile}
        >
          <span className="ad-link-icon"><i className="bi bi-people-fill"></i></span>
          <span className="ad-link-label">Manage Staff</span>
        </NavLink>
        <NavLink
          to="/admin/users/citizens"
          className={({ isActive }) => `ad-link${isActive ? ' ad-link--active' : ''}`}
          onClick={closeSidebarOnMobile}
        >
          <span className="ad-link-icon"><i className="bi bi-person-badge-fill"></i></span>
          <span className="ad-link-label">Citizens</span>
        </NavLink>

        {/* Reports */}
        <div className="ad-section-label">Operations</div>
        <NavLink
          to="/admin/complaints"
          className={({ isActive }) => `ad-link${isActive ? ' ad-link--active' : ''}`}
          onClick={closeSidebarOnMobile}
        >
          <span className="ad-link-icon"><i className="bi bi-inbox-fill"></i></span>
          <span className="ad-link-label">Complaints</span>
        </NavLink>

        {/* Services */}
        <div className="ad-section-label">Services</div>
        <NavLink
          to="/admin/services/bookings"
          className={({ isActive }) => `ad-link${isActive ? ' ad-link--active' : ''}`}
          onClick={closeSidebarOnMobile}
        >
          <span className="ad-link-icon"><i className="bi bi-bag-check-fill"></i></span>
          <span className="ad-link-label">Utility Bookings</span>
        </NavLink>

        {/* Departments */}
        <div className="ad-section-label">Infrastructure</div>
        <NavLink
          to="/admin/department/emergency"
          className={({ isActive }) => `ad-link${isActive ? ' ad-link--active' : ''}`}
          onClick={closeSidebarOnMobile}
        >
          <span className="ad-link-icon"><i className="bi bi-cone-striped"></i></span>
          <span className="ad-link-label">Emergency Alerts</span>
        </NavLink>
        <NavLink
          to="/admin/department/schedule"
          className={({ isActive }) => `ad-link${isActive ? ' ad-link--active' : ''}`}
          onClick={closeSidebarOnMobile}
        >
          <span className="ad-link-icon"><i className="bi bi-calendar-check-fill"></i></span>
          <span className="ad-link-label">Scheduled Maintenance</span>
        </NavLink>

        {/* Communication */}
        <div className="ad-section-label">Communication</div>
        <NavLink
          to="/admin/alerts/send"
          className={({ isActive }) => `ad-link${isActive ? ' ad-link--active' : ''}`}
          onClick={closeSidebarOnMobile}
        >
          <span className="ad-link-icon"><i className="bi bi-broadcast"></i></span>
          <span className="ad-link-label">Broadcast Alerts</span>
        </NavLink>
        <NavLink
          to="/admin/alerts/news"
          className={({ isActive }) => `ad-link${isActive ? ' ad-link--active' : ''}`}
          onClick={closeSidebarOnMobile}
        >
          <span className="ad-link-icon"><i className="bi bi-newspaper"></i></span>
          <span className="ad-link-label">City News</span>
        </NavLink>

        <div className="ad-section-label">Account</div>
        <NavLink
          to="/admin/profile"
          className={({ isActive }) => `ad-link${isActive ? ' ad-link--active' : ''}`}
          onClick={closeSidebarOnMobile}
        >
          <span className="ad-link-icon"><i className="bi bi-person-circle"></i></span>
          <span className="ad-link-label">My Profile</span>
        </NavLink>
      </nav>

      {/* Footer System Node Status Card */}
      <div className="ad-footer">
        <div className="ad-status-card">
          <div className="ad-status-icon"><i className="bi bi-cpu-fill"></i></div>
          <div>
            <div className="ad-status-title">System Node</div>
            <div className="ad-status-badge online">
              <span className="pulse-dot"></span>
              All Nominal
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default AdminSidebar;
