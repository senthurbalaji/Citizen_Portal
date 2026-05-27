import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from "react-router-dom";
import { useComplaints } from "../../context/ComplaintContext";

const CreateStaff = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { addStaff, showToast, citizens } = useComplaints();

  const [mode, setMode] = useState('new'); // 'new' or 'citizen'
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredCitizens, setFilteredCitizens] = useState([]);

  // Check for navigation state
  useEffect(() => {
    if (location.state?.initialMode) {
      setMode(location.state.initialMode);
    }
    if (location.state?.prefill) {
      setSearchTerm(location.state.prefill);
      // Trigger search immediately if citizens are loaded
      const term = location.state.prefill;
      if (term && citizens.length > 0) {
        const results = citizens.filter(c =>
          c.name.toLowerCase().includes(term.toLowerCase()) ||
          c.email.toLowerCase().includes(term.toLowerCase())
        );
        setFilteredCitizens(results);
      }
    }
  }, [location.state, citizens]);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    department: 'Water & Sewage',
    role: 'Field Officer'
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSearch = (e) => {
    const term = e.target.value;
    setSearchTerm(term);
    if (term.length > 1) {
      const results = citizens.filter(c =>
        c.name.toLowerCase().includes(term.toLowerCase()) ||
        c.email.toLowerCase().includes(term.toLowerCase())
      );
      setFilteredCitizens(results);
    } else {
      setFilteredCitizens([]);
    }
  };

  const selectCitizen = (citizen) => {
    setFormData({
      ...formData,
      name: citizen.name,
      email: citizen.email,
      phone: citizen.phone
    });
    setSearchTerm('');
    setFilteredCitizens([]);
    showToast(`Data loaded for ${citizen.name}`, "info");
  };

  const handleOnboard = (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.phone || !formData.password) return showToast("Please fill all required fields", "warning");

    addStaff(formData);
    showToast("New staff member onboarded successfully.", "success");
    navigate("/admin/users/staff");
  };

  return (
    <div className="container-fluid page-container animate-fade-in">
      <div className="page-header">
        <div>
          <h3 className="page-title">Onboard Personnel</h3>
          <p className="page-subtitle">Add new staff members or promote existing citizens.</p>
        </div>
      </div>

      <div className="d-flex gap-3 mb-4">
        <button
          className={`btn ${mode === 'new' ? 'btn-primary' : 'btn-white'} flex-grow-1 py-3 fw-bold`}
          onClick={() => { setMode('new'); setFormData({ name: '', email: '', phone: '', password: '', department: 'Water & Sewage', role: 'Field Officer' }); }}
        >
          <i className="bi bi-person-plus-fill me-2 fs-5"></i> New Hire
        </button>
        <button
          className={`btn ${mode === 'citizen' ? 'btn-primary' : 'btn-white'} flex-grow-1 py-3 fw-bold`}
          onClick={() => setMode('citizen')}
        >
          <i className="bi bi-person-up me-2 fs-5"></i> Promote Citizen
        </button>
      </div>

      <div className="row justify-content-center">
        <div className="col-lg-9">

          {mode === 'citizen' && (
            <div className="dashboard-content-card mb-4 p-4 border-primary">
              <label className="fw-bold mb-2">Find Citizen</label>
              <div className="input-group input-group-lg">
                <span className="input-group-text bg-white text-primary border-end-0"><i className="bi bi-search"></i></span>
                <input
                  type="text"
                  className="form-control border-start-0 ps-0"
                  placeholder="Search by name or email..."
                  value={searchTerm}
                  onChange={handleSearch}
                />
              </div>

              {filteredCitizens.length > 0 && (
                <div className="mt-3 bg-white border rounded shadow-sm overflow-hidden">
                  {filteredCitizens.map(c => (
                    <div key={c.id} className="p-3 border-bottom d-flex align-items-center justify-content-between hover-bg-soft" onClick={() => selectCitizen(c)} style={{ cursor: 'pointer' }}>
                      <div>
                        <div className="fw-bold text-dark">{c.name}</div>
                        <div className="text-muted small">{c.email}</div>
                      </div>
                      <button className="btn btn-sm btn-outline-primary">Select</button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="dashboard-content-card p-5">
            <div className="d-flex align-items-center mb-4 pb-3 border-bottom">
              <i className="bi bi-file-earmark-person fs-3 text-primary me-3"></i>
              <h5 className="mb-0 fw-bold">Staff Details</h5>
            </div>

            <form className="row g-4 text-start" onSubmit={handleOnboard}>
              <div className="col-md-6">
                <label className="form-label text-muted small fw-bold text-uppercase">Full Name</label>
                <input
                  className="form-control form-control-lg"
                  name="name"
                  placeholder="e.g. Arun Kumar"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="col-md-6">
                <label className="form-label text-muted small fw-bold text-uppercase">Official Email</label>
                <input
                  type="email"
                  className="form-control form-control-lg"
                  name="email"
                  placeholder="e.g. arun@cityzen.gov"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="col-md-6">
                <label className="form-label text-muted small fw-bold text-uppercase">Contact Number</label>
                <div className="input-group input-group-lg">
                  <span className="input-group-text bg-light text-muted">+91</span>
                  <input
                    className="form-control"
                    name="phone"
                    placeholder="98765 43210"
                    value={formData.phone}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="col-md-6">
                <label className="form-label text-muted small fw-bold text-uppercase">Initial Password</label>
                <div className="input-group input-group-lg">
                  <span className="input-group-text bg-light text-muted"><i className="bi bi-shield-lock"></i></span>
                  <input
                    type="password"
                    className="form-control"
                    name="password"
                    placeholder="Set login password"
                    value={formData.password}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="col-12 mt-4">
                <div className="d-flex align-items-center mb-3 pb-2 border-bottom">
                  <i className="bi bi-diagram-2 fs-4 text-primary me-3"></i>
                  <h5 className="mb-0 fw-bold">Assignment & Role</h5>
                </div>
              </div>

              <div className="col-md-6">
                <label className="form-label text-muted small fw-bold text-uppercase">Department</label>
                <select
                  className="form-select form-select-lg"
                  name="department"
                  value={formData.department}
                  onChange={handleChange}
                >
                  <option>Water & Sewage</option>
                  <option>Energy & Power</option>
                  <option>Sanitation & Waste</option>
                  <option>Roads & Transport</option>
                  <option>Public Health</option>
                  <option>Emergency Services</option>
                </select>
              </div>

              <div className="col-md-6">
                <label className="form-label text-muted small fw-bold text-uppercase">Role / Hierarchy</label>
                <select
                  className="form-select form-select-lg"
                  name="role"
                  value={formData.role}
                  onChange={handleChange}
                >
                  <option>Field Officer</option>
                  <option>Supervisor</option>
                  <option>Zonal Lead</option>
                  <option>Department Head</option>
                </select>
              </div>

              <div className="col-12 text-end pt-5 d-flex gap-3 justify-content-end">
                <button
                  type="button"
                  className="btn btn-white btn-lg px-4"
                  onClick={() => navigate(-1)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary btn-lg px-5 shadow-lg"
                >
                  <i className="bi bi-check-lg me-2"></i>
                  Complete Onboarding
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreateStaff;
