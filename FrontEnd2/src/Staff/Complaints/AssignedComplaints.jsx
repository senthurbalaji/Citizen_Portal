import React, { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useComplaints } from "../../context/ComplaintContext";
import Pagination from "../../Components/Pagination";
import "./AssignedComplaints.css";

const categoryIcons = {
  WaterSupply: "droplet-fill",
  Electricity: "lightning-charge-fill",
  Sanitation: "trash3-fill",
  Roads: "cone-striped",
  Drainage: "moisture",
  Parks: "tree-fill",
  Health: "heart-pulse-fill",
};

const statusConfig = {
  "Pending": { color: "#ef4444", badge: "bg-danger", icon: "hourglass-split", light: "rgba(239,68,68,0.08)" },
  "In Progress": { color: "#f59e0b", badge: "bg-warning text-dark", icon: "arrow-repeat", light: "rgba(245,158,11,0.08)" },
  "Resolved": { color: "#10b981", badge: "bg-success", icon: "check2-all", light: "rgba(16,185,129,0.08)" },
  "Rejected": { color: "#64748b", badge: "bg-secondary", icon: "x-circle", light: "rgba(100,116,139,0.08)" },
};

const AssignedComplaints = () => {
  const { complaints, currentUser } = useComplaints();
  const navigate = useNavigate();
  const [selectedReport, setSelectedReport] = useState(null);

  const assignedReports = useMemo(() => {
    if (!currentUser) return [];
    const lowerName = currentUser.name?.toLowerCase() || '';
    const lowerEmail = currentUser.email?.toLowerCase() || '';
    const userId = String(currentUser.id || '');
    return complaints.filter(c => {
      const assignedTo = String(c.assignedTo || '').toLowerCase();
      const assignedId = String(c.assignedStaffId || '');
      return (
        (assignedTo && (assignedTo === lowerName || assignedTo === lowerEmail || assignedTo === userId)) ||
        (assignedId && (assignedId === userId || assignedId.toLowerCase() === lowerName))
      );
    });
  }, [complaints, currentUser]);

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;
  const [statusFilter, setStatusFilter] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState("All");

  const filteredReports = assignedReports.filter(r =>
    (statusFilter === "All" || r.status === statusFilter) &&
    (categoryFilter === "All" || r.category === categoryFilter)
  );

  const sortedReports = [...filteredReports].sort((a, b) => (b.id > a.id ? 1 : -1));
  const indexOfLastItem = currentPage * itemsPerPage;
  const currentItems = sortedReports.slice(indexOfLastItem - itemsPerPage, indexOfLastItem);
  const totalPages = Math.ceil(filteredReports.length / itemsPerPage);

  const stats = [
    { label: "All Tasks", value: assignedReports.length, filter: "All", color: "#3b82f6", icon: "briefcase-fill" },
    { label: "Pending", value: assignedReports.filter(r => r.status === "Pending").length, filter: "Pending", color: "#ef4444", icon: "hourglass-split" },
    { label: "In Progress", value: assignedReports.filter(r => r.status === "In Progress").length, filter: "In Progress", color: "#f59e0b", icon: "arrow-repeat" },
    { label: "Resolved", value: assignedReports.filter(r => r.status === "Resolved").length, filter: "Resolved", color: "#10b981", icon: "check2-all" },
  ];

  return (
    <div className="container-fluid page-container animate-fade-in">
      {/* Header */}
      <div className="page-header mb-4">
        <div>
          <h3 className="page-title">
            <i className="bi bi-briefcase-fill me-2 text-primary"></i>My Tasks
          </h3>
          <p className="page-subtitle">View and manage all your assigned city reports and field tasks.</p>
        </div>
        <span className="badge bg-soft-primary text-primary px-3 py-2" style={{ borderRadius: '20px', fontSize: '0.8rem' }}>
          <i className="bi bi-briefcase me-1"></i>{assignedReports.length} Reports
        </span>
      </div>

      {/* Stats */}
      <div className="row g-3 mb-4">
        {stats.map((s, i) => (
          <div className="col-6 col-lg-3" key={i}>
            <div className="dashboard-content-card p-3 d-flex align-items-center gap-3"
              onClick={() => { setStatusFilter(s.filter); setCurrentPage(1); }}
              style={{
                cursor: "pointer",
                border: `1.5px solid ${statusFilter === s.filter ? s.color : 'var(--border)'}`,
                borderRadius: "14px", transition: "all 0.18s"
              }}>
              <div className="rounded-3 d-flex align-items-center justify-content-center flex-shrink-0"
                style={{ width: "42px", height: "42px", background: `${s.color}18` }}>
                <i className={`bi bi-${s.icon}`} style={{ color: s.color, fontSize: "1.1rem" }}></i>
              </div>
              <div>
                <h4 className="mb-0 fw-bold" style={{ color: s.color, lineHeight: 1 }}>{s.value}</h4>
                <small className="text-muted">{s.label}</small>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="filter-bar-premium mb-4">
        <div className="row g-3 align-items-end">
          <div className="col-lg-5">
            <div className="filter-section">
              <span className="filter-label-premium">Filter by Status</span>
              <select className="form-select filter-input-premium" value={statusFilter}
                onChange={e => { setStatusFilter(e.target.value); setCurrentPage(1); }}>
                <option value="All">All Statuses</option>
                <option value="Pending">Pending</option>
                <option value="In Progress">In Progress</option>
                <option value="Resolved">Resolved</option>
              </select>
            </div>
          </div>
          <div className="col-lg-5">
            <div className="filter-section">
              <span className="filter-label-premium">Issue Category</span>
              <select className="form-select filter-input-premium" value={categoryFilter}
                onChange={e => { setCategoryFilter(e.target.value); setCurrentPage(1); }}>
                <option value="All">All Categories</option>
                <option value="WaterSupply">Water Supply</option>
                <option value="Electricity">Electricity / Lights</option>
                <option value="Sanitation">Garbage / Sanitation</option>
                <option value="Roads">Roads / Potholes</option>
                <option value="Drainage">Drainage</option>
                <option value="Parks">Parks / Greenery</option>
                <option value="Health">Health / Sanitation</option>
              </select>
            </div>
          </div>
          <div className="col-lg-2">
            <div className="filter-count-badge">
              <i className="bi bi-briefcase-fill me-1 text-primary opacity-75"></i>
              {filteredReports.length} Tasks
            </div>
          </div>
        </div>
      </div>

      {/* Task Cards */}
      <div className="d-flex flex-column gap-3 mb-4">
        {currentItems.length > 0 ? currentItems.map(c => {
          const cfg = statusConfig[c.status] || statusConfig["Pending"];
          const catIcon = categoryIcons[c.category] || "wrench";
          return (
            <div key={c.id} className="dashboard-content-card p-0 overflow-hidden"
              style={{ borderLeft: `4px solid ${cfg.color}`, borderRadius: "14px" }}>
              <div className="p-4">
                <div className="d-flex gap-3 align-items-start">
                  {/* Category Icon */}
                  <div className="rounded-3 d-flex align-items-center justify-content-center flex-shrink-0"
                    style={{ width: "44px", height: "44px", background: cfg.light }}>
                    <i className={`bi bi-${catIcon}`} style={{ color: cfg.color, fontSize: "1.15rem" }}></i>
                  </div>

                  {/* Main Content */}
                  <div className="flex-grow-1 text-start">
                    <div className="d-flex align-items-center gap-2 mb-1 flex-wrap">
                      <span className="fw-bold text-dark" style={{ fontSize: "0.95rem" }}>
                        {c.title || `${c.category} Issue`}
                      </span>
                      <span className={`badge rounded-pill px-2 ${cfg.badge}`} style={{ fontSize: "0.68rem" }}>
                        <i className={`bi bi-${cfg.icon} me-1`}></i>{c.status}
                      </span>
                    </div>
                    <code className="text-muted" style={{ fontSize: "0.7rem" }}>{c.displayId || c.id}</code>
                    <p className="text-muted mt-1 mb-2" style={{
                      fontSize: "0.85rem", lineHeight: "1.5",
                      display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden"
                    }}>
                      {c.description || "No description provided."}
                    </p>
                    <div className="d-flex gap-3 flex-wrap align-items-center">
                      <span className="text-muted small">
                        <i className="bi bi-geo-alt-fill me-1 text-danger"></i>{c.location}
                      </span>
                      <span className="text-muted small">
                        <i className="bi bi-person-fill me-1 text-primary"></i>{c.citizenName || "Citizen"}
                      </span>
                      {c.date && (
                        <span className="text-muted small">
                          <i className="bi bi-calendar3 me-1"></i>{c.date}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Evidence Thumbnail + Actions */}
                  <div className="d-flex flex-column align-items-end gap-2 flex-shrink-0">
                    {c.image ? (
                      <div style={{ width: "52px", height: "52px", borderRadius: "10px", overflow: "hidden", border: "2px solid var(--border)", cursor: "pointer" }}
                        onClick={() => setSelectedReport(c)}>
                        <img src={c.image} alt="Evidence" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                      </div>
                    ) : (
                      <div className="d-flex align-items-center justify-content-center text-muted"
                        style={{ width: "52px", height: "52px", borderRadius: "10px", border: "1.5px dashed var(--border)", background: "var(--bg-soft)", fontSize: "0.65rem" }}>
                        No img
                      </div>
                    )}
                    <div className="d-flex gap-2">
                      <button className="btn btn-sm btn-light rounded-3 border fw-semibold"
                        onClick={() => setSelectedReport(c)} title="View Details">
                        <i className="bi bi-eye-fill text-primary"></i>
                      </button>
                      <button className="btn btn-sm btn-primary rounded-3 fw-semibold px-3"
                        onClick={() => navigate('/staff/complaint-action', { state: { complaint: c } })}>
                        Action <i className="bi bi-arrow-right-short"></i>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        }) : (
          <div className="dashboard-content-card text-center py-5">
            <i className="bi bi-briefcase display-4 mb-3 d-block opacity-25"></i>
            <h5 className="fw-bold text-secondary">No tasks found</h5>
            <p className="text-muted mb-0">No reports match the selected filters.</p>
          </div>
        )}
      </div>

      <Pagination currentPage={currentPage} totalPages={totalPages}
        onPageChange={p => { setCurrentPage(p); window.scrollTo(0, 0); }} />

      {/* Detail Modal */}
      {selectedReport && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(15,23,42,0.6)", backdropFilter: "blur(4px)", zIndex: 1050, display: "flex", alignItems: "center", justifyContent: "center", padding: "1rem" }}>
          <div className="dashboard-content-card" style={{ width: "100%", maxWidth: "680px", borderRadius: "20px", maxHeight: "90vh", overflowY: "auto" }}>
            {/* Modal Header */}
            <div className="d-flex align-items-center gap-3 pb-3 mb-4" style={{ borderBottom: "1px solid var(--border)" }}>
              <div className="rounded-3 d-flex align-items-center justify-content-center text-white flex-shrink-0"
                style={{ width: "42px", height: "42px", background: (statusConfig[selectedReport.status] || statusConfig["Pending"]).color }}>
                <i className={`bi bi-${categoryIcons[selectedReport.category] || "wrench"}`}></i>
              </div>
              <div className="flex-grow-1 text-start">
                <h6 className="fw-bold mb-0">{selectedReport.title || `${selectedReport.category} Issue`}</h6>
                <small className="text-muted">{selectedReport.displayId || selectedReport.id}</small>
              </div>
              <button className="btn-close" onClick={() => setSelectedReport(null)}></button>
            </div>

            <div className="row g-4">
              {/* Left: Info */}
              <div className="col-md-7 text-start">
                <div className="mb-3">
                  <label className="form-label fw-semibold text-muted small text-uppercase mb-1">Description</label>
                  <p className="text-dark mb-0" style={{ lineHeight: "1.6" }}>{selectedReport.description}</p>
                </div>
                <div className="row g-3">
                  {[
                    { label: "Category", value: selectedReport.category || "General", icon: "tag-fill", color: "text-primary" },
                    { label: "Status", value: selectedReport.status, icon: "circle-fill", color: `text-${selectedReport.status === "Resolved" ? "success" : selectedReport.status === "Pending" ? "danger" : "warning"}` },
                    { label: "Location", value: selectedReport.location, icon: "geo-alt-fill", color: "text-danger" },
                    { label: "Reporter", value: selectedReport.citizenName || "Citizen", icon: "person-fill", color: "text-primary" },
                    { label: "Reported", value: selectedReport.date || "—", icon: "calendar3", color: "text-muted" },
                  ].map((row, idx) => (
                    <div key={idx} className={row.label === "Location" || row.label === "Reporter" ? "col-12" : "col-6"}>
                      <label className="form-label fw-semibold text-muted small text-uppercase mb-1">{row.label}</label>
                      <div className="fw-medium text-dark">
                        <i className={`bi bi-${row.icon} me-2 ${row.color}`}></i>{row.value}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right: Evidence */}
              <div className="col-md-5">
                <label className="form-label fw-semibold text-muted small text-uppercase mb-2">Evidence Image</label>
                {selectedReport.image ? (
                  <div className="rounded-3 overflow-hidden" style={{ height: "220px", border: "1.5px solid var(--border)" }}>
                    <img src={selectedReport.image} alt="Evidence" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                  </div>
                ) : (
                  <div className="rounded-3 d-flex flex-column align-items-center justify-content-center text-muted"
                    style={{ height: "220px", border: "2px dashed var(--border)", background: "var(--bg-soft)" }}>
                    <i className="bi bi-image fs-1 mb-2 opacity-25"></i>
                    <span className="small">No image provided</span>
                  </div>
                )}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="d-flex gap-2 mt-4 pt-3" style={{ borderTop: "1px solid var(--border)" }}>
              <button className="btn btn-light flex-grow-1 rounded-3" onClick={() => setSelectedReport(null)}>Close</button>
              <button className="btn btn-primary flex-grow-1 rounded-3 fw-bold"
                onClick={() => { navigate('/staff/complaint-action', { state: { complaint: selectedReport } }); setSelectedReport(null); }}>
                <i className="bi bi-arrow-right-circle me-2"></i>Proceed to Action
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AssignedComplaints;
