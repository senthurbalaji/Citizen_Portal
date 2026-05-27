import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useComplaints } from "../../context/ComplaintContext";
import Pagination from "../../Components/Pagination";

const StaffList = () => {
  const navigate = useNavigate();
  const { staff, toggleStaffStatus, updateStaff } = useComplaints();

  const [editingStaff, setEditingStaff] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    department: "",
    role: "",
    phone: "",
    address: ""
  });

  // Filter State
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Filter Logic
  const filteredStaff = staff.filter(s => {
    const matchesSearch = (s.name || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      (s.email || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      (s.department || "").toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "All" ||
      (statusFilter === "Active" && s.active) ||
      (statusFilter === "Inactive" && !s.active);
    return matchesSearch && matchesStatus;
  });

  // Pagination Logic
  const sortedStaff = [...filteredStaff].sort((a, b) => (b.id - a.id));
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = sortedStaff.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredStaff.length / itemsPerPage);

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
    window.scrollTo(0, 0);
  };

  const handleEditClick = (s) => {
    setEditingStaff(s);
    setFormData({
      name: s.name,
      department: s.department,
      role: s.role,
      phone: s.phone || "",
      address: s.address || ""
    });
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    const result = await updateStaff(editingStaff.id, formData);
    if (result) {
      setEditingStaff(null);
    }
  };

  return (
    <div className="container-fluid page-container animate-fade-in">
      <div className="page-header">
        <div>
          <h3 className="page-title">Municipal Staff</h3>
          <p className="page-subtitle">Manage departmental personnel and their active status.</p>
        </div>
        <button
          className="btn btn-primary d-flex align-items-center gap-2 shadow-sm"
          onClick={() => navigate('/admin/users/create')}
        >
          <i className="bi bi-plus-lg"></i>
          <span>Add Staff</span>
        </button>
      </div>

      {/* Premium Filter Bar */}
      <div className="filter-bar-premium animate-fade-in mb-4">
        <div className="row g-3 align-items-end">

          {/* Search */}
          <div className="col-lg-5">
            <div className="filter-section">
              <span className="filter-label-premium">Search Staff</span>
              <div className="filter-search-premium">
                <i className="bi bi-search"></i>
                <input
                  type="text"
                  placeholder="Name, email, department..."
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
                <option value="Inactive">Inactive Only</option>
              </select>
            </div>
          </div>

          {/* Count */}
          <div className="col-lg-3">
            <div className="filter-count-badge">
              <i className="bi bi-person-badge-fill me-1 opacity-75"></i>
              {filteredStaff.length} Employees
            </div>
          </div>

        </div>
      </div>

      <div className="dashboard-content-card p-0 overflow-hidden">
        <div className="table-responsive">
          <table className="table data-table align-middle mb-0">
            <thead>
              <tr>
                <th>Staff Member</th>
                <th>Role & Dept</th>
                <th>Contact Info</th>
                <th>Status</th>
                <th className="text-end">Actions</th>
              </tr>
            </thead>

            <tbody>
              {currentItems.map((s) => (
                <tr key={s.id}>
                  <td>
                    <div className="list-avatar-wrapper">
                      <div className="list-avatar">
                        {s.name ? s.name.split(' ').slice(0, 2).map(n => n.charAt(0)).join('').toUpperCase() : '?'}
                      </div>
                      <div>
                        <div className="fw-bold text-dark">{s.name || 'Unknown Staff'}</div>
                        <div className="small text-muted">#{s.id}</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div className="d-flex flex-column">
                      <span className="fw-semibold text-main">{s.jobTitle || s.role || 'N/A'}</span>
                      <span className="badge bg-light text-dark border fw-normal mt-1 w-fit-content">{s.department || 'Unassigned'}</span>
                    </div>
                  </td>
                  <td>
                    <div className="d-flex flex-column small text-muted">
                      <span className="mb-1"><i className="bi bi-envelope me-2 text-primary opacity-75"></i>{s.email || 'N/A'}</span>
                      <span><i className="bi bi-telephone me-2 text-primary opacity-75"></i>{s.mobileNumber || s.phone || 'N/A'}</span>
                    </div>
                  </td>
                  <td>
                    <span className={`badge rounded-pill px-3 ${s.active ? "bg-soft-success text-success border-success" : "bg-soft-danger text-danger border-danger"}`}>
                      {s.active ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="text-end">
                    <div className="d-flex justify-content-end gap-2">
                      <button
                        className="btn btn-sm btn-outline-primary fw-bold"
                        title="Edit Staff"
                        onClick={() => handleEditClick(s)}
                      >
                        <i className="bi bi-pencil-fill"></i>
                      </button>
                      <button
                        className={`btn btn-sm ${s.active ? 'btn-danger' : 'btn-success'} bg-opacity-10 border-0`}
                        style={{ width: '32px', height: '32px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}
                        onClick={() => toggleStaffStatus(s.id)}
                        title={s.active ? "Lock Account" : "Activate Account"}
                      >
                        <i className={`bi bi-${s.active ? 'lock-fill' : 'unlock-fill'}`}></i>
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

      {/* Edit Modal */}
      {editingStaff && (
        <div className="modal fade show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 shadow-lg" style={{ borderRadius: '20px' }}>
              <div className="modal-header border-0 pb-0">
                <h5 className="fw-bold text-dark">Edit Staff Profile</h5>
                <button type="button" className="btn-close" onClick={() => setEditingStaff(null)}></button>
              </div>
              <form onSubmit={handleUpdate}>
                <div className="modal-body py-4">
                  <div className="mb-3">
                    <label className="form-label small fw-bold text-muted">Full Name</label>
                    <input
                      type="text"
                      className="form-control"
                      value={formData.name}
                      onChange={e => setFormData({ ...formData, name: e.target.value })}
                      required
                    />
                  </div>
                  <div className="row">
                    <div className="col-md-6 mb-3">
                      <label className="form-label small fw-bold text-muted">Department</label>
                      <select
                        className="form-select"
                        value={formData.department}
                        onChange={e => setFormData({ ...formData, department: e.target.value })}
                        required
                      >
                        <option value="Public Works">Public Works</option>
                        <option value="Health/Sanitation">Health/Sanitation</option>
                        <option value="Electricity">Electricity</option>
                        <option value="Water Supply">Water Supply</option>
                        <option value="Traffic/Roads">Traffic/Roads</option>
                        <option value="Tax Office">Tax Office</option>
                      </select>
                    </div>
                    <div className="col-md-6 mb-3">
                      <label className="form-label small fw-bold text-muted">Job Title / Role</label>
                      <input
                        type="text"
                        className="form-control"
                        value={formData.role}
                        onChange={e => setFormData({ ...formData, role: e.target.value })}
                        required
                      />
                    </div>
                  </div>
                  <div className="mb-3">
                    <label className="form-label small fw-bold text-muted">Contact Phone</label>
                    <input
                      type="text"
                      className="form-control"
                      value={formData.phone}
                      onChange={e => setFormData({ ...formData, phone: e.target.value })}
                    />
                  </div>
                  <div className="mb-0">
                    <label className="form-label small fw-bold text-muted">Address</label>
                    <textarea
                      className="form-control"
                      rows="2"
                      value={formData.address}
                      onChange={e => setFormData({ ...formData, address: e.target.value })}
                    ></textarea>
                  </div>
                </div>
                <div className="modal-footer border-0 pt-0">
                  <button type="button" className="btn btn-light fw-bold" onClick={() => setEditingStaff(null)}>Cancel</button>
                  <button type="submit" className="btn btn-primary px-4 fw-bold shadow-sm">Save Changes</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StaffList;
