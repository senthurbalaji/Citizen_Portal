import React, { useState } from "react";
import { useComplaints } from "../../context/ComplaintContext";
import "./SendAlert.css";

const priorityConfig = {
  general: { label: "General", color: "info", icon: "bi-info-circle-fill" },
  maintenance: { label: "Maintenance", color: "warning", icon: "bi-tools" },
  emergency: { label: "Emergency", color: "danger", icon: "bi-exclamation-triangle-fill" }
};

const SendAlert = () => {
  const { alerts, addAlert, updateAlert, deleteAlert, requestConfirm } = useComplaints();

  const [isEditing, setIsEditing] = useState(false);
  const [editId, setEditId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    message: '',
    priority: 'general',
    targetAudience: 'ALL'
  });

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleEditClick = (item) => {
    setIsEditing(true);
    setEditId(item.id);
    let formPriority = "general";
    if (item.type === "danger" || item.priority === "High") formPriority = "emergency";
    if (item.type === "warning" || item.priority === "Medium") formPriority = "maintenance";

    setFormData({
      title: item.title,
      message: item.desc || item.message,
      priority: formPriority,
      targetAudience: item.targetRole || 'ALL'
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setEditId(null);
    setFormData({ title: '', message: '', priority: 'general', targetAudience: 'ALL' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title || !formData.message) return;
    setSubmitting(true);
    try {
      const payload = {
        title: formData.title,
        message: formData.message,
        targetRole: formData.targetAudience,
        priority: formData.priority === 'emergency' ? 'High' : formData.priority === 'maintenance' ? 'Medium' : 'Low',
        type: formData.priority === 'emergency' ? 'Emergency' : formData.priority === 'maintenance' ? 'warning' : 'info',
        category: formData.priority === 'emergency' ? 'Safety' : formData.priority === 'maintenance' ? 'Infrastructure' : 'General'
      };
      if (isEditing) {
        await updateAlert(editId, payload);
        handleCancelEdit();
      } else {
        await addAlert(payload);
        setFormData({ title: '', message: '', priority: 'general', targetAudience: 'ALL' });
      }
    } finally {
      setSubmitting(false);
    }
  };

  // Ensure NEWS type items never show in Alerts feed
  const activeAlertFeed = alerts.filter(a => {
    const isNews = a.type === 'news' || a.type === 'NEWS' || a.type?.toUpperCase() === 'NEWS' || (a.category && a.category.toUpperCase() === 'NEWS');
    return !isNews;
  });

  const getAlertStyle = (type) => {
    if (type === 'danger') return { bg: 'rgba(239,68,68,0.08)', border: '#ef4444', badge: 'bg-soft-danger text-danger', label: 'Emergency' };
    if (type === 'warning') return { bg: 'rgba(245,158,11,0.08)', border: '#f59e0b', badge: 'bg-soft-warning text-warning', label: 'Maintenance' };
    return { bg: 'rgba(59,130,246,0.06)', border: '#3b82f6', badge: 'bg-soft-info text-info', label: 'General' };
  };

  return (
    <div className="container-fluid page-container animate-fade-in">
      {/* Header */}
      <div className="page-header">
        <div>
          <h3 className="page-title">
            <i className="bi bi-broadcast-pin me-2 text-danger"></i>
            Emergency Broadcast System
          </h3>
          <p className="page-subtitle">Dispatch real-time alerts and notifications to citizens and staff.</p>
        </div>
        <div className="d-flex align-items-center gap-2">
          <span className="badge bg-soft-danger text-danger px-3 py-2" style={{ borderRadius: '20px', fontSize: '0.8rem' }}>
            <i className="bi bi-activity me-1"></i> {activeAlertFeed.length} Active
          </span>
        </div>
      </div>

      <div className="row g-4">
        {/* Compose Form */}
        <div className="col-xl-5 col-lg-6">
          <div className="dashboard-content-card p-4 h-100">
            <div className="d-flex align-items-center gap-3 mb-4 pb-3" style={{ borderBottom: '1px solid var(--border)' }}>
              <div className={`rounded-circle d-flex align-items-center justify-content-center text-white`}
                style={{ width: '42px', height: '42px', background: isEditing ? 'var(--success)' : 'var(--accent)', flexShrink: 0 }}>
                <i className={`bi ${isEditing ? 'bi-pencil-fill' : 'bi-broadcast'}`}></i>
              </div>
              <div>
                <h6 className="fw-bold mb-0 text-dark">{isEditing ? 'Edit Alert' : 'New Broadcast'}</h6>
                <small className="text-muted">Compose and dispatch an alert message</small>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="d-flex flex-column gap-3">
              {/* Priority Selection Cards */}
              <div>
                <label className="form-label fw-semibold text-muted small text-uppercase mb-2">Alert Type</label>
                <div className="d-flex gap-2">
                  {Object.entries(priorityConfig).map(([key, cfg]) => (
                    <button
                      key={key}
                      type="button"
                      className={`flex-grow-1 btn btn-sm py-2 rounded-3 fw-semibold border ${formData.priority === key
                        ? `btn-${cfg.color} text-white`
                        : `btn-light text-secondary border-light`}`}
                      style={{ fontSize: '0.75rem' }}
                      onClick={() => setFormData({ ...formData, priority: key })}
                    >
                      <i className={`bi ${cfg.icon} d-block mb-1`} style={{ fontSize: '1rem' }}></i>
                      {cfg.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Target Audience */}
              <div>
                <label className="form-label fw-semibold text-muted small text-uppercase mb-2">Target Audience</label>
                <select
                  name="targetAudience"
                  className="form-select filter-input-premium"
                  value={formData.targetAudience}
                  onChange={handleInputChange}
                >
                  <option value="ALL">Everyone (Citizens + Staff)</option>
                  <option value="CITIZEN">Citizens Only</option>
                  <option value="STAFF">Staff Only</option>
                </select>
              </div>

              {/* Title */}
              <div>
                <label className="form-label fw-semibold text-muted small text-uppercase mb-2">Dispatch Headline</label>
                <input
                  type="text"
                  name="title"
                  className="form-control"
                  placeholder="e.g. Emergency Road Closure - Main Street"
                  value={formData.title}
                  onChange={handleInputChange}
                  required
                  style={{ borderRadius: '10px', padding: '0.65rem 1rem' }}
                />
              </div>

              {/* Message */}
              <div>
                <label className="form-label fw-semibold text-muted small text-uppercase mb-2">Message Body</label>
                <textarea
                  name="message"
                  className="form-control"
                  rows="5"
                  placeholder="Detail the advisory information for recipients..."
                  value={formData.message}
                  onChange={handleInputChange}
                  required
                  style={{ borderRadius: '10px', padding: '0.65rem 1rem', resize: 'vertical' }}
                />
                <small className="text-muted mt-1 d-block">
                  <i className="bi bi-info-circle me-1"></i>Delivered via SMS, Email and Push Notifications.
                </small>
              </div>

              {/* Action Buttons */}
              <div className="d-flex gap-2 pt-2">
                {isEditing ? (
                  <button type="button" className="btn btn-light flex-grow-1 rounded-3" onClick={handleCancelEdit}>
                    <i className="bi bi-x me-1"></i> Cancel
                  </button>
                ) : (
                  <button
                    type="button"
                    className="btn btn-light flex-grow-1 rounded-3"
                    onClick={() => setFormData({ title: '', message: '', priority: 'general', targetAudience: 'ALL' })}
                  >
                    <i className="bi bi-eraser me-1"></i> Clear
                  </button>
                )}
                <button
                  type="submit"
                  className={`btn btn-${isEditing ? 'success' : 'primary'} flex-grow-1 rounded-3 shadow-sm`}
                  disabled={submitting}
                >
                  {submitting ? (
                    <><span className="spinner-border spinner-border-sm me-2"></span>{isEditing ? 'Updating...' : 'Sending...'}</>
                  ) : (
                    <><i className={`bi ${isEditing ? 'bi-check-circle-fill' : 'bi-broadcast'} me-2`}></i>{isEditing ? 'Update Alert' : 'Broadcast Alert'}</>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Active Feed */}
        <div className="col-xl-7 col-lg-6">
          <div className="dashboard-content-card p-0 h-100 overflow-hidden">
            <div className="px-4 py-3 d-flex justify-content-between align-items-center" style={{ borderBottom: '1px solid var(--border)' }}>
              <h6 className="fw-bold mb-0">
                <i className="bi bi-activity me-2 text-danger"></i>
                Active Broadcast Feed
              </h6>
            </div>

            <div style={{ maxHeight: '560px', overflowY: 'auto', padding: '1rem' }} className="d-flex flex-column gap-3">
              {activeAlertFeed.length === 0 ? (
                <div className="text-center py-5 text-muted">
                  <i className="bi bi-broadcast-pin fs-1 d-block mb-3 opacity-25"></i>
                  <p className="mb-0 fw-medium">No active broadcasts</p>
                  <small>The system is quiet. Compose a message to begin.</small>
                </div>
              ) : (
                activeAlertFeed.map((item) => {
                  const style = getAlertStyle(item.type);
                  return (
                    <div key={item.id}
                      className={`p-3 rounded-3 ${editId === item.id ? 'ring-active' : ''}`}
                      style={{
                        background: style.bg,
                        border: `1.5px solid ${style.border}`,
                        transition: 'all 0.2s'
                      }}
                    >
                      <div className="d-flex justify-content-between align-items-start mb-2">
                        <div className="d-flex gap-2">
                          <span className={`badge rounded-pill px-3 ${style.badge}`}>{style.label}</span>
                          <span className="badge bg-light text-muted border" style={{ borderRadius: '20px' }}>
                            {item.targetRole === 'ALL' ? 'Everyone' : item.targetRole}
                          </span>
                        </div>
                        <span className="text-muted" style={{ fontSize: '0.75rem' }}>
                          <i className="bi bi-calendar-event me-1"></i>{item.date}
                        </span>
                      </div>
                      <p className="fw-semibold text-dark mb-1">{item.title}</p>
                      <p className="text-muted small mb-3" style={{ lineHeight: '1.5' }}>{item.desc || item.message}</p>
                      <div className="d-flex gap-2 pt-2" style={{ borderTop: '1px solid rgba(0,0,0,0.06)' }}>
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
                            requestConfirm("Retract this alert broadcast?", async () => {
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
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SendAlert;
