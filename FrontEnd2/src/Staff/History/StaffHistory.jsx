import React, { useMemo, useState } from "react";
import { useComplaints } from "../../context/ComplaintContext";
import Pagination from "../../Components/Pagination";
const StaffHistory = () => {
    const { complaints, currentUser } = useComplaints();
    const [selectedImage, setSelectedImage] = useState(null);

    // Filter for resolved tasks assigned to the current staff
    const historyItems = useMemo(() => {
        if (!currentUser) return [];
        const lowerName = currentUser.name ? currentUser.name.toLowerCase() : '';
        const lowerEmail = currentUser.email ? currentUser.email.toLowerCase() : '';
        const userId = currentUser.id ? String(currentUser.id) : '';

        return complaints.filter(c => {
            const assignedTo = c.assignedTo ? String(c.assignedTo).toLowerCase() : '';
            const assignedId = c.assignedStaffId ? String(c.assignedStaffId) : '';

            const isMine = (assignedTo && (assignedTo === lowerName || assignedTo === lowerEmail || assignedTo === userId)) ||
                (assignedId && (assignedId === userId || assignedId.toLowerCase() === lowerName));

            return isMine && c.status === 'Resolved';
        });
    }, [complaints, currentUser]);

    // Pagination State
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 8;

    // Filter State
    const [searchTerm, setSearchTerm] = useState("");
    const [categoryFilter, setCategoryFilter] = useState("All");

    // Filter Logic
    const filteredHistory = historyItems.filter(h => {
        const matchesSearch = (h.id || "").toString().toLowerCase().includes(searchTerm.toLowerCase()) ||
            (h.location || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
            (h.category || "").toLowerCase().includes(searchTerm.toLowerCase());
        const matchesCategory = categoryFilter === "All" || h.category === categoryFilter;
        return matchesSearch && matchesCategory;
    });

    // Pagination Logic
    const sortedHistory = [...filteredHistory].sort((a, b) => (b.id - a.id));
    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentItems = sortedHistory.slice(indexOfFirstItem, indexOfLastItem);
    const totalPages = Math.ceil(filteredHistory.length / itemsPerPage);

    const handlePageChange = (pageNumber) => {
        setCurrentPage(pageNumber);
        window.scrollTo(0, 0);
    };

    return (
        <div className="container-fluid page-container animate-fade-in">
            <div className="page-header">
                <div>
                    <h3 className="page-title">Task History</h3>
                    <p className="page-subtitle">View your past resolved complaints and actions.</p>
                </div>
                <div className="staff-history-stat">
                    <span className="display-6 fw-bold text-success">{historyItems.length}</span>
                    <span className="text-muted small ms-2 d-block text-end">TOTAL COMPLETED</span>
                </div>
            </div>

            {/* Premium Filter Bar */}
            <div className="filter-bar-premium animate-fade-in">
                <div className="row g-3 align-items-end">

                    {/* Search */}
                    <div className="col-lg-4">
                        <div className="filter-section">
                            <span className="filter-label-premium">Search History</span>
                            <div className="filter-search-premium">
                                <i className="bi bi-search"></i>
                                <input
                                    type="text"
                                    placeholder="ID, location, category..."
                                    value={searchTerm}
                                    onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                                />
                            </div>
                        </div>
                    </div>

                    {/* Category Dropdown */}
                    <div className="col-lg-6">
                        <div className="filter-section">
                            <span className="filter-label-premium">Category</span>
                            <select
                                className="form-select filter-input-premium"
                                value={categoryFilter}
                                onChange={(e) => { setCategoryFilter(e.target.value); setCurrentPage(1); }}
                            >
                                <option value="All">All Categories</option>
                                <option value="WaterSupply">Water Supply</option>
                                <option value="Electricity">Electricity</option>
                                <option value="Sanitation">Sanitation</option>
                                <option value="Roads">Roads</option>
                                <option value="Drainage">Drainage</option>
                                <option value="Parks">Parks</option>
                                <option value="Health">Health</option>
                            </select>
                        </div>
                    </div>

                    {/* Count */}
                    <div className="col-lg-2">
                        <div className="filter-count-badge">
                            <i className="bi bi-check-circle me-1 text-primary opacity-75"></i>
                            {filteredHistory.length} Resolved
                        </div>
                    </div>

                </div>
            </div>

            <div className="dashboard-content-card p-0 overflow-hidden">
                <div className="table-responsive">
                    <table className="table data-table align-middle mb-0">
                        <thead>
                            <tr>
                                <th>Task ID</th>
                                <th>Issue</th>
                                <th>Location</th>
                                <th>Date Resolved</th>
                                <th className="text-center">Status</th>
                                <th className="text-end">Proof</th>
                            </tr>
                        </thead>
                        <tbody>
                            {currentItems.length > 0 ? (
                                currentItems.map((item) => (
                                    <tr key={item.id}>
                                        <td className="fw-bold text-primary">#{item.id}</td>
                                        <td className="fw-semibold">{item.category}</td>
                                        <td>
                                            <div className="d-flex align-items-center text-muted small">
                                                <i className="bi bi-geo-alt me-1"></i> {item.location}
                                            </div>
                                        </td>
                                        <td>{item.date}</td>
                                        <td className="text-center">
                                            <span className="badge bg-soft-success text-success rounded-pill px-3">
                                                Resolved
                                            </span>
                                        </td>
                                        <td className="text-end">
                                            {item.completionImage ? (
                                                <button
                                                    className="btn btn-sm btn-outline-primary"
                                                    title="View Proof"
                                                    onClick={() => setSelectedImage(item.completionImage)}
                                                >
                                                    <i className="bi bi-image"></i> View
                                                </button>
                                            ) : (
                                                <span className="text-muted small italic">No Image</span>
                                            )}
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="6" className="text-center py-5 text-muted">
                                        <i className="bi bi-inbox fs-1 d-block mb-3 opacity-25"></i>
                                        No history found. Complete some tasks to populate this list.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Application Modal for viewing the proof image */}
            {selectedImage && (
                <div
                    className="modal show d-block"
                    tabIndex="-1"
                    style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1050 }}
                    onClick={() => setSelectedImage(null)}
                >
                    <div className="modal-dialog modal-dialog-centered modal-lg" onClick={e => e.stopPropagation()}>
                        <div className="modal-content border-0 shadow-lg">
                            <div className="modal-header border-0 bg-light">
                                <h5 className="modal-title fw-bold text-dark">
                                    <i className="bi bi-image me-2 text-primary"></i> Proof of Completion
                                </h5>
                                <button type="button" className="btn-close" onClick={() => setSelectedImage(null)}></button>
                            </div>
                            <div className="modal-body text-center p-4">
                                <img
                                    src={selectedImage}
                                    alt="Completion Proof"
                                    className="img-fluid rounded"
                                    style={{ maxHeight: '70vh', objectFit: 'contain' }}
                                    onError={(e) => {
                                        e.target.onerror = null;
                                        e.target.src = "https://via.placeholder.com/800x600?text=Image+Not+Found";
                                    }}
                                />
                            </div>
                            <div className="modal-footer border-0 bg-light">
                                <button type="button" className="btn btn-secondary px-4 fw-bold" onClick={() => setSelectedImage(null)}>
                                    Close
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={handlePageChange}
            />
        </div>
    );
};

export default StaffHistory;
