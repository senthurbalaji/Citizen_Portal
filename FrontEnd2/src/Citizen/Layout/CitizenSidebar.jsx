import { NavLink, useNavigate } from "react-router-dom";
import Logo from "../../Components/Logo";
import "./CitizenSidebar.css";

const NAV_ITEMS = [
  { to: "/citizen/dashboard", icon: "grid-1x2-fill", label: "Dashboard" },
  { to: "/citizen/raise-complaint", icon: "file-earmark-plus-fill", label: "Report an Issue" },
  { to: "/citizen/services", icon: "lightning-charge-fill", label: "Utility Services" },
  { to: "/citizen/alerts", icon: "bell-fill", label: "City Alerts" },
  { to: "/citizen/news", icon: "newspaper", label: "News Feed" },
  { to: "/citizen/profile", icon: "person-circle", label: "My Profile" },
];

const CitizenSidebar = ({ isOpen, toggleSidebar }) => {
  const navigate = useNavigate();

  const closeSidebarOnMobile = () => {
    if (window.innerWidth < 1024) {
      toggleSidebar();
    }
  };

  return (
    <aside className={`cs-sidebar ${isOpen ? 'cs-sidebar--open' : ''}`}>
      {/* Brand */}
      <div className="cs-brand">
        <div className="cs-brand-logo">
          <Logo style={{ width: '28px', height: '28px' }} />
        </div>
        <span className="cs-brand-name">CityZen</span>
      </div>

      {/* Section label */}
      <div className="cs-section-label">Main Menu</div>

      {/* Nav links */}
      <nav className="cs-nav">
        {NAV_ITEMS.map(({ to, icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) => `cs-link${isActive ? ' cs-link--active' : ''}`}
            onClick={closeSidebarOnMobile}
          >
            <span className="cs-link-icon">
              <i className={`bi bi-${icon}`}></i>
            </span>
            <span className="cs-link-label">{label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Footer help card */}
      <div className="cs-footer">
        <div className="cs-help-card">
          <div className="cs-help-icon"><i className="bi bi-headset"></i></div>
          <div>
            <div className="cs-help-title">Need Help?</div>
            <div className="cs-help-sub">Our team is ready to assist</div>
          </div>
          <button className="cs-help-btn" onClick={() => { navigate('/about-us'); closeSidebarOnMobile(); }}>
            <i className="bi bi-arrow-right"></i>
          </button>
        </div>
      </div>
    </aside>
  );
};

export default CitizenSidebar;
