import { useParams, useNavigate } from "react-router-dom";
import { useComplaints } from "../../context/ComplaintContext";
import "./CitizenDetail.css";
const CitizenDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { citizens, complaints } = useComplaints(); // Get complaints too

    const citizen = citizens.find(c => c.id.toString() === id.toString());

    if (!citizen) {
        return (
            <div className="container-fluid page-container animate-fade-in text-center mt-5">
                <i className="bi bi-person-x text-muted" style={{ fontSize: '4rem' }}></i>
                <h4 className="text-muted mt-3">Citizen Not Found</h4>
                <p className="text-muted">The citizen profile you are looking for does not exist.</p>
                <button className="btn btn-outline-primary mt-3" onClick={() => navigate(-1)}>
                    <i className="bi bi-arrow-left me-2"></i>Go Back
                </button>
            </div>
        );
    }

    // Filter complaints for this citizen
    const citizenComplaints = complaints.filter(c => c.citizenName === citizen.name || c.citizenId?.toString() === id.toString());
    const resolvedCount = citizenComplaints.filter(c => c.status === 'Resolved').length;

    // Helper map for icons
    const getCategoryIcon = (category) => {
        const cat = String(category).toLowerCase();
        if (cat.includes('water')) return 'droplet-fill';
        if (cat.includes('drainage')) return 'water';
        if (cat.includes('electric')) return 'lightning-fill';
        if (cat.includes('sanitation') || cat.includes('garbage')) return 'trash-fill';
        if (cat.includes('road')) return 'cone-striped';
        if (cat.includes('health') || cat.includes('medical')) return 'heart-pulse-fill';
        if (cat.includes('park') || cat.includes('tree')) return 'tree-fill';
        return 'bookmark-fill';
    };

    return (
        <div className="container-fluid page-container animate-fade-in citizen-detail-wrapper">
            <div className="page-header d-flex justify-content-between align-items-center mb-4">
                <div>
                    <button className="btn btn-sm btn-white mb-2 shadow-sm" onClick={() => navigate(-1)}>
                        <i className="bi bi-arrow-left me-2"></i> Back to Directory
                    </button>
                    <h3 className="page-title mb-1">Citizen Overview</h3>
                    <p className="page-subtitle mb-0">Manage citizen information and account status.</p>
                </div>
            </div>

            <div className="row g-4">
                {/* Left Side: Profile & Contact (Sticky) */}
                <div className="col-lg-4">
                    <div className="citizen-profile-glass-card position-sticky" style={{ top: '100px' }}>
                        <div className="d-flex flex-column align-items-center text-center mb-4">
                            <div className="citizen-avatar-glow">
                                {citizen.name ? citizen.name.charAt(0).toUpperCase() : '?'}
                            </div>
                            <h4 className="mb-1 text-dark fw-bolder">{citizen.name || 'Unknown Citizen'}</h4>
                            <p className="text-muted mb-3 font-monospace small">ID: #{citizen.id}</p>

                            <div className={`badge ${citizen.restricted ? 'bg-soft-danger text-danger' : 'bg-soft-success text-success'} px-4 py-2 rounded-pill shadow-sm border ${citizen.restricted ? 'border-danger-subtle' : 'border-success-subtle'}`}>
                                <i className={`bi ${citizen.restricted ? 'bi-lock-fill' : 'bi-shield-check'} me-2`}></i>
                                {citizen.restricted ? 'Account Restricted' : 'Active Account'}
                            </div>
                        </div>

                        <div className="mt-4 pt-3 border-top">
                            <ul className="citizen-info-list">
                                <li className="citizen-info-item">
                                    <span className="citizen-info-label">Email Address</span>
                                    <span className="citizen-info-value"><i className="bi bi-envelope-at-fill"></i> {citizen.email || 'Not Provided'}</span>
                                </li>
                                <li className="citizen-info-item">
                                    <span className="citizen-info-label">Phone Number</span>
                                    <span className="citizen-info-value"><i className="bi bi-telephone-fill"></i> {citizen.mobileNumber || citizen.phone || 'Not Provided'}</span>
                                </li>
                                <li className="citizen-info-item">
                                    <span className="citizen-info-label">Location / Zone</span>
                                    <span className="citizen-info-value"><i className="bi bi-geo-alt-fill"></i> {citizen.address || citizen.zone || 'Not Provided'}</span>
                                </li>
                            </ul>
                        </div>
                    </div>
                </div>

                {/* Right Side: Activity & Stats */}
                <div className="col-lg-8">
                    {/* Stats Row */}
                    <div className="row g-4 mb-4">
                        <div className="col-md-6">
                            <div className="citizen-stat-widget citizen-stat-primary">
                                <div className="citizen-stat-icon">
                                    <i className="bi bi-clipboard2-data-fill"></i>
                                </div>
                                <h4 className="citizen-stat-value">{citizenComplaints.length}</h4>
                                <small className="text-muted fw-bold text-uppercase tracking-wide">Total Reports Filed</small>
                            </div>
                        </div>
                        <div className="col-md-6">
                            <div className="citizen-stat-widget citizen-stat-success">
                                <div className="citizen-stat-icon">
                                    <i className="bi bi-shield-check"></i>
                                </div>
                                <h4 className="citizen-stat-value">{resolvedCount}</h4>
                                <small className="text-muted fw-bold text-uppercase tracking-wide">Resolved Reports</small>
                            </div>
                        </div>
                    </div>

                    {/* Recent Activity / Complaints List */}
                    <div className="citizen-content-card border-0">
                        <h5 className="citizen-section-title">
                            <i className="bi bi-activity"></i> Recent Activity
                        </h5>

                        {citizenComplaints.length > 0 ? (
                            <div className="table-responsive rounded-3 border">
                                <table className="table citizen-activity-table align-middle mb-0">
                                    <thead>
                                        <tr>
                                            <th>Ticket ID</th>
                                            <th>Category</th>
                                            <th>Date Filed</th>
                                            <th className="text-end">Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {citizenComplaints.map(c => (
                                            <tr key={c.id}>
                                                <td className="fw-bold font-monospace text-primary">{c.displayId || `#${c.id}`}</td>
                                                <td>
                                                    <div className="d-flex align-items-center gap-2">
                                                        <span className="p-2 bg-light rounded-circle text-primary" style={{ width: '35px', height: '35px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                            <i className={`bi bi-${getCategoryIcon(c.category)}`}></i>
                                                        </span>
                                                        <span className="fw-semibold">{c.category}</span>
                                                    </div>
                                                </td>
                                                <td className="text-muted small"><i className="bi bi-calendar-event me-1"></i> {c.date || 'N/A'}</td>
                                                <td className="text-end">
                                                    <span className={`badge rounded-pill px-3 py-2 border ${c.status === 'Resolved' ? 'bg-soft-success text-success border-success-subtle' : 'bg-soft-warning text-warning border-warning-subtle'}`}>
                                                        {c.status}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <div className="text-center py-5 text-muted border rounded-3 bg-light">
                                <div className="citizen-stat-icon mx-auto bg-white shadow-sm mb-3">
                                    <i className="bi bi-inbox text-muted"></i>
                                </div>
                                <span className="fw-semibold d-block fs-5">No recent activity</span>
                                <span className="small">This citizen hasn't filed any reports yet.</span>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CitizenDetail;

