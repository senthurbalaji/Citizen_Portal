import React, { useState } from "react";
import { useComplaints } from "../../context/ComplaintContext";
import "./CitizenAlerts.css";

const CitizenAlerts = () => {
  const { alerts, markAsRead, readAlerts } = useComplaints();
  const [filter, setFilter] = useState("all");

  const handleMarkAsRead = (id) => {
    markAsRead(id);
  };

  const getAlertStyle = (type) => {
    switch (type) {
      case 'danger': return { icon: 'exclamation-triangle-fill', class: 'danger', btn: 'btn-outline-danger' };
      case 'warning': return { icon: 'cone-striped', class: 'warning', btn: 'btn-outline-warning' };
      case 'info': return { icon: 'info-circle-fill', class: 'info', btn: 'btn-outline-info' };
      default: return { icon: 'bell-fill', class: 'primary', btn: 'btn-outline-primary' };
    }
  };

  /* Show all alerts, but sort unread first or keep date order? 
     Let's keep original order for now or filter. */
  const filteredAlerts = filter === "all"
    ? alerts
    : alerts.filter(a => a.type === filter);

  return (
    <div className="container-fluid citizen-alerts-container">
      <div className="citizen-alerts-header d-flex justify-content-between align-items-center">
        <div className="d-flex align-items-center">
          <div className="citizen-alerts-header-icon-box">
            <i className="bi bi-megaphone-fill fs-4"></i>
          </div>
          <div>
            <h4 className="citizen-alerts-title">City Alerts</h4>
            <p className="citizen-alerts-subtitle">Stay updated on important city announcements</p>
          </div>
        </div>
      </div>

      <div className="citizen-alerts-filters">
        {['all', 'danger', 'warning', 'info'].map(type => (
          <button
            key={type}
            onClick={() => setFilter(type)}
            className={`btn citizen-alerts-filter-btn ${filter === type ? 'active' : ''} ${type === 'danger' ? 'btn-outline-danger' :
              type === 'warning' ? 'btn-outline-warning' :
                type === 'info' ? 'btn-outline-info' : 'btn-outline-primary'
              }`}
          >
            {type === 'danger' ? 'Emergency' : type === 'warning' ? 'Maintenance' : type === 'info' ? 'General' : 'All Alerts'}
          </button>
        ))}
      </div>

      <div className="row g-4 text-start">
        {filteredAlerts.length > 0 ? (
          filteredAlerts.map((alert) => {
            const style = getAlertStyle(alert.type);
            const isRead = readAlerts.includes(alert.id);

            return (
              <div className="col-12" key={alert.id}>
                <div className={`card dashboard-card citizen-alert-card ${style.class} ${isRead ? 'opacity-75' : ''}`}>
                  <div className="citizen-alert-body">
                    <div className={`citizen-alert-icon-wrapper ${style.class}`}>
                      <i className={`bi bi-${style.icon} fs-3`}></i>
                    </div>
                    <div className="flex-grow-1">
                      <div className="d-flex justify-content-between align-items-center mb-1">
                        <h6 className={`citizen-alert-type-label ${style.class}`}>
                          {alert.type === 'danger' ? 'Emergency' : alert.type === 'warning' ? 'Maintenance' : 'General'}
                          {alert.category && <span className="ms-2 opacity-75">• {alert.category}</span>}
                        </h6>
                        <span className="citizen-alert-time">
                          {isRead && <i className="bi bi-check-all text-primary me-2" title="Read"></i>}
                          {alert.date || 'Today'}
                        </span>
                      </div>
                      <h5 className="citizen-alert-title">{alert.title}</h5>
                      <p className="citizen-alert-message">{alert.message || alert.desc}</p>

                      {!isRead && (
                        <div className="text-end mt-3">
                          <button
                            className={`btn btn-sm ${style.btn} alert-action-btn`}
                            onClick={() => handleMarkAsRead(alert.id)}
                          >
                            <i className="bi bi-check2-circle me-1"></i> Mark as Read
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        ) : (
          <div className="col-12">
            <div className="citizen-alerts-empty">
              <div className="citizen-alerts-empty-icon">
                <i className="bi bi-bell-slash fs-1"></i>
              </div>
              <h5 className="citizen-alerts-empty-title">No alerts found</h5>
              <p className="text-muted small mb-0">
                Everything is running smoothly in your city!
              </p>
            </div>
          </div>
        )}
      </div>
    </div >
  );
};

export default CitizenAlerts;
