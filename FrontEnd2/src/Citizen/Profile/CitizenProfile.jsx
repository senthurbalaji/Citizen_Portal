import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useComplaints } from "../../context/ComplaintContext";
import "./CitizenProfile.css";

const CitizenProfile = () => {
  const navigate = useNavigate();
  const { currentUser, fetchUserProfile, updateUserProfile, complaints, bookings } = useComplaints();

  const [formData, setFormData] = useState({
    name: '', email: '', phone: '', address: '',
  });
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => { fetchUserProfile(); }, []);

  useEffect(() => {
    if (currentUser) {
      setFormData({
        name: currentUser.name || '',
        email: currentUser.email || '',
        phone: currentUser.mobileNumber || currentUser.phone || '',
        address: currentUser.address || '',
      });
    }
  }, [currentUser]);

  const handleLogout = () => { localStorage.clear(); navigate('/'); };

  const handleSave = async () => {
    if (isSaving) return;
    setIsSaving(true);
    try {
      await updateUserProfile({
        name: formData.name,
        mobileNumber: formData.phone,
        address: formData.address,
      });
      setIsEditing(false);
    } catch { /* error handled in context */ }
    finally { setIsSaving(false); }
  };

  // Quick stats
  const myComplaints = currentUser
    ? complaints.filter(c => c.citizenId?.toString() === currentUser.id?.toString() || c.citizenEmail === currentUser.email)
    : [];
  const myBookings = currentUser
    ? (bookings || []).filter(b => b.citizenName === currentUser.name || b.citizenPhone === currentUser.mobileNumber)
    : [];
  const resolved = myComplaints.filter(c => c.status === 'Resolved').length;

  const stats = [
    { label: 'Complaints Filed', value: myComplaints.length, icon: 'megaphone-fill', color: '#3B82F6' },
    { label: 'Resolved', value: resolved, icon: 'check-circle-fill', color: '#10B981' },
    { label: 'Service Bookings', value: myBookings.length, icon: 'lightning-charge-fill', color: '#8B5CF6' },
  ];

  const initials = (formData.name || 'U').split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();

  return (
    <div className="container-fluid page-container animate-fade-in">

      {/* ── Page Header ────────────────────────────────────────────── */}
      <div className="cp-page-header mb-4">
        <div>
          <h3 className="page-title mb-1">
            <i className="bi bi-person-badge-fill me-2" style={{ color: 'var(--accent)' }}></i>
            My Profile
          </h3>
          <p className="page-subtitle mb-0">Manage your personal information and account settings.</p>
        </div>

        <div className="d-flex gap-2">
          {isEditing ? (
            <>
              <button className="cp-btn cp-btn--ghost" onClick={() => setIsEditing(false)}>
                <i className="bi bi-x-lg me-1"></i> Cancel
              </button>
              <button className="cp-btn cp-btn--primary" onClick={handleSave} disabled={isSaving}>
                {isSaving
                  ? <><span className="spinner-border spinner-border-sm me-2" style={{ width: '14px', height: '14px' }}></span>Saving…</>
                  : <><i className="bi bi-check2 me-1"></i>Save Changes</>
                }
              </button>
            </>
          ) : (
            <button className="cp-btn cp-btn--outline" onClick={() => setIsEditing(true)}>
              <i className="bi bi-pencil-square me-1"></i> Edit Profile
            </button>
          )}
        </div>
      </div>

      <div className="row g-4">

        {/* ── LEFT COLUMN ──────────────────────────────────────────── */}
        <div className="col-lg-4">

          {/* Avatar Card */}
          <div className="cp-avatar-card mb-3">
            <div className="cp-banner"></div>
            <div className="cp-avatar-ring">
              <div className="cp-avatar-circle">
                {formData.name ? initials : <i className="bi bi-person-fill"></i>}
              </div>
            </div>
            <div className="cp-avatar-body">
              <h5 className="cp-display-name">{formData.name || 'Citizen'}</h5>
              <p className="cp-display-email">{formData.email}</p>
              <div className="cp-verified-badge">
                <i className="bi bi-patch-check-fill me-1"></i> Aadhaar Verified
              </div>
              <p className="cp-since-text">
                Member since {currentUser?.joinedDate
                  ? new Date(currentUser.joinedDate).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })
                  : '2024'}
              </p>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="cp-action-card">
            <div className="cp-action-title">Quick Actions</div>
            <button className="cp-action-btn cp-action-btn--support" onClick={() => navigate('/about-us')}>
              <i className="bi bi-headset"></i>
              <span>Contact Support</span>
              <i className="bi bi-chevron-right ms-auto"></i>
            </button>
            <button className="cp-action-btn cp-action-btn--history" onClick={() => navigate('/citizen/service-history')}>
              <i className="bi bi-clock-history"></i>
              <span>Service History</span>
              <i className="bi bi-chevron-right ms-auto"></i>
            </button>
            <button className="cp-action-btn cp-action-btn--complaints" onClick={() => navigate('/citizen/my-complaints')}>
              <i className="bi bi-megaphone-fill"></i>
              <span>My Complaints</span>
              <i className="bi bi-chevron-right ms-auto"></i>
            </button>
            <div className="cp-action-divider"></div>
            <button className="cp-action-btn cp-action-btn--logout" onClick={handleLogout}>
              <i className="bi bi-box-arrow-right"></i>
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {/* ── RIGHT COLUMN ─────────────────────────────────────────── */}
        <div className="col-lg-8">

          {/* Stats Strip */}
          <div className="row g-3 mb-4">
            {stats.map(s => (
              <div key={s.label} className="col-4">
                <div className="cp-stat-card">
                  <div className="cp-stat-icon" style={{ background: `${s.color}18`, color: s.color }}>
                    <i className={`bi bi-${s.icon}`}></i>
                  </div>
                  <div className="cp-stat-value">{s.value}</div>
                  <div className="cp-stat-label">{s.label}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Personal Info Card */}
          <div className="cp-info-card">
            <div className="cp-info-card-header">
              <div className="cp-info-card-title">
                <i className="bi bi-person-lines-fill"></i>
                Personal Information
              </div>
              <span className="cp-secure-badge">
                <i className="bi bi-shield-lock-fill me-1"></i>Secure
              </span>
            </div>

            <div className="row g-4">
              {/* Full Name */}
              <div className="col-md-6">
                <div className="cp-field">
                  <label className="cp-label">Full Name</label>
                  {isEditing ? (
                    <input
                      className="cp-input"
                      type="text"
                      value={formData.name}
                      onChange={e => setFormData({ ...formData, name: e.target.value })}
                    />
                  ) : (
                    <div className="cp-value">{formData.name || '—'}</div>
                  )}
                </div>
              </div>

              {/* Aadhaar */}
              <div className="col-md-6">
                <div className="cp-field">
                  <label className="cp-label">Aadhaar Number</label>
                  <div className="cp-value cp-value--locked">
                    <i className="bi bi-lock-fill cp-lock-icon"></i>
                    {currentUser?.aadhaarNumber
                      ? `XXXX-XXXX-${currentUser.aadhaarNumber.slice(-4)}`
                      : 'Not Provided'}
                  </div>
                </div>
              </div>

              {/* Email */}
              <div className="col-md-6">
                <div className="cp-field">
                  <label className="cp-label">Email Address</label>
                  <div className="cp-value cp-value--locked">
                    <i className="bi bi-lock-fill cp-lock-icon"></i>
                    {formData.email || '—'}
                  </div>
                </div>
              </div>

              {/* Phone */}
              <div className="col-md-6">
                <div className="cp-field">
                  <label className="cp-label">Phone Number</label>
                  {isEditing ? (
                    <input
                      className="cp-input"
                      type="tel"
                      value={formData.phone}
                      onChange={e => setFormData({ ...formData, phone: e.target.value })}
                    />
                  ) : (
                    <div className="cp-value">{formData.phone || '—'}</div>
                  )}
                </div>
              </div>

              {/* Address */}
              <div className="col-12">
                <div className="cp-field">
                  <label className="cp-label">Residential Address</label>
                  {isEditing ? (
                    <textarea
                      className="cp-input"
                      rows="3"
                      value={formData.address}
                      onChange={e => setFormData({ ...formData, address: e.target.value })}
                    ></textarea>
                  ) : (
                    <div className="cp-value">{formData.address || '—'}</div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CitizenProfile;
