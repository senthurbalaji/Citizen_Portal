import React, { useState } from "react";
import { useComplaints } from "../../context/ComplaintContext";
import { useNavigate, Link } from "react-router-dom";
import "./RaiseComplaint.css";

const CATEGORIES = [
  { value: "WaterSupply", label: "Water Supply", icon: "droplet-fill", color: "#0ea5e9" },
  { value: "Electricity", label: "Electricity", icon: "lightning-charge-fill", color: "#f59e0b" },
  { value: "Sanitation", label: "Sanitation", icon: "trash3-fill", color: "#10b981" },
  { value: "Roads", label: "Roads", icon: "cone-striped", color: "#f97316" },
  { value: "Drainage", label: "Drainage", icon: "moisture", color: "#6366f1" },
  { value: "Parks", label: "Parks", icon: "tree-fill", color: "#22c55e" },
  { value: "Health", label: "Health", icon: "heart-pulse-fill", color: "#ef4444" },
];

const TIPS = [
  { icon: "geo-alt-fill", text: "Include the exact street name or nearby landmark for faster dispatch." },
  { icon: "camera-fill", text: "A clear photo helps staff identify the issue without a site visit." },
  { icon: "card-text", text: "Describe how long the problem has existed and how it affects the area." },
  { icon: "pin-map-fill", text: "Upload only geo-tagged images — embedded GPS coordinates help verify the location automatically." },
];

const RaiseComplaint = () => {
  const { addComplaint, showToast } = useComplaints();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    category: "WaterSupply",
    location: "",
    description: "",
    image: null,
    imageFile: null,
  });
  const [locating, setLocating] = useState(false);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) setFormData({ ...formData, image: URL.createObjectURL(file), imageFile: file });
  };

  const handleLocateMe = () => {
    if (!navigator.geolocation) return showToast("Geolocation not supported.", "error");
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async ({ coords: { latitude, longitude } }) => {
        let locationText = `Lat: ${latitude.toFixed(6)}, Long: ${longitude.toFixed(6)}`;
        try {
          const res = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=en`);
          const data = await res.json();
          if (data?.locality || data?.city) {
            locationText = [data.locality, data.city, data.principalSubdivision].filter(Boolean).join(", ");
          }
        } catch { /* keep coords fallback */ }
        setFormData(prev => ({ ...prev, location: locationText }));
        setLocating(false);
      },
      (err) => {
        const msgs = { 1: "Location access denied.", 2: "Location unavailable.", 3: "Location request timed out." };
        showToast(msgs[err.code] || "Unknown error.", "error");
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.description.trim()) return showToast("Please describe the issue.", "warning");
    if (!formData.location.trim()) return showToast("Please provide a location.", "warning");
    try {
      await addComplaint(formData);
      showToast("Report submitted successfully!", "success");
      navigate("/citizen/my-complaints");
    } catch {
      showToast("Failed to submit. Please try again.", "error");
    }
  };

  return (
    <div className="container-fluid ri-page animate-fade-in">

      {/* ── Header ─────────────────────────────────────── */}
      <div className="ri-header">
        <div>
          <h3 className="ri-header-title">
            <i className="bi bi-flag-fill me-2 text-primary"></i>Report an Issue
          </h3>
          <p className="ri-header-subtitle">
            Help improve your city by reporting local issues — our team responds quickly.
          </p>
        </div>
        <Link to="/citizen/my-complaints" className="ri-track-btn">
          <i className="bi bi-list-task"></i> Track My Reports
        </Link>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="ri-grid">

          {/* ══ LEFT: Form Card ═══════════════════════════════ */}
          <div className="ri-card">

            {/* Category */}
            <div className="ri-section">
              <label className="ri-label">Issue Category</label>
              <div className="ri-category-grid">
                {CATEGORIES.map(cat => (
                  <div
                    key={cat.value}
                    className={`ri-cat-chip ${formData.category === cat.value ? "selected" : ""}`}
                    onClick={() => setFormData({ ...formData, category: cat.value })}
                    style={formData.category === cat.value ? { borderColor: cat.color, color: cat.color, background: `${cat.color}12` } : {}}
                  >
                    <i className={`bi bi-${cat.icon}`} style={{ color: formData.category === cat.value ? cat.color : undefined }}></i>
                    {cat.label}
                  </div>
                ))}
              </div>
            </div>

            <hr className="ri-divider" />

            {/* Location */}
            <div className="ri-section">
              <label className="ri-label">
                <i className="bi bi-geo-alt-fill text-danger me-1"></i>Issue Location
              </label>
              <div className="ri-location-row">
                <input
                  type="text"
                  className="ri-input"
                  placeholder="Street name, area, or nearby landmark…"
                  value={formData.location}
                  onChange={e => setFormData({ ...formData, location: e.target.value })}
                  required
                />
                <button type="button" className="ri-locate-btn" onClick={handleLocateMe} disabled={locating}>
                  {locating
                    ? <><span className="spinner-border spinner-border-sm"></span> Detecting…</>
                    : <><i className="bi bi-crosshair2"></i> Detect</>
                  }
                </button>
              </div>
              <p className="ri-hint">
                <i className="bi bi-info-circle"></i>
                GPS coordinates and address will be auto-filled when you click Detect.
              </p>
            </div>

            {/* Description */}
            <div className="ri-section">
              <label className="ri-label">
                <i className="bi bi-card-text me-1"></i>Description of Issue
              </label>
              <textarea
                className="ri-textarea"
                rows={5}
                placeholder="Describe the problem in detail — when it started, how it affects the area, anything else that helps…"
                value={formData.description}
                onChange={e => setFormData({ ...formData, description: e.target.value })}
                required
              />
            </div>

            <hr className="ri-divider" />

            {/* Submit */}
            <button type="submit" className="ri-submit-btn">
              <i className="bi bi-send-fill"></i> Submit Report
            </button>
          </div>

          {/* ══ RIGHT: Upload + Tips ═══════════════════════════ */}
          <div className="ri-side">

            {/* Upload Card */}
            <div className="ri-upload-card">
              <label className="ri-label">
                <i className="bi bi-camera-fill me-1"></i>Evidence Photo (Optional)
              </label>
              <div className={`ri-dropzone ${formData.image ? "filled" : ""}`}>
                <input type="file" accept="image/*" className="ri-dropzone-input" onChange={handleImageChange} />
                {formData.image ? (
                  <div>
                    <div className="ri-preview-wrap">
                      <img src={formData.image} alt="Preview" className="ri-preview-img" />
                    </div>
                    <div className="ri-preview-badge">
                      <i className="bi bi-check-circle-fill"></i> Photo attached
                    </div>
                    <span className="ri-preview-change">Click to replace</span>
                  </div>
                ) : (
                  <>
                    <i className="bi bi-cloud-arrow-up-fill ri-dropzone-icon"></i>
                    <p className="ri-dropzone-title">Click or drag photo here</p>
                    <p className="ri-dropzone-sub">JPG, PNG — Max 5 MB</p>
                  </>
                )}
              </div>
            </div>

            {/* Tips Card */}
            <div className="ri-tips-card">
              <p className="ri-tips-title">Tips for a better report</p>
              {TIPS.map((t, i) => (
                <div key={i} className="ri-tip-row">
                  <div className="ri-tip-dot">
                    <i className={`bi bi-${t.icon}`}></i>
                  </div>
                  <p className="ri-tip-text">{t.text}</p>
                </div>
              ))}
            </div>

          </div>
        </div>
      </form>
    </div>
  );
};

export default RaiseComplaint;
