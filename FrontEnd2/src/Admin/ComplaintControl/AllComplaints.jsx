import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useComplaints } from "../../context/ComplaintContext";
import Pagination from "../../Components/Pagination";

const AllComplaints = () => {
  const { complaints } = useComplaints();
  const navigate = useNavigate();
  const [selectedReport, setSelectedReport] = useState(null);

  // Filter State
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState("All");

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // Filter Logic
  const filteredComplaints = complaints.filter(c => {
    const matchesSearch = (c.displayId || c.id || "").toString().toLowerCase().includes(searchTerm.toLowerCase()) ||
      (c.description || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      (c.citizenName || "").toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "All" || c.status === statusFilter;
    const matchesCategory = categoryFilter === "All" || c.category === categoryFilter;
    return matchesSearch && matchesStatus && matchesCategory;
  });

  // Pagination Logic
  const sortedComplaints = [...filteredComplaints].sort((a, b) => (b.id - a.id));
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = sortedComplaints.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredComplaints.length / itemsPerPage);

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
    window.scrollTo(0, 0);
  };

  const exportCSV = () => {
    if (filteredComplaints.length === 0) return;

    const headers = ["Complaint ID", "Citizen Name", "Phone", "Category", "Location", "Status", "Assignee", "Date Filed"];
    const rows = filteredComplaints.map(c => [
      c.displayId || c.id,
      c.citizenName || "N/A",
      c.citizenPhone || "N/A",
      c.category,
      c.location ? c.location.replace(/,/g, " ") : "N/A", // Prevent splitting in CSV
      c.status,
      c.assignedTo || "Unassigned",
      c.date || "N/A"
    ]);

    const csvContent = "data:text/csv;charset=utf-8,"
      + [headers.join(","), ...rows.map(e => e.join(","))].join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `CityZen_Complaints_Report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="container-fluid page-container animate-fade-in">
      <div className="page-header d-flex justify-content-between align-items-center mb-4">
        <div className="text-start">
          <h3 className="page-title">City-Wide Reports</h3>
          <p className="page-subtitle">Audit and manage all active citizen reports across the metropolis.</p>
        </div>
        <button
          className="btn btn-outline-success fw-bold d-flex align-items-center gap-2"
          onClick={exportCSV}
          disabled={filteredComplaints.length === 0}
        >
          <i className="bi bi-file-earmark-spreadsheet-fill"></i> Export CSV
        </button>
      </div>

      {/* Premium Filter Bar */}
      <div className="filter-bar-premium animate-fade-in">
        <div className="row g-3 align-items-end">

          {/* Search */}
          <div className="col-lg-4">
            <div className="filter-section">
              <span className="filter-label-premium">Search</span>
              <div className="filter-search-premium">
                <i className="bi bi-search"></i>
                <input
                  type="text"
                  placeholder="ID, citizen name, description..."
                  value={searchTerm}
                  onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                />
              </div>
            </div>
          </div>

          {/* Status */}
          <div className="col-lg-3">
            <div className="filter-section">
              <span className="filter-label-premium">Status</span>
              <select
                className="form-select filter-input-premium"
                value={statusFilter}
                onChange={(e) => { setStatusFilter(e.target.value); setCurrentPage(1); }}
              >
                <option value="All">All Statuses</option>
                <option value="Pending">Pending</option>
                <option value="In Progress">In Progress</option>
                <option value="Resolved">Resolved</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>
          </div>

          {/* Category */}
          <div className="col-lg-3">
            <div className="filter-section">
              <span className="filter-label-premium">Category</span>
              <select
                className="form-select filter-input-premium"
                value={categoryFilter}
                onChange={(e) => { setCategoryFilter(e.target.value); setCurrentPage(1); }}
              >
                <option value="All">All Categories</option>
                <option value="WaterSupply">Water Supply</option>
                <option value="Electricity">Electricity/Lights</option>
                <option value="Sanitation">Garbage/Sanitation</option>
                <option value="Roads">Roads/Potholes</option>
                <option value="Drainage">Drainage</option>
                <option value="Parks">Parks/Greenery</option>
                <option value="Health">Health/Sanitation</option>
              </select>
            </div>
          </div>

          {/* Count */}
          <div className="col-lg-2">
            <div className="filter-count-badge">
              <i className="bi bi-funnel-fill me-1 text-primary opacity-75"></i>
              {filteredComplaints.length} Reports
            </div>
          </div>

        </div>
      </div>

      <div className="dashboard-content-card p-0 overflow-hidden">
        <div className="table-responsive">
          <table className="table data-table align-middle mb-0">
            <thead>
              <tr>
                <th>Lead Citizen</th>
                <th>Complaint ID</th>
                <th>Location</th>
                <th>Status</th>
                <th>Assignee</th>
                <th className="text-center">Evidence</th>
                <th className="text-end">Actions</th>
              </tr>
            </thead>

            <tbody>
              {currentItems.length > 0 ? currentItems.map((c) => (
                <tr key={c.id}>
                  <td>
                    <div className="fw-bold text-main">{c.citizenName || "Ramesh Kumar"}</div>
                    <div className="text-muted small"><i className="bi bi-telephone me-1"></i>{c.citizenPhone || "+91 98765 43210"}</div>
                  </td>
                  <td>
                    <div className="fw-bold text-dark">{c.displayId || c.id}</div>
                    <div className="badge bg-light text-dark border fw-normal mt-1">
                      {c.category}
                    </div>
                  </td>
                  <td>
                    <div className="d-flex align-items-center text-muted small" style={{ maxWidth: '180px' }} title={c.location}>
                      <i className="bi bi-geo-alt-fill text-danger me-2"></i>
                      <span className="text-truncate">{c.location}</span>
                    </div>
                  </td>
                  <td>
                    <span className={`badge rounded-pill px-3 ${c.status === "Pending" ? "bg-soft-warning text-warning border-warning" :
                      c.status === "Resolved" ? "bg-soft-success text-success border-success" :
                        "bg-soft-info text-info border-info"
                      }`}>
                      {c.status}
                    </span>
                  </td>
                  <td>
                    {c.assignedTo ? (
                      <div className="d-flex align-items-center gap-2">
                        <div className="avatar-xs bg-soft-primary text-primary rounded-circle d-flex align-items-center justify-content-center" style={{ width: '28px', height: '28px', fontSize: '0.8rem' }}>
                          {c.assignedTo.charAt(0)}
                        </div>
                        <span className="fw-medium text-dark">{c.assignedTo}</span>
                      </div>
                    ) : (
                      <span className="text-muted small fst-italic">Unassigned</span>
                    )}
                  </td>
                  <td className="text-center">
                    {c.image ? (
                      <div
                        className="mx-auto"
                        style={{ width: '40px', height: '40px', borderRadius: '8px', overflow: 'hidden', boxShadow: 'var(--shadow-sm)', cursor: 'pointer' }}
                        onClick={() => setSelectedReport(c)}
                        title="Click to view full details"
                      >
                        <img src={c.image} alt="Proof" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      </div>
                    ) : (
                      <div className="mx-auto bg-light d-flex align-items-center justify-content-center text-muted" style={{ width: '40px', height: '40px', borderRadius: '8px', border: '1px dashed #ccc', fontSize: '10px' }}>
                        None
                      </div>
                    )}
                  </td>
                  <td className="text-end">
                    <div className="d-flex justify-content-end gap-2">
                      <button
                        className="btn btn-light btn-sm fw-bold border"
                        title="View Full Details"
                        onClick={() => setSelectedReport(c)}
                      >
                        <i className="bi bi-eye-fill"></i>
                      </button>
                      {!c.assignedTo ? (
                        <button
                          className="btn btn-primary btn-sm fw-bold shadow-sm"
                          onClick={() => navigate(`/admin/complaints/assign/${c.id}`)}
                        >
                          <i className="bi bi-person-plus-fill"></i> Assign
                        </button>
                      ) : (
                        <button className="btn btn-soft-info btn-sm fw-medium" disabled>
                          <i className="bi bi-check2-circle"></i> Tracking
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan="7" className="text-center py-5 text-muted">
                    <i className="bi bi-inbox fs-1 d-block mb-3 opacity-25"></i>
                    No active reports found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={handlePageChange}
        />
      </div>

      {/* Detail View Modal */}
      {selectedReport && (
        <div className="modal fade show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)' }}>
          <div className="modal-dialog modal-lg modal-dialog-centered">
            <div className="modal-content border-0 shadow-lg" style={{ borderRadius: '24px' }}>
              <div className="modal-header border-0 pb-0 px-4 pt-4">
                <h5 className="fw-bold text-dark">
                  <i className="bi bi-file-earmark-text-fill text-primary me-2"></i>
                  Complaint {selectedReport.displayId || `#${selectedReport.id}`}
                </h5>
                <button type="button" className="btn-close" onClick={() => setSelectedReport(null)}></button>
              </div>
              <div className="modal-body px-4 pb-4">
                <div className="row mt-3">
                  <div className="col-md-7">
                    <div className="mb-4">
                      <label className="text-muted small fw-bold text-uppercase mb-2 d-block">Description</label>
                      <p className="text-dark fs-5 leading-normal" style={{ fontWeight: '500' }}>{selectedReport.description}</p>
                    </div>

                    <div className="row g-3">
                      <div className="col-6">
                        <label className="text-muted small fw-bold text-uppercase mb-1 d-block">Category</label>
                        <div className="fw-bold">{selectedReport.category}</div>
                      </div>
                      <div className="col-6">
                        <label className="text-muted small fw-bold text-uppercase mb-1 d-block">Status</label>
                        <div>
                          <span className={`badge rounded-pill px-2 ${selectedReport.status === "Pending" ? "bg-warning" : "bg-info"}`}>
                            {selectedReport.status}
                          </span>
                        </div>
                      </div>
                      <div className="col-12">
                        <label className="text-muted small fw-bold text-uppercase mb-1 d-block">Location</label>
                        <div className="text-dark"><i className="bi bi-geo-alt-fill text-danger me-2"></i>{selectedReport.location}</div>
                      </div>
                      <div className="col-12">
                        <label className="text-muted small fw-bold text-uppercase mb-1 d-block">Assignee</label>
                        <div className="text-dark">
                          {selectedReport.assignedTo ? (
                            <span className="fw-bold"><i className="bi bi-person-fill text-primary me-2"></i>{selectedReport.assignedTo}</span>
                          ) : (
                            <span className="text-muted fst-italic">Not yet assigned</span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="col-md-5">
                    <label className="text-muted small fw-bold text-uppercase mb-2 d-block">Evidence Image</label>
                    {selectedReport.image ? (
                      <div className="rounded-4 overflow-hidden shadow-sm border" style={{ height: '300px' }}>
                        <img src={selectedReport.image} alt="Evidence" className="w-100 h-100 object-fit-cover" />
                      </div>
                    ) : (
                      <div className="bg-light rounded-4 d-flex flex-column align-items-center justify-content-center text-muted" style={{ height: '300px', border: '2px dashed #ddd' }}>
                        <i className="bi bi-image fs-1 mb-2 opacity-25"></i>
                        <span>No image provided</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
              <div className="modal-footer border-0 px-4 pb-4 pt-0">
                {!selectedReport.assignedTo && (
                  <button
                    className="btn btn-primary px-4 fw-bold shadow-sm"
                    onClick={() => {
                      setSelectedReport(null);
                      navigate(`/admin/complaints/assign/${selectedReport.id}`);
                    }}
                  >
                    Assign Staff Now
                  </button>
                )}
                <button type="button" className="btn btn-light fw-bold" onClick={() => setSelectedReport(null)}>Close</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AllComplaints;
