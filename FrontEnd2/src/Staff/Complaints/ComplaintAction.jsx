import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useComplaints } from "../../context/ComplaintContext";
import "./ComplaintAction.css";

const ComplaintAction = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { updateComplaint, showToast } = useComplaints();

  // Get complaint from navigation state
  const complaintData = location.state?.complaint;

  const [notes, setNotes] = useState("");

  if (!complaintData) {
    return <div className="p-5 text-center">No complaint selected. <button className="btn btn-link" onClick={() => navigate(-1)}>Go Back</button></div>;
  }

  const handleStatusUpdate = (newStatus) => {
    updateComplaint(complaintData.id, {
      status: newStatus,
      resolutionNotes: notes
    });
    showToast(`Complaint marked as ${newStatus}`, "success");
    navigate(-1);
  };

  return (
    <div className="container-fluid staff-action-container animate-fade-in">
      {/* Header Section */}
      <div className="staff-action-header text-start">
        <h3 className="staff-action-title-text">
          <i className="bi bi-shield-fill-check me-2"></i> Manage Report
        </h3>
        <p className="staff-action-subtitle">View report details and update status.</p>
      </div>

      <div className="card dashboard-card staff-action-main-card">
        {/* Case Info Banner */}
        <div className="staff-action-case-banner">
          <div className="text-start">
            <span className="staff-action-case-label">Report ID</span>
            <h5 className="staff-action-case-id">#{complaintData.id}</h5>
          </div>
          <div className="staff-action-status-wrapper">
            <span className={`badge staff-action-status-badge ${complaintData.status === 'Resolved' ? 'bg-success' : 'bg-warning text-dark'}`}>
              <i className="bi bi-info-circle-fill me-2"></i> {complaintData.status.toUpperCase()}
            </span>
          </div>
        </div>

        {/* Issue Summary */}
        <div className="staff-action-section text-start">
          <label className="staff-action-section-label">Issue Details</label>
          <div className="staff-action-issue-box shadow-sm mb-4">
            {complaintData.description}
          </div>

          <label className="staff-action-section-label">Proof of Issue</label>
          <div className="staff-action-proof-img-wrapper">
            {complaintData.image ? (
              <img
                src={complaintData.image}
                alt="Complaint Proof"
                className="img-fluid rounded-3 shadow-sm border"
                style={{ maxHeight: '300px', width: '100%', objectFit: 'cover' }}
              />
            ) : (
              <div className="p-4 bg-light text-center text-muted rounded">No Image Attached</div>
            )}

          </div>
        </div>

        {/* Resolution View */}
        <div className="staff-action-form text-start">

          <div className="staff-action-section">
            <label className="staff-action-section-label">Action Taken / Resolution Notes</label>
            <textarea
              className="form-control mb-3"
              rows="3"
              placeholder="Describe the action taken to resolve this issue..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            ></textarea>

            <div className="d-flex gap-3">
              <button
                className="btn btn-warning flex-grow-1 py-2 fw-bold"
                onClick={() => handleStatusUpdate('In Progress')}
              >
                <i className="bi bi-cone-striped me-2"></i> Mark In Progress
              </button>
            </div>
          </div>

          <div className="staff-action-footer pt-3">
            <button onClick={() => navigate(-1)} className="btn btn-outline-secondary w-100 staff-action-submit-btn shadow-sm ripple">
              <i className="bi bi-arrow-left me-2"></i>
              Back to Dashboard
            </button>
          </div>

        </div>
      </div>
    </div>
  );
};

export default ComplaintAction;
