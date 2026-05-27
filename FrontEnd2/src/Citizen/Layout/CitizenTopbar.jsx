import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useComplaints } from "../../context/ComplaintContext";
import "./CitizenTopbar.css";

const CitizenTopbar = () => {
  const navigate = useNavigate();
  const { alerts, readAlerts, currentUser } = useComplaints();
  const [weatherData, setWeatherData] = useState(null);

  useEffect(() => {
    // Fetch quick weather for topbar
    const fetchWeather = async (lat, lon) => {
      try {
        const response = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true`);
        const data = await response.json();

        let city = "Local";
        try {
          // Attempt reverse geocoding for city name
          const geoRes = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}`);
          const geoData = await geoRes.json();
          if (geoData?.address) {
            city = geoData.address.city || geoData.address.town || geoData.address.county || geoData.address.state_district || "Local";
          }
        } catch { /* ignore geo error */ }

        if (data?.current_weather) {
          setWeatherData({ temp: Math.round(data.current_weather.temperature), city });
        }
      } catch (e) { console.error("Weather fetch failed", e); }
    };

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        pos => fetchWeather(pos.coords.latitude, pos.coords.longitude),
        () => fetchWeather(11.0168, 76.9558), // Default Coimbatore fallback
        { timeout: 5000 }
      );
    } else {
      fetchWeather(11.0168, 76.9558);
    }
  }, []);

  const unreadCount = alerts.filter(a => !readAlerts.includes(a.id)).length;
  const displayName = currentUser?.name || "Citizen";
  const userCity = currentUser?.city || "Registered Citizen";
  const initials = displayName.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  const today = new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' });

  return (
    <header className="ct-topbar">
      {/* Left: greeting */}
      <div className="ct-left">
        <div className="ct-greeting-pill" title={today}>
          <i className={`bi bi-${weatherData && weatherData.temp < 25 ? 'cloud-sun-fill' : 'sun-fill'} ct-sun-icon`}></i>
          <span>
            {weatherData ? `${weatherData.city} • ${weatherData.temp}°C` : today}
          </span>
        </div>
      </div>

      {/* Right: actions */}
      <div className="ct-right">

        {/* New Report shortcut */}
        <button className="ct-new-report-btn" onClick={() => navigate('/citizen/raise-complaint')}>
          <i className="bi bi-plus-lg me-1"></i>
          New Report
        </button>

        {/* Notification bell */}
        <div className="ct-bell-wrap" onClick={() => navigate('/citizen/alerts')}>
          <button className="ct-bell-btn">
            <i className="bi bi-bell-fill"></i>
          </button>
          {unreadCount > 0 && (
            <span className="ct-badge">{unreadCount > 9 ? '9+' : unreadCount}</span>
          )}
        </div>

        {/* Profile */}
        <button className="ct-profile-btn" onClick={() => navigate('/citizen/profile')}>
          <div className="ct-profile-text">
            <span className="ct-profile-name">{displayName}</span>
            <span className="ct-profile-city">{userCity}</span>
          </div>
          <div className="ct-avatar">{initials}</div>
        </button>
      </div>
    </header>
  );
};

export default CitizenTopbar;
