import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useComplaints } from "../../context/ComplaintContext";
import "./StaffTopbar.css";

const StaffTopbar = ({ toggleSidebar }) => {
  const navigate = useNavigate();
  const { alerts, readAlerts, currentUser, logout } = useComplaints();

  const [weather, setWeather] = useState(null);

  const unreadCount = alerts.filter(alert => !readAlerts.includes(alert.id)).length;

  const userDisplayName = currentUser?.name || "Staff Member";
  const userId = currentUser?.id || "EMP-000";
  const userInitials = userDisplayName.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);

  const handleLogout = () => {
    logout();
    navigate("/WelcomeLogin");
  };

  useEffect(() => {
    const fetchWeather = async (lat, lon, locationName = null) => {
      let displayedName = locationName;
      // If no name provided (i.e. detected location), try to reverse geocode
      if (!displayedName) {
        try {
          const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}`);
          const data = await response.json();
          if (data && data.address) {
            displayedName = data.address.city || data.address.town || data.address.village || "Chennai";
          } else {
            displayedName = "Chennai";
          }
        } catch (error) {
          displayedName = "Chennai";
        }
      }

      try {
        const response = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true`);
        const data = await response.json();
        setWeather({ ...data.current_weather, name: displayedName });
      } catch (err) {
        console.error("Failed to fetch weather", err);
      }
    };

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => fetchWeather(position.coords.latitude, position.coords.longitude),
        () => fetchWeather(13.0827, 80.2707, "Chennai"),
        { enableHighAccuracy: false, timeout: 5000 }
      );
    } else {
      fetchWeather(13.0827, 80.2707, "Chennai");
    }
  }, []);

  return (
    <header className="st-topbar">
      {/* Left: greeting / breadcrumb pill */}
      <div className="st-left">
        <button
          className="btn d-lg-none p-0 border-0 text-dark me-3"
          onClick={toggleSidebar}
          style={{ fontSize: '1.5rem', display: 'flex', alignItems: 'center' }}
        >
          <i className="bi bi-list"></i>
        </button>
        <div className="st-greeting-pill" title="Staff command portal details">
          <i className="bi bi-building-fill st-sun-icon" style={{ color: 'var(--primary)' }}></i>
          <span>Municipal Command • North Chennai</span>
        </div>
      </div>

      {/* Right: actions */}
      <div className="st-right">
        {weather && (
          <div className="st-greeting-pill d-none d-md-inline-flex" style={{ background: '#F0F9FF', border: '1px solid #BAE6FD', color: '#0369A1' }}>
            <i className={`bi bi-${weather.temperature > 30 ? 'sun-fill' : 'cloud-sun-fill'} me-1`} style={{ color: '#0EA5E9' }}></i>
            <span>{weather.name} • {Math.round(weather.temperature)}°C</span>
          </div>
        )}

        {/* Notification bell */}
        <div className="st-bell-wrap" onClick={() => navigate('/staff/alerts')}>
          <button className="st-bell-btn">
            <i className="bi bi-bell-fill"></i>
          </button>
          {unreadCount > 0 && (
            <span className="st-badge">{unreadCount}</span>
          )}
        </div>

        {/* Profile Dropdown */}
        <div className="dropdown">
          <button
            className="st-profile-btn d-flex align-items-center"
            data-bs-toggle="dropdown"
            aria-expanded="false"
            style={{ border: '1.5px solid var(--border)', background: 'var(--bg-soft)', borderRadius: '12px' }}
          >
            <div className="st-profile-text d-none d-md-flex" style={{ marginRight: '10px' }}>
              <span className="st-profile-name">{userDisplayName}</span>
              <span className="st-profile-city">{userId}</span>
            </div>
            <div className="st-avatar">{userInitials}</div>
            <i className="bi bi-chevron-down ms-2 small opacity-50" style={{ fontSize: '0.75rem' }}></i>
          </button>

          <ul className="dropdown-menu dropdown-menu-end st-dropdown-menu animate-slide-up">
            <li className="px-3 py-2 border-bottom mb-2">
              <div className="fw-bold small">{userDisplayName}</div>
              <div className="text-muted extra-small" style={{ fontSize: '0.7rem' }}>{currentUser?.email || 'staff@cityzen.gov'}</div>
            </li>
            <li>
              <button className="dropdown-item" onClick={() => navigate('/staff/profile')}>
                <i className="bi bi-person me-2"></i> My Profile
              </button>
            </li>
            <li>
              <button className="dropdown-item" onClick={() => navigate('/staff/schedule')}>
                <i className="bi bi-calendar-check me-2"></i> Tasks & Schedule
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

export default StaffTopbar;
