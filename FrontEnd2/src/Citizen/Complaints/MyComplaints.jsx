import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useComplaints } from "../../context/ComplaintContext";
import Pagination from "../../Components/Pagination";
import { jsPDF } from "jspdf";
import "./MyComplaints.css";

const MyComplaints = () => {
  const { complaints, submitFeedback, deleteComplaint, currentUser } = useComplaints();

  const [selectedReport, setSelectedReport] = useState(null);

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  // Filter State
  const [statusFilter, setStatusFilter] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState("All");

  // Feedback State
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [selectedComplaintId, setSelectedComplaintId] = useState(null);
  const [rating, setRating] = useState(5);
  const [feedbackComments, setFeedbackComments] = useState("");

  const myComplaints = complaints.filter(comp => comp.citizenId?.toString() === currentUser?.id?.toString() || comp.citizenEmail === currentUser?.email);

  // Filter Logic
  const filteredComplaints = myComplaints.filter(c => {
    const matchesStatus = statusFilter === "All" || c.status === statusFilter;
    const matchesCategory = categoryFilter === "All" || c.category === categoryFilter;
    return matchesStatus && matchesCategory;
  });

  // Pagination Logic
  const sortedComplaints = [...filteredComplaints].sort((a, b) => b.id - a.id);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = sortedComplaints.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredComplaints.length / itemsPerPage);

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
    window.scrollTo(0, 0);
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Resolved': return { class: 'badge-soft-success', icon: 'check-circle-fill' };
      case 'In Progress': return { class: 'badge-soft-warning', icon: 'hourglass-split' };
      case 'Pending': return { class: 'badge-soft-primary', icon: 'clock-fill' };
      case 'Rejected': return { class: 'badge-soft-danger', icon: 'x-circle-fill' };
      default: return { class: 'bg-secondary text-white', icon: 'circle-fill' };
    }
  };

  const openFeedback = (id) => {
    setSelectedComplaintId(id);
    setRating(5);
    setFeedbackComments("");
    setShowFeedbackModal(true);
  };

  const handleSubmitFeedback = () => {
    if (selectedComplaintId) {
      submitFeedback(selectedComplaintId, rating, feedbackComments);
      setShowFeedbackModal(false);
    }
  };

  const downloadPDF = (report) => {
    const doc = new jsPDF();

    // Brand Header background
    doc.setFillColor(3, 5, 91); // Midnight Blue
    doc.rect(0, 0, 210, 40, "F");

    // Title text
    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(22);
    doc.text("CityZen GovTech Portal", 20, 25);

    // Subheader
    doc.setTextColor(30, 41, 59);
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text(`Official Receipt for Complaint ID: ${report.displayId || report.id}`, 20, 55);

    // Draw Divider
    doc.setDrawColor(226, 232, 240);
    doc.line(20, 60, 190, 60);

    doc.setFontSize(11);
    doc.setFont("helvetica", "bold");
    doc.text("Report Details:", 20, 70);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.text(`Category: ${report.category || 'General'}`, 20, 80);
    doc.text(`Date Filed: ${report.date || 'N/A'}`, 20, 90);
    doc.text(`Status: ${report.status}`, 20, 100);
    doc.text(`Location: ${report.location}`, 20, 110);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.text("Description:", 20, 125);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);

    // Wrap description text
    const splitDesc = doc.splitTextToSize(report.description || 'No description provided.', 170);
    doc.text(splitDesc, 20, 135);

    // Assigned details
    const assignY = 135 + (splitDesc.length * 6);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.text("Assignment Info:", 20, assignY);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.text(`Assigned Representative: ${report.assignedTo || 'Pending Dispatch'}`, 20, assignY + 10);

    if (report.status === 'Resolved' && report.completionNotes) {
      doc.text(`Resolution Notes: ${report.completionNotes}`, 20, assignY + 20);
    }

    // Footer signature
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184);
    doc.text("This is an automatically generated receipt from the CityZen Portal. No physical signature is required.", 20, 280);

    doc.save(`CityZen_Report_${report.id}.pdf`);
  };

  const renderTimeline = (report) => {
    if (report.status === 'Rejected') {
      return (
        <div className="progress-stepper ps-3">
          <div className="stepper-item completed">
            <div className="stepper-icon-circle"><i className="bi bi-check"></i></div>
            <div className="stepper-content">
              <span className="stepper-title">Report Filed</span>
              <span className="stepper-desc">Submitted successfully on {report.date}</span>
            </div>
          </div>
          <div className="stepper-item rejected">
            <div className="stepper-icon-circle"><i className="bi bi-x-lg"></i></div>
            <div className="stepper-content">
              <span className="stepper-title">Report Rejected</span>
              <span className="stepper-desc">{report.rejectionReason || "Does not meet municipal reporting criteria."}</span>
            </div>
          </div>
        </div>
      );
    }

    const isPending = report.status === 'Pending';
    const isInProgress = report.status === 'In Progress';
    const isResolved = report.status === 'Resolved';

    return (
      <div className="progress-stepper ps-3">
        {/* Step 1 */}
        <div className="stepper-item completed">
          <div className="stepper-icon-circle"><i className="bi bi-check"></i></div>
          <div className="stepper-content">
            <span className="stepper-title">Report Filed</span>
            <span className="stepper-desc">Filed on {report.date}</span>
          </div>
        </div>

        {/* Step 2 */}
        <div className={`stepper-item ${isPending ? 'active' : 'completed'}`}>
          <div className="stepper-icon-circle">{isPending ? <i className="bi bi-slash-circle"></i> : <i className="bi bi-check"></i>}</div>
          <div className="stepper-content">
            <span className="stepper-title">Verification</span>
            <span className="stepper-desc">{isPending ? "Awaiting municipal validation review" : "Validated & approved for action"}</span>
          </div>
        </div>

        {/* Step 3 */}
        <div className={`stepper-item ${isPending ? 'pending' : (isInProgress ? 'active' : 'completed')}`}>
          <div className="stepper-icon-circle">{isPending ? "" : (isInProgress ? <i className="bi bi-arrow-right-short"></i> : <i className="bi bi-check"></i>)}</div>
          <div className="stepper-content">
            <span className="stepper-title">Dispatched & Assigned</span>
            <span className="stepper-desc">
              {report.assignedTo
                ? `Dispatched to ${report.assignedTo}`
                : (isPending ? "Awaiting dispatch team assignment" : "Assigned to departmental rep")}
            </span>
          </div>
        </div>

        {/* Step 4 */}
        <div className={`stepper-item ${isPending ? 'pending' : (isInProgress ? 'active' : (isResolved ? 'completed' : 'pending'))}`}>
          <div className="stepper-icon-circle">{isResolved ? <i className="bi bi-check"></i> : (isInProgress ? <span className="spinner-border spinner-border-sm" style={{ width: '8px', height: '8px', borderWidth: '1px' }}></span> : "")}</div>
          <div className="stepper-content">
            <span className="stepper-title">Action In Progress</span>
            <span className="stepper-desc">
              {isResolved ? "Remediation work completed" : (isInProgress ? "Field work is active" : "Awaiting site dispatch")}
            </span>
          </div>
        </div>

        {/* Step 5 */}
        <div className={`stepper-item ${isResolved ? 'completed' : 'pending'}`}>
          <div className="stepper-icon-circle">{isResolved ? <i className="bi bi-patch-check-fill text-white fs-6"></i> : ""}</div>
          <div className="stepper-content">
            <span className="stepper-title">Resolved & Closed</span>
            <span className="stepper-desc">{isResolved ? "Issue solved. Feedback request active." : "Pending resolution completion"}</span>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="container-fluid citizen-mycomplaints-container">
      <div className="citizen-mycomplaints-header text-start">
        <div className="d-flex align-items-center">
          <div className="citizen-mycomplaints-header-icon">
            <i className="bi bi-list-check fs-2"></i>
          </div>
          <div>
            <h4 className="citizen-mycomplaints-title">My Reports</h4>
            <p className="citizen-mycomplaints-subtitle">Track the status of your reported issues</p>
          </div>
        </div>
        <Link to="/citizen/raise-complaint" className="btn btn-primary citizen-mycomplaints-raise-btn ripple">
          <i className="bi bi-plus-lg me-2"></i> New Report
        </Link>
      </div>

      {/* Premium Filter Bar */}
      <div className="filter-bar-premium animate-fade-in">
        <div className="row g-3 align-items-end">

          {/* Status */}
          <div className="col-lg-5">
            <div className="filter-section">
              <span className="filter-label-premium">Filter by Status</span>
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
          <div className="col-lg-5">
            <div className="filter-section">
              <span className="filter-label-premium">Issue Category</span>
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
              <i className="bi bi-file-earmark-text me-1 text-primary opacity-75"></i>
              {filteredComplaints.length} Reports
            </div>
          </div>

        </div>
      </div>

      <div className="card dashboard-card citizen-mycomplaints-table-card">
        <div className="table-responsive">
          <table className="table table-hover citizen-mycomplaints-table mb-0">
            <thead>
              <tr>
                <th>ID</th>
                <th>Issue Details</th>
                <th>Category</th>
                <th>Assigned Staff</th>
                <th className="text-center">Status</th>
                <th className="text-center">Evidence</th>
                <th className="text-end">Actions</th>
              </tr>
            </thead>
            <tbody className="text-start">
              {currentItems.length > 0 ? (
                currentItems.map((comp) => {
                  const statusStyle = getStatusBadge(comp.status);
                  return (
                    <tr key={comp.id} className="transition" style={{ verticalAlign: 'middle' }}>
                      <td className="citizen-mycomplaints-id">{comp.displayId || `#${comp.id}`}</td>
                      <td>
                        <div className="citizen-mycomplaints-issue-title text-truncate" style={{ maxWidth: '200px' }}>{comp.description}</div>
                        <div className="citizen-mycomplaints-issue-location small">
                          <i className="bi bi-geo-alt me-1"></i>{comp.location}
                        </div>
                        {comp.status === 'Rejected' && comp.rejectionReason && (
                          <div className="mt-1 text-danger small fw-bold">
                            <i className="bi bi-exclamation-triangle-fill me-1"></i>
                            {comp.rejectionReason}
                          </div>
                        )}
                      </td>
                      <td>
                        <span className="badge bg-light text-dark border citizen-mycomplaints-category-label">
                          {comp.category || "General"}
                        </span>
                      </td>
                      <td>
                        {comp.assignedTo ? (
                          <div className="citizen-mycomplaints-staff">
                            <i className="bi bi-person-circle me-1 text-primary"></i>
                            {comp.assignedTo}
                          </div>
                        ) : (
                          <span className="text-muted small">Awaiting Dispatch</span>
                        )}
                      </td>
                      <td className="text-center">
                        <span className={`citizen-mycomplaints-status-badge ${statusStyle.class}`}>
                          <i className={`bi bi-${statusStyle.icon}`}></i>
                          {comp.status}
                        </span>
                      </td>
                      <td className="text-center">
                        {comp.image ? (
                          <div
                            className="mx-auto"
                            style={{ width: '40px', height: '40px', borderRadius: '8px', overflow: 'hidden', boxShadow: '0 2px 4px rgba(0,0,0,0.1)', cursor: 'pointer' }}
                            onClick={() => setSelectedReport(comp)}
                            title="View Full Details"
                          >
                            <img src={comp.image} alt="Proof" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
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
                            onClick={() => setSelectedReport(comp)}
                          >
                            <i className="bi bi-eye-fill"></i>
                          </button>
                          {comp.status === 'Resolved' && !comp.feedback && (
                            <button
                              className="btn btn-sm btn-outline-success fw-bold"
                              onClick={() => openFeedback(comp.id)}
                            >
                              <i className="bi bi-star"></i>
                            </button>
                          )}
                          {comp.feedback && (
                            <span className="badge bg-warning text-dark border border-warning" style={{ fontSize: '0.7rem' }}>
                              <i className="bi bi-star-fill me-1"></i> {comp.feedback.rating}/5
                            </span>
                          )}
                          {comp.status === 'Pending' && (
                            <button
                              className="btn btn-sm btn-outline-danger fw-bold"
                              title="Withdraw Complaint"
                              onClick={() => deleteComplaint(comp.id)}
                            >
                              <i className="bi bi-trash-fill"></i>
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="7">
                    <div className="citizen-mycomplaints-empty">
                      <div className="citizen-mycomplaints-empty-icon">
                        <i className="bi bi-inbox fs-1"></i>
                      </div>
                      <h5 className="citizen-mycomplaints-empty-title">No reports found</h5>
                      <p className="text-muted small mb-0">You haven't reported any issues yet.</p>
                    </div>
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
          <div className="modal-dialog modal-xl modal-dialog-centered">
            <div className="modal-content border-0 shadow-lg" style={{ borderRadius: '24px' }}>
              <div className="modal-header border-0 pb-0 px-4 pt-4">
                <h5 className="fw-bold text-dark">
                  <i className="bi bi-file-earmark-text-fill text-primary me-2"></i>
                  My Report {selectedReport.displayId || `#${selectedReport.id}`}
                </h5>
                <button type="button" className="btn-close" onClick={() => setSelectedReport(null)}></button>
              </div>
              <div className="modal-body px-4 pb-4">
                <div className="row mt-3 g-4">
                  
                  {/* Left Column: Details */}
                  <div className="col-md-4">
                    <div className="mb-4">
                      <label className="text-muted small fw-bold text-uppercase mb-2 d-block">Report Description</label>
                      <p className="text-dark fs-6 leading-normal" style={{ fontWeight: '500', maxHeight: '100px', overflowY: 'auto' }}>{selectedReport.description}</p>
                    </div>

                    <div className="row g-3">
                      <div className="col-6">
                        <label className="text-muted small fw-bold text-uppercase mb-1 d-block">Category</label>
                        <div className="fw-bold text-dark small">{selectedReport.category || "General"}</div>
                      </div>
                      <div className="col-6">
                        <label className="text-muted small fw-bold text-uppercase mb-1 d-block">Current Status</label>
                        <div>
                          <span className={`badge rounded-pill px-2 ${selectedReport.status === "Pending" ? "bg-warning" : "bg-info"}`}>
                            {selectedReport.status}
                          </span>
                        </div>
                      </div>
                      <div className="col-12">
                        <label className="text-muted small fw-bold text-uppercase mb-1 d-block">Location</label>
                        <div className="text-dark small"><i className="bi bi-geo-alt-fill text-danger me-2"></i>{selectedReport.location}</div>
                      </div>
                      <div className="col-12">
                        <label className="text-muted small fw-bold text-uppercase mb-1 d-block">Assigned Rep</label>
                        <div className="text-dark small">
                          {selectedReport.assignedTo ? (
                            <span className="fw-bold"><i className="bi bi-person-fill text-primary me-2"></i>{selectedReport.assignedTo}</span>
                          ) : (
                            <span className="text-muted fst-italic">Waiting for department dispatch</span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Middle Column: Attachment */}
                  <div className="col-md-4">
                    <label className="text-muted small fw-bold text-uppercase mb-2 d-block">Attachment</label>
                    {selectedReport.image ? (
                      <div className="rounded-4 overflow-hidden shadow-sm border" style={{ height: '220px' }}>
                        <img src={selectedReport.image} alt="Report Evidence" className="w-100 h-100 object-fit-cover" />
                      </div>
                    ) : (
                      <div className="bg-light rounded-4 d-flex flex-column align-items-center justify-content-center text-muted" style={{ height: '220px', border: '2px dashed #ddd' }}>
                        <i className="bi bi-image fs-1 mb-2 opacity-25"></i>
                        <span>No image attached</span>
                      </div>
                    )}
                  </div>

                  {/* Right Column: Timeline tracker */}
                  <div className="col-md-4 border-start">
                    <label className="text-muted small fw-bold text-uppercase mb-2 d-block ps-3">Progress Tracking</label>
                    {renderTimeline(selectedReport)}
                  </div>

                </div>
              </div>
              <div className="modal-footer border-0 px-4 pb-4 pt-0">
                <button 
                  type="button" 
                  className="btn btn-outline-primary fw-bold d-flex align-items-center gap-2"
                  onClick={() => downloadPDF(selectedReport)}
                >
                  <i className="bi bi-file-earmark-pdf-fill"></i> Download Receipt
                </button>
                <button type="button" className="btn btn-light fw-bold" onClick={() => setSelectedReport(null)}>Close</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Feedback Modal */}
      {showFeedbackModal && (
        <div className="modal fade show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 shadow-lg" style={{ borderRadius: '1rem' }}>
              <div className="modal-header border-0 pb-0">
                <h5 className="modal-title fw-bold">Rate Service Quality</h5>
                <button type="button" className="btn-close" onClick={() => setShowFeedbackModal(false)}></button>
              </div>
              <div className="modal-body text-center py-4">
                <div className="mb-3">
                  <p className="text-muted">How satisfied are you with the resolution?</p>
                  <div className="d-flex justify-content-center gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <i
                        key={star}
                        className={`bi bi-star-fill fs-2 cursor-pointer ${star <= rating ? 'text-warning' : 'text-muted opacity-25'}`}
                        style={{ cursor: 'pointer', transition: 'all 0.2s' }}
                        onMouseEnter={() => setRating(star)}
                        onClick={() => setRating(star)}
                      ></i>
                    ))}
                  </div>
                </div>
                <div className="mt-3">
                  <label className="form-label text-start d-block small fw-bold text-muted">ADDITIONAL COMMENTS (OPTIONAL)</label>
                  <textarea
                    className="form-control"
                    rows="3"
                    placeholder="Tell us what went well or what could be improved..."
                    value={feedbackComments}
                    onChange={(e) => setFeedbackComments(e.target.value)}
                  ></textarea>
                </div>
              </div>
              <div className="modal-footer border-0 pt-0">
                <button type="button" className="btn btn-light" onClick={() => setShowFeedbackModal(false)}>Cancel</button>
                <button type="button" className="btn btn-primary px-4 fw-bold" onClick={handleSubmitFeedback}>Submit Feedback</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyComplaints;
