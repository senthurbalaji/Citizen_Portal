import React from "react";
import { useNavigate } from "react-router-dom";
import { useComplaints } from "../../context/ComplaintContext";
import "./StaffProfile.css";

/* Renders up to 5 stars, supports half-stars */
const StarRating = ({ value }) => {
  if (value === "N/A" || !value) return <span className="sp-no-rating">No ratings yet</span>;
  const num = parseFloat(value);
  return (
    <div className="sp-stars">
      {[1, 2, 3, 4, 5].map(i => {
        const filled = num >= i;
        const half = !filled && num >= i - 0.5;
        return (
          <i
            key={i}
            className={`bi bi-star${filled ? "-fill" : half ? "-half" : ""}`}
          ></i>
        );
      })}
      <span className="sp-stars-num">{num.toFixed(1)}</span>
    </div>
  );
};

const StaffProfile = () => {
  const navigate = useNavigate();
  const { currentUser, logout, fetchUserProfile, updateUserProfile, complaints } = useComplaints();
  const [isEditing, setIsEditing] = React.useState(false);
  const [formData, setFormData] = React.useState({
    name: "", email: "", phone: "", department: "", role: "", address: ""
  });

  React.useEffect(() => { fetchUserProfile(); }, []);

  React.useEffect(() => {
    if (currentUser) {
      setFormData({
        name: currentUser.name || "",
        email: currentUser.email || "",
        phone: currentUser.mobileNumber || currentUser.phone || "",
        department: currentUser.department || "",
        role: currentUser.jobTitle || currentUser.role || "",
        address: currentUser.address || "",
      });
    }
  }, [currentUser]);

  const staff = currentUser ? {
    ...currentUser,
    name: currentUser.name || "Staff Member",
    role: currentUser.jobTitle || currentUser.role || "Officer",
    department: currentUser.department || "General",
    phone: currentUser.mobileNumber || currentUser.phone || "N/A",
    id: currentUser.id || "S-XXX",
  } : { name: "Loading…", role: "…", department: "…", phone: "…", id: "…" };

  const handleLogout = () => { logout(); navigate("/WelcomeLogin"); };

  const handleUpdate = async () => {
    if (isEditing) {
      await updateUserProfile({
        name: formData.name, mobileNumber: formData.phone,
        department: formData.department, jobTitle: formData.role, address: formData.address,
      });
      setIsEditing(false);
    } else {
      setIsEditing(true);
    }
  };

  /* ── Performance Stats ── */
  const myTasks = complaints.filter(c => {
    const at = String(c.assignedTo || "").toLowerCase();
    const aid = String(c.assignedStaffId || "");
    const nm = (currentUser?.name || "").toLowerCase();
    const em = (currentUser?.email || "").toLowerCase();
    const uid = String(currentUser?.id || "");
    return (at && (at === nm || at === em || at === uid)) ||
      (aid && (aid === uid || aid.toLowerCase() === nm));
  });
  const resolved = myTasks.filter(c => c.status === "Resolved").length;
  const progress = myTasks.length > 0 ? Math.round((resolved / myTasks.length) * 100) : 0;
  const ratedTasks = myTasks.filter(c => c.rating != null && c.rating > 0);
  const avgRating = ratedTasks.length > 0
    ? (ratedTasks.reduce((a, c) => a + Number(c.rating), 0) / ratedTasks.length).toFixed(1)
    : "N/A";

  const perfStats = [
    { label: "Work Progress", value: `${progress}%`, type: "success", icon: "graph-up-arrow" },
    { label: "Tasks Done", value: String(resolved), type: "primary", icon: "check2-all" },
    { label: "Public Rating", value: avgRating, type: "warning", icon: "star-fill" },
  ];

  const fields = [
    { label: "Full Name", value: formData.name, key: "name" },
    { label: "Email Address", value: formData.email, key: "email", fixed: true },
    { label: "Job Title", value: formData.role, key: "role" },
    { label: "Residential Address", value: formData.address, key: "address" },
  ];

  return (
    <div className="sp-page">

      {/* ── Page Header ─────────────────────────────────── */}
      <div className="sp-header">
        <div>
          <h3 className="sp-header-title">
            <i className="bi bi-person-badge-fill me-2 text-primary"></i>My Profile
          </h3>
          <p className="sp-header-subtitle">View and manage your personal records and performance.</p>
        </div>
        <button
          className={`sp-edit-btn btn ${isEditing ? "btn-success" : "btn-primary"}`}
          onClick={handleUpdate}
        >
          <i className={`bi bi-${isEditing ? "check-circle-fill" : "pencil-fill"}`}></i>
          {isEditing ? "Save Changes" : "Edit Profile"}
        </button>
      </div>

      <div className="row g-4">

        {/* ── Left: Identity Card ───────────────────────── */}
        <div className="col-lg-4">
          <div className="sp-identity-card">

            {/* Banner with avatar */}
            <div className="sp-card-banner">
              <div className="sp-card-banner-pattern"></div>
              <div className="sp-avatar-ring">
                <div className="sp-avatar-icon">
                  <i className="bi bi-person-fill"></i>
                </div>
              </div>
            </div>

            <div className="sp-card-body">
              <h4 className="sp-name">{staff.name}</h4>
              <p className="sp-emp-id">ID · {staff.id}</p>
              <div className="sp-role-pill">
                <i className="bi bi-shield-check"></i> {staff.role}
              </div>

              {/* Department chip */}
              <div className="sp-dept-row">
                <div className="sp-dept-icon">
                  <i className="bi bi-building"></i>
                </div>
                <div>
                  <span className="sp-dept-label">Department</span>
                  <span className="sp-dept-value">{staff.department}</span>
                </div>
              </div>

              {/* Phone chip */}
              <div className="sp-dept-row">
                <div className="sp-dept-icon">
                  <i className="bi bi-telephone-fill"></i>
                </div>
                <div>
                  <span className="sp-dept-label">Phone</span>
                  <span className="sp-dept-value">{staff.phone}</span>
                </div>
              </div>

              <button className="sp-logout-btn" onClick={handleLogout}>
                <i className="bi bi-box-arrow-right"></i> Sign Out
              </button>
            </div>
          </div>
        </div>

        {/* ── Right: Details + Performance ─────────────── */}
        <div className="col-lg-8">
          <div className="sp-details-card">

            {/* Personal Details */}
            <div className="sp-section-head">
              <div className="sp-section-head-icon">
                <i className="bi bi-person-lines-fill"></i>
              </div>
              <h5 className="sp-section-title">Personal Details</h5>
            </div>

            <div className="row g-3 mb-2">
              {fields.map((f, i) => (
                <div key={i} className={f.key === "address" ? "col-12" : "col-md-6"}>
                  <label className="sp-field-label">{f.label}</label>
                  {isEditing && !f.fixed ? (
                    f.key === "address" ? (
                      <textarea
                        className="sp-field-input"
                        rows={2}
                        value={f.value}
                        onChange={e => setFormData({ ...formData, [f.key]: e.target.value })}
                        style={{ resize: "none" }}
                      />
                    ) : (
                      <input
                        className="sp-field-input"
                        value={f.value}
                        onChange={e => setFormData({ ...formData, [f.key]: e.target.value })}
                      />
                    )
                  ) : (
                    <div className="sp-field-value">{f.value || "—"}</div>
                  )}
                </div>
              ))}
            </div>

            <hr className="sp-divider" />

            {/* Performance Section */}
            <div className="sp-section-head">
              <div className="sp-section-head-icon">
                <i className="bi bi-bar-chart-fill"></i>
              </div>
              <h5 className="sp-section-title">My Performance</h5>
            </div>

            <div className="row g-3">
              {/* Work Progress & Tasks Done */}
              {perfStats.slice(0, 2).map((s, i) => (
                <div key={i} className="col-md-4">
                  <div className={`sp-stat ${s.type}`}>
                    <div className="sp-stat-icon-box">
                      <i className={`bi bi-${s.icon}`}></i>
                    </div>
                    <div>
                      <div className="sp-stat-num">{s.value}</div>
                      <p className="sp-stat-lbl">{s.label}</p>
                    </div>
                  </div>
                </div>
              ))}

              {/* Public Rating — dynamic stars */}
              <div className="col-md-4">
                <div className="sp-stat warning">
                  <div className="sp-stat-icon-box">
                    <i className="bi bi-star-fill"></i>
                  </div>
                  <div>
                    <StarRating value={avgRating} />
                    <p className="sp-stat-lbl">Public Rating</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StaffProfile;
