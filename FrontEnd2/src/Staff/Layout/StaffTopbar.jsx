import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useComplaints } from "../../context/ComplaintContext";

import "./StaffTopbar.css";

const StaffTopbar = () => {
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
    <header className="staff-topbar">
      <div className="staff-topbar-left" onClick={() => navigate('/staff/dashboard')} style={{ cursor: 'pointer' }}>
        <h5 className="staff-topbar-title">CityZen Staff Portal</h5>
        <div className="staff-topbar-breadcrumb">
          <span className="staff-topbar-dept">Municipal Command</span>
          <span className="staff-topbar-separator">•</span>
          <span className="staff-topbar-zone">Zone 2 - North Chennai</span>
        </div>
      </div>

      <div className="staff-topbar-right">
        {weather && (
          <div className="staff-topbar-weather animate-fade-in d-none d-md-flex align-items-center me-4">
            <i className={`bi bi-${weather.temperature > 30 ? 'sun-fill text-warning' : 'cloud-sun-fill text-info'} fs-5 me-2`}></i>
            <div className="text-end lh-1">
              <span className="d-block fw-bold small text-dark">{weather.name}</span>
              <span className="d-block small text-muted">{Math.round(weather.temperature)}°C</span>
            </div>
          </div>
        )}

        <div className="staff-topbar-notification-box">
          <button className="staff-topbar-icon-btn ripple" onClick={() => navigate('/staff/alerts')}>
            <i className="bi bi-bell-fill"></i>
            {unreadCount > 0 && (
              <span className="staff-topbar-badge">{unreadCount}</span>
            )}
          </button>
        </div>

        <div className="staff-topbar-profile-section">
          <button
            className="staff-topbar-user-btn ripple"
            onClick={() => navigate('/staff/profile')}
          >
            <div className="staff-topbar-user-info">
              <span className="staff-topbar-user-name">{userDisplayName}</span>
              <span className="staff-topbar-user-id">{userId}</span>
            </div>
            <div className="staff-topbar-avatar">
              <span className="staff-topbar-avatar-text">{userInitials}</span>
            </div>
          </button>
        </div>
      </div>
    </header>
  );
};

export default StaffTopbar;
