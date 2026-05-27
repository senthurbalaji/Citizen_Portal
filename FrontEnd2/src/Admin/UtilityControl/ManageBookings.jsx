import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useComplaints } from "../../context/ComplaintContext";
import Pagination from "../../Components/Pagination";

const ManageBookings = () => {
    const { bookings } = useComplaints();
    const navigate = useNavigate();

    // Pagination State
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 8;

    // Filter State
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");
    const [serviceFilter, setServiceFilter] = useState("All");

    // Filter Logic
    const filteredBookings = bookings.filter(b => {
        const matchesSearch = (b.id || "").toString().toLowerCase().includes(searchTerm.toLowerCase()) ||
            (b.citizenName || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
            (b.location || "").toLowerCase().includes(searchTerm.toLowerCase());
        const matchesStatus = statusFilter === "All" || b.status === statusFilter;
        const matchesService = serviceFilter === "All" || b.service === serviceFilter;
        return matchesSearch && matchesStatus && matchesService;
    });

    // Pagination Logic
    const sortedBookings = [...filteredBookings].sort((a, b) => (b.id - a.id));
    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentItems = sortedBookings.slice(indexOfFirstItem, indexOfLastItem);
    const totalPages = Math.ceil(filteredBookings.length / itemsPerPage);

    const handlePageChange = (pageNumber) => {
        setCurrentPage(pageNumber);
        window.scrollTo(0, 0);
    };

    return (
        <div className="container-fluid page-container animate-fade-in">
            <div className="page-header">
                <div>
                    <h3 className="page-title">Service Bookings Management</h3>
                    <p className="page-subtitle">Oversee all utility service requests and assign them to respective staff.</p>
                </div>
            </div>

            {/* Premium Filter Bar */}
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
                                    placeholder="ID, name, location..."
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
                                <option value="Confirmed">Confirmed</option>
                                <option value="Assigned">Assigned</option>
                                <option value="Completed">Completed</option>
                            </select>
                        </div>
                    </div>

                    {/* Service Type */}
                    <div className="col-lg-3">
                        <div className="filter-section">
                            <span className="filter-label-premium">Category</span>
                            <select
                                className="form-select filter-input-premium"
                                value={serviceFilter}
                                onChange={(e) => { setServiceFilter(e.target.value); setCurrentPage(1); }}
                            >
                                <option value="All">All Services</option>
                                <option value="Water Supply">Water Supply</option>
                                <option value="Roads & Traffic">Roads & Traffic</option>
                                <option value="Waste Management">Waste Management</option>
                                <option value="Public Safety">Public Safety</option>
                                <option value="Electricity">Electricity</option>
                                <option value="Other">Other</option>
                            </select>
                        </div>
                    </div>

                    {/* Count */}
                    <div className="col-lg-2">
                        <div className="filter-count-badge">
                            <i className="bi bi-funnel-fill me-1 opacity-75"></i>
                            {filteredBookings.length} Bookings
                        </div>
                    </div>

                </div>
            </div>

            <div className="dashboard-content-card p-0 overflow-hidden">
                <div className="table-responsive">
                    <table className="table data-table align-middle mb-0" style={{ fontSize: '0.85rem' }}>
                        <thead>
                            <tr>
                                <th>Booking ID</th>
                                <th>Service Type</th>
                                <th>Requester</th>
                                <th>Schedule</th>
                                <th>Location</th>
                                <th>Assignee</th>
                                <th>Status</th>
                                <th className="text-end">Actions</th>
                            </tr>
                        </thead>

                        <tbody>
                            {currentItems.length > 0 ? currentItems.map((b) => (
                                <tr key={b.id}>
                                    <td>
                                        <div className="fw-bold text-dark" title={b.id}>
                                            {b.id?.toString().length > 10 ? `#${b.id.toString().slice(-6).toUpperCase()}` : `#${b.id}`}
                                        </div>
                                    </td>
                                    <td>
                                        <div className="d-flex align-items-center gap-2">
                                            <div className="avatar-xs bg-soft-info text-info rounded-circle d-flex align-items-center justify-content-center" style={{ width: '32px', height: '32px' }}>
                                                <i className={`bi bi-gear-fill`}></i>
                                            </div>
                                            <div className="fw-bold text-dark">{b.service}</div>
                                        </div>
                                    </td>
                                    <td>
                                        <div className="fw-bold text-main">{b.citizenName || "Anonymous"}</div>
                                        <div className="text-muted small"><i className="bi bi-telephone me-1"></i>{b.citizenPhone || "N/A"}</div>
                                    </td>
                                    <td>
                                        <div className="fw-bold text-dark small text-nowrap">{b.date}</div>
                                        <div className="text-muted extra-small text-nowrap">{b.time}</div>
                                    </td>
                                    <td>
                                        <div className="d-flex align-items-center text-muted small" style={{ maxWidth: '120px' }} title={b.location}>
                                            <i className="bi bi-geo-alt-fill text-danger me-2"></i>
                                            <span className="text-truncate">{b.location}</span>
                                        </div>
                                    </td>
                                    <td>
                                        {b.assignedTo ? (
                                            <div className="d-flex align-items-center gap-2">
                                                <div className="avatar-xs bg-soft-primary text-primary rounded-circle d-flex align-items-center justify-content-center" style={{ width: '28px', height: '28px', fontSize: '0.8rem' }}>
                                                    {b.assignedTo.charAt(0)}
                                                </div>
                                                <span className="fw-medium text-dark">{b.assignedTo}</span>
                                            </div>
                                        ) : (
                                            <span className="text-muted small fst-italic">Waiting for Assignment</span>
                                        )}
                                    </td>
                                    <td>
                                        <span className={`badge rounded-pill px-3 ${b.status === "Confirmed" ? "bg-soft-warning text-warning border-warning" :
                                            b.status === "Assigned" ? "bg-soft-primary text-primary border-primary" :
                                                b.status === "Completed" ? "bg-soft-success text-success border-success" :
                                                    "bg-soft-info text-info border-info"
                                            }`}>
                                            {b.status}
                                        </span>
                                    </td>
                                    <td className="text-end">
                                        {!b.assignedTo ? (
                                            <button
                                                className="btn btn-primary btn-sm fw-bold shadow-sm"
                                                onClick={() => navigate(`/admin/services/assign/${b.id}`)}
                                            >
                                                <i className="bi bi-person-plus-fill me-2"></i> Assign
                                            </button>
                                        ) : (
                                            <button className="btn btn-light btn-sm text-secondary border fw-medium" disabled>
                                                <i className="bi bi-check2-circle me-1"></i> In Progress
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            )) : (
                                <tr>
                                    <td colSpan="7" className="text-center py-5 text-muted">
                                        <i className="bi bi-calendar-x fs-1 d-block mb-3 opacity-25"></i>
                                        No active bookings found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={handlePageChange}
            />
        </div>
    );
};

export default ManageBookings;
