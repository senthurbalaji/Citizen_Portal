import { useNavigate } from "react-router-dom";
import React, { useState } from "react";
import { useComplaints } from "../../context/ComplaintContext";
import Pagination from "../../Components/Pagination";


const CitizenList = () => {
  const navigate = useNavigate();
  const { citizens, complaints, toggleCitizenAccess } = useComplaints();

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Filter State
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  // Filter Logic
  const filteredCitizens = citizens.filter(c => {
    const matchesSearch = (c.name || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      (c.email || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      (c.city || "").toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "All" ||
      (statusFilter === "Active" && !c.restricted) ||
      (statusFilter === "Restricted" && c.restricted);
    return matchesSearch && matchesStatus;
  });

  // Pagination Logic
  const sortedCitizens = [...filteredCitizens].sort((a, b) => (b.id - a.id));
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = sortedCitizens.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredCitizens.length / itemsPerPage);

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
    window.scrollTo(0, 0);
  };

  return (
    <div className="container-fluid page-container">
      <div className="page-header">
        <div>
          <h3 className="page-title">Citizen Registry</h3>
          <p className="page-subtitle">Manage registered citizens and oversee account statuses.</p>
        </div>
      </div>

      {/* Premium Filter Bar */}
      {/* Premium Filter Bar */}
      <div className="filter-bar-premium animate-fade-in mb-4">
        <div className="row g-3 align-items-end">

          {/* Search */}
          <div className="col-lg-5">
            <div className="filter-section">
              <span className="filter-label-premium">Search Citizens</span>
              <div className="filter-search-premium">
                <i className="bi bi-search"></i>
                <input
                  type="text"
                  placeholder="ID, name, email..."
                  value={searchTerm}
                  onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                />
              </div>
            </div>
          </div>

          {/* Status */}
          <div className="col-lg-4">
            <div className="filter-section">
              <span className="filter-label-premium">Status</span>
              <select
                className="form-select filter-input-premium"
                value={statusFilter}
                onChange={(e) => { setStatusFilter(e.target.value); setCurrentPage(1); }}
              >
                <option value="All">All Statuses</option>
                <option value="Active">Active Only</option>
                <option value="Restricted">Restricted Only</option>
              </select>
            </div>
          </div>

          {/* Count */}
          <div className="col-lg-3">
            <div className="filter-count-badge">
              <i className="bi bi-people-fill me-1 opacity-75"></i>
              {filteredCitizens.length} Citizens
            </div>
          </div>

        </div>
      </div>

      <div className="data-table-card">
        <div className="table-responsive">
          <table className="table data-table mb-0">
            <thead>
              <tr>
                <th>Profile Profile</th>
                <th>Contact Info</th>
                <th>Engagement</th>
                <th>Status</th>
                <th className="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              {currentItems.map((citizen) => (
                <tr key={citizen.id}>
                  <td>
                    <div className="list-avatar-wrapper">
                      <div className="list-avatar">
                        {citizen.name ? citizen.name.charAt(0).toUpperCase() : '?'}
                      </div>
                      <div>
                        <div className="fw-bold text-dark">{citizen.name || 'Unknown Citizen'}</div>
                        <div className="small text-muted">#{citizen.id}</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div className="d-flex flex-column small">
                      <span className="mb-1"><i className="bi bi-envelope me-2 text-primary opacity-75"></i>{citizen.email || 'N/A'}</span>
                      <span><i className="bi bi-telephone me-2 text-primary opacity-75"></i>{citizen.phone || citizen.mobileNumber || 'N/A'}</span>
                    </div>
                  </td>
                  <td>
                    <div className="d-flex align-items-center gap-2">
                      <span className="badge bg-soft-primary text-primary border border-primary-subtle">
                        {complaints.filter(c => String(c.citizenId) === String(citizen.id)).length} Reports
                      </span>
                    </div>
                  </td>
                  <td>
                    {citizen.restricted ? (
                      <span className="badge bg-soft-danger text-danger"><i className="bi bi-ban me-1"></i>Restricted</span>
                    ) : (
                      <span className="badge bg-soft-success text-success"><i className="bi bi-check-circle me-1"></i>Active</span>
                    )}
                  </td>
                  <td className="text-end">
                    <div className="d-flex justify-content-end gap-2">
                      <button
                        className="btn btn-sm btn-outline-primary fw-bold"
                        onClick={() => {
                          navigate(`/admin/users/citizens/${citizen.id}`);
                        }}
                      >
                        <i className="bi bi-eye-fill me-1"></i> Inspect
                      </button>

                      <button
                        className={`btn btn-sm ${citizen.restricted ? 'btn-success' : 'btn-danger'} bg-opacity-10 border-0`}
                        style={{ width: '32px', height: '32px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}
                        onClick={() => toggleCitizenAccess(citizen.id)}
                        title={citizen.restricted ? "Restore Access" : "Restrict Access"}
                      >
                        <i className={`bi bi-${citizen.restricted ? 'unlock-fill' : 'slash-circle'}`}></i>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={handlePageChange}
        />
      </div>
    </div>
  );
};

export default CitizenList;
