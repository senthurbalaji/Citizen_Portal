import React, { useState } from "react";
import { useComplaints } from "../../context/ComplaintContext";
import "./ScheduleAlert.css";

const ScheduleAlert = () => {
  const { alerts, addAlert, updateAlert, deleteAlert, requestConfirm, showToast } = useComplaints();

  const [isEditing, setIsEditing] = useState(false);
  const [editId, setEditId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    classification: "Departmental Alert",
    scheduledTime: "",
    message: ""
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleEditClick = (item) => {
    setIsEditing(true);
    setEditId(item.id);
    setFormData({
      classification: item.category === "General" ? "City Wide News" : "Departmental Alert",
      scheduledTime: item.scheduledDate ? item.scheduledDate + "T12:00" : "",
      message: item.desc || item.message
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setEditId(null);
    setFormData({ classification: "Departmental Alert", scheduledTime: "", message: "" });
  };

  const handleSchedule = async () => {
    if (!formData.message) return showToast("Please enter announcement details", "warning");
    setSubmitting(true);
    try {
      const payload = {
        title: formData.classification === "City Wide News" ? "Scheduled City-Wide Update" : "Departmental Maintenance Advisory",
        message: formData.message,
        targetRole: "ALL",
        type: "warning",
        priority: "Medium",
        category: formData.classification === "City Wide News" ? "General" : "Infrastructure",
        scheduledDate: formData.scheduledTime.split('T')[0]
      };

      if (isEditing) {
        await updateAlert(editId, payload);
        handleCancelEdit();
      } else {
        await addAlert(payload);
        setFormData({ classification: "Departmental Alert", scheduledTime: "", message: "" });
        showToast("Alert successfully scheduled for dispatch.", "success");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const activeMaintenanceFeed = alerts.filter(a => a.type === 'warning' || a.type?.toLowerCase() === 'maintenance');

  return (
    <div className="container-fluid page-container animate-fade-in">
      {/* Header */}
      <div className="page-header">
        <div>
          <h3 className="page-title">
            <i className="bi bi-calendar-event-fill me-2 text-warning"></i>
            Scheduled Maintenance
          </h3>
          <p className="page-subtitle">Plan and schedule maintenance advisories ahead of time.</p>
        </div>
        <div className="d-flex align-items-center gap-2">
          <span className="badge bg-soft-warning text-warning px-3 py-2" style={{ borderRadius: '20px', fontSize: '0.8rem' }}>
            <i className="bi bi-tools me-1"></i> {activeMaintenanceFeed.length} Scheduled
          </span>
        </div>
      </div>

      <div className="row g-4">
        {/* Compose Panel */}
        <div className="col-xl-5 col-lg-6">
          <div className="dashboard-content-card p-4 h-100">
            <div className="d-flex align-items-center gap-3 mb-4 pb-3" style={{ borderBottom: '1px solid var(--border)' }}>
              <div className="rounded-circle d-flex align-items-center justify-content-center text-white"
                style={{ width: '42px', height: '42px', background: isEditing ? 'var(--success)' : '#f59e0b', flexShrink: 0 }}>
                <i className={`bi ${isEditing ? 'bi-pencil-fill' : 'bi-calendar-plus'}`}></i>
              </div>
              <div>
                <h6 className="fw-bold mb-0 text-dark">{isEditing ? 'Edit Maintenance Alert' : 'New Maintenance Alert'}</h6>
                <small className="text-muted">Schedule a future maintenance advisory</small>
              </div>
            </div>

            <div className="d-flex flex-column gap-3">
              {/* Classification */}
              <div>
                <label className="form-label fw-semibold text-muted small text-uppercase mb-2">Classification</label>
                <div className="d-flex gap-2">
                  {["City Wide News", "Departmental Alert"].map(type => (
                    <button
                      key={type}
                      type="button"
                      className={`flex-grow-1 btn btn-sm py-2 rounded-3 fw-semibold border ${formData.classification === type
                        ? (type === "City Wide News" ? 'btn-primary text-white' : 'btn-warning text-white')
                        : 'btn-light text-secondary border-light'}`}
                      style={{ fontSize: '0.78rem' }}
                      onClick={() => setFormData(prev => ({ ...prev, classification: type }))}
                    >
                      <i className={`bi ${type === "City Wide News" ? 'bi-globe2' : 'bi-building'} d-block mb-1`} style={{ fontSize: '1rem' }}></i>
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              {/* Scheduled Time */}
              <div>
                <label className="form-label fw-semibold text-muted small text-uppercase mb-2">
                  <i className="bi bi-clock me-1"></i> Execution Time
                </label>
                <input
                  name="scheduledTime"
                  type="datetime-local"
                  className="form-control"
                  value={formData.scheduledTime}
                  onChange={handleInputChange}
                  style={{ borderRadius: '10px', padding: '0.65rem 1rem' }}
                />
              </div>

              {/* Message */}
              <div>
                <label className="form-label fw-semibold text-muted small text-uppercase mb-2">
                  <i className="bi bi-card-text me-1"></i> Announcement Content
                </label>
                <textarea
                  name="message"
                  className="form-control"
                  rows="6"
                  placeholder="Describe the maintenance work, affected areas, and expected duration..."
                  value={formData.message}
                  onChange={handleInputChange}
                  style={{ borderRadius: '10px', padding: '0.65rem 1rem', resize: 'vertical' }}
                />
              </div>

              {/* Action Buttons */}
              <div className="d-flex gap-2 pt-2">
                {isEditing && (
                  <button className="btn btn-light flex-grow-1 rounded-3" onClick={handleCancelEdit}>
                    <i className="bi bi-x me-1"></i> Cancel
                  </button>
                )}
                <button
                  className={`btn btn-${isEditing ? 'success' : 'warning'} text-white flex-grow-1 rounded-3 shadow-sm`}
                  onClick={handleSchedule}
                  disabled={submitting}
                >
                  {submitting ? (
                    <><span className="spinner-border spinner-border-sm me-2"></span>{isEditing ? 'Updating...' : 'Scheduling...'}</>
                  ) : (
                    <><i className={`bi ${isEditing ? 'bi-check-circle-fill' : 'bi-clock-history'} me-2`}></i>
                      {isEditing ? 'Update Dispatch' : 'Schedule Dispatch'}</>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Scheduled Feed */}
        <div className="col-xl-7 col-lg-6">
          <div className="dashboard-content-card p-0 h-100 overflow-hidden">
            <div className="px-4 py-3 d-flex justify-content-between align-items-center" style={{ borderBottom: '1px solid var(--border)' }}>
              <h6 className="fw-bold mb-0">
                <i className="bi bi-calendar-check me-2 text-warning"></i>
                Maintenance Schedule Feed
              </h6>
            </div>

            <div style={{ maxHeight: '560px', overflowY: 'auto', padding: '1rem' }} className="d-flex flex-column gap-3">
              {activeMaintenanceFeed.length === 0 ? (
                <div className="text-center py-5 text-muted">
                  <i className="bi bi-calendar-x fs-1 d-block mb-3 opacity-25"></i>
                  <p className="mb-0 fw-medium">No scheduled advisories</p>
                  <small>Schedule a maintenance alert using the form on the left.</small>
                </div>
              ) : (
                activeMaintenanceFeed.map((item) => (
                  <div key={item.id}
                    className={`p-3 rounded-3 ${editId === item.id ? 'ring-active' : ''}`}
                    style={{
                      background: 'rgba(245,158,11,0.07)',
                      border: `1.5px solid ${editId === item.id ? 'var(--accent)' : '#f59e0b'}`,
                      transition: 'all 0.2s'
                    }}
                  >
                    <div className="d-flex justify-content-between align-items-start mb-2">
                      <div className="d-flex align-items-center gap-2">
                        <span className="badge bg-soft-warning text-warning rounded-pill px-3">MAINTENANCE</span>
                        <span className="badge bg-light text-muted border rounded-pill px-2" style={{ fontSize: '0.72rem' }}>
                          {item.category || 'Infrastructure'}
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
                          requestConfirm("Cancel this scheduled maintenance alert?", async () => {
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
                          ? <><span className="spinner-border spinner-border-sm"></span> Removing...</>
                          : <><i className="bi bi-trash3"></i> Remove</>}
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

export default ScheduleAlert;
