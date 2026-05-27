import React, { useState } from "react";
import { useComplaints } from "../../context/ComplaintContext";
import "./EmergencyAlert.css";

const EmergencyAlert = () => {
  const { alerts, addAlert, updateAlert, deleteAlert, requestConfirm, showToast } = useComplaints();

  const [isEditing, setIsEditing] = useState(false);
  const [editId, setEditId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [confirmed, setConfirmed] = useState(false);

  const handleEditClick = (item) => {
    setIsEditing(true);
    setEditId(item.id);
    setMessage(item.desc || item.message);
    setConfirmed(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setEditId(null);
    setMessage("");
    setConfirmed(false);
  };

  const handleBroadcast = async () => {
    if (!message) return showToast("Please enter emergency details", "warning");
    if (!isEditing && !confirmed) return showToast("Please confirm the broadcast before sending.", "warning");

    setSubmitting(true);
    try {
      const payload = {
        title: "CRITICAL CITY EMERGENCY",
        message,
        targetRole: "ALL",
        type: "Emergency",
        priority: "High",
        category: "Safety"
      };

      if (isEditing) {
        await updateAlert(editId, payload);
        handleCancelEdit();
      } else {
        await addAlert(payload);
        setMessage("");
        setConfirmed(false);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const activeEmergencyFeed = alerts.filter(a => a.type === 'danger' || a.type?.toLowerCase() === 'emergency');

  return (
    <div className="container-fluid page-container animate-fade-in">
      {/* Header */}
      <div className="page-header">
        <div>
          <h3 className="page-title">
            <i className="bi bi-shield-exclamation me-2 text-danger"></i>
            Critical Response Center
          </h3>
          <p className="page-subtitle">High-priority broadcast for critical city emergencies and safety announcements.</p>
        </div>
        <div className="d-flex align-items-center gap-2">
          <span className="badge bg-soft-danger text-danger px-3 py-2" style={{ borderRadius: '20px', fontSize: '0.8rem' }}>
            <i className="bi bi-activity me-1"></i> {activeEmergencyFeed.length} Critical
          </span>
        </div>
      </div>

      <div className="row g-4">
        {/* Compose Panel */}
        <div className="col-xl-5 col-lg-6">
          <div className="dashboard-content-card p-0 h-100 overflow-hidden"
            style={{ border: isEditing ? '1.5px solid var(--primary)' : '1.5px solid rgba(239,68,68,0.35)' }}>

            {/* Red danger header strip */}
            <div className="d-flex align-items-center gap-3 px-4 py-3"
              style={{ background: isEditing ? 'var(--accent)' : '#dc2626', color: '#fff' }}>
              <div className="rounded-circle d-flex align-items-center justify-content-center"
                style={{ width: '42px', height: '42px', background: 'rgba(255,255,255,0.2)', flexShrink: 0 }}>
                <i className={`bi ${isEditing ? 'bi-pencil-fill' : 'bi-shield-lock-fill'} fs-5`}></i>
              </div>
              <div>
                <p className="mb-0 fw-bold" style={{ fontSize: '0.95rem', letterSpacing: '0.04em' }}>
                  {isEditing ? 'Edit Emergency Protocol' : 'Emergency Override Protocol'}
                </p>
                <small style={{ opacity: 0.8 }}>System-wide broadcast authority active</small>
              </div>
            </div>

            <div className="p-4 d-flex flex-column gap-3">

              {/* Warning box */}
              {!isEditing && (
                <div className="rounded-3 p-3 d-flex gap-3 align-items-start"
                  style={{ background: 'rgba(239,68,68,0.07)', border: '1px solid rgba(239,68,68,0.3)' }}>
                  <i className="bi bi-exclamation-octagon-fill text-danger fs-5 flex-shrink-0 mt-1"></i>
                  <p className="mb-0 text-danger small" style={{ lineHeight: '1.55' }}>
                    <strong>CONFIRMATION REQUIRED.</strong> This will trigger high-priority push notifications and emergency SMS to <strong>ALL</strong> registered citizens and staff immediately.
                  </p>
                </div>
              )}

              {/* Message */}
              <div>
                <label className="form-label fw-semibold text-muted small text-uppercase mb-2">
                  <i className="bi bi-megaphone-fill me-1 text-danger"></i>
                  Emergency Announcement
                </label>
                <textarea
                  className="form-control"
                  rows="7"
                  placeholder="Describe the emergency — location, nature, instructions for citizens..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  style={{
                    borderRadius: '10px',
                    padding: '0.75rem 1rem',
                    border: '1.5px solid rgba(239,68,68,0.4)',
                    resize: 'vertical',
                    fontWeight: '500'
                  }}
                />
                <small className="text-muted mt-1 d-block">
                  <i className="bi bi-info-circle me-1"></i>Sent immediately to all registered users via SMS, Email, and push.
                </small>
              </div>

              {/* Confirmation checkbox */}
              {!isEditing && (
                <div
                  className="d-flex align-items-center gap-3 rounded-3 p-3"
                  style={{ background: 'rgba(239,68,68,0.06)', border: '1px solid rgba(239,68,68,0.2)', cursor: 'pointer' }}
                  onClick={() => setConfirmed(prev => !prev)}
                >
                  <input
                    type="checkbox"
                    id="confirmBroadcast"
                    checked={confirmed}
                    onChange={(e) => setConfirmed(e.target.checked)}
                    onClick={(e) => e.stopPropagation()}
                    style={{
                      width: '18px', height: '18px', flexShrink: 0,
                      accentColor: '#dc2626', cursor: 'pointer'
                    }}
                  />
                  <label
                    htmlFor="confirmBroadcast"
                    className="mb-0 small fw-semibold text-danger"
                    style={{ cursor: 'pointer', lineHeight: '1.4' }}
                  >
                    I confirm this is a genuine emergency requiring immediate broadcast.
                  </label>
                </div>
              )}

              {/* Action Buttons */}
              <div className="d-flex gap-2">
                {isEditing && (
                  <button className="btn btn-light flex-grow-1 rounded-3" onClick={handleCancelEdit}>
                    <i className="bi bi-x me-1"></i> Cancel
                  </button>
                )}
                <button
                  className={`btn btn-${isEditing ? 'success' : 'danger'} flex-grow-1 rounded-3 shadow-sm fw-bold`}
                  onClick={handleBroadcast}
                  disabled={submitting || (!isEditing && !confirmed)}
                  style={{ letterSpacing: '0.04em' }}
                >
                  {submitting ? (
                    <><span className="spinner-border spinner-border-sm me-2"></span>{isEditing ? 'Updating...' : 'Broadcasting...'}</>
                  ) : (
                    <><i className={`bi ${isEditing ? 'bi-check-circle-fill' : 'bi-broadcast'} me-2`}></i>
                      {isEditing ? 'Update Broadcast' : 'Execute Global Broadcast'}</>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Emergency Feed */}
        <div className="col-xl-7 col-lg-6">
          <div className="dashboard-content-card p-0 h-100 overflow-hidden">
            <div className="px-4 py-3 d-flex justify-content-between align-items-center" style={{ borderBottom: '1px solid var(--border)' }}>
              <h6 className="fw-bold mb-0">
                <i className="bi bi-activity me-2 text-danger"></i>
                Active Emergency Feed
              </h6>
              {activeEmergencyFeed.length > 0 && (
                <span className="badge bg-soft-danger text-danger rounded-pill px-3">
                  {activeEmergencyFeed.length} live
                </span>
              )}
            </div>

            <div style={{ maxHeight: '560px', overflowY: 'auto', padding: '1rem' }} className="d-flex flex-column gap-3">
              {activeEmergencyFeed.length === 0 ? (
                <div className="text-center py-5 text-muted">
                  <i className="bi bi-shield-check fs-1 d-block mb-3 text-success opacity-50"></i>
                  <p className="mb-0 fw-medium">No active emergency broadcasts</p>
                  <small>The city is safe. No critical alerts have been dispatched.</small>
                </div>
              ) : (
                activeEmergencyFeed.map((item) => (
                  <div key={item.id}
                    className={`p-3 rounded-3 ${editId === item.id ? 'ring-active' : ''}`}
                    style={{
                      background: 'rgba(239,68,68,0.07)',
                      border: `1.5px solid ${editId === item.id ? 'var(--accent)' : '#ef4444'}`,
                      transition: 'all 0.2s'
                    }}
                  >
                    <div className="d-flex justify-content-between align-items-start mb-2">
                      <div className="d-flex align-items-center gap-2">
                        <span className="badge bg-danger rounded-pill px-3">
                          <i className="bi bi-exclamation-triangle-fill me-1"></i>CRITICAL
                        </span>
                        <span className="badge bg-light text-muted border rounded-pill px-2" style={{ fontSize: '0.72rem' }}>Safety</span>
                      </div>
                      <span className="text-muted" style={{ fontSize: '0.75rem' }}>
                        <i className="bi bi-calendar-event me-1"></i>{item.date}
                      </span>
                    </div>
                    <p className="fw-bold text-danger mb-1">{item.title}</p>
                    <p className="text-muted small mb-3" style={{ lineHeight: '1.5' }}>{item.desc || item.message}</p>
                    <div className="d-flex gap-2 pt-2" style={{ borderTop: '1px solid rgba(239,68,68,0.15)' }}>
                      <button
                        className="btn btn-sm btn-outline-primary rounded-3 d-flex align-items-center gap-1"
                        onClick={() => handleEditClick(item)}
                      >
                        <i className="bi bi-pencil-fill"></i> Edit
                      </button>
                      <button
                        className="btn btn-sm btn-outline-danger rounded-3 d-flex align-items-center gap-1"
                        disabled={deletingId === item.id}
                        onClick={() => {
                          requestConfirm("Retract this critical emergency broadcast?", async () => {
                            setDeletingId(item.id);
                            try {
                              await deleteAlert(item.id);
                              if (editId === item.id) handleCancelEdit();
                            } finally {
                              setDeletingId(null);
                            }
                          });
                        }}
                      >
                        {deletingId === item.id
                          ? <><span className="spinner-border spinner-border-sm"></span> Retracting...</>
                          : <><i className="bi bi-trash3"></i> Retract</>}
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmergencyAlert;
