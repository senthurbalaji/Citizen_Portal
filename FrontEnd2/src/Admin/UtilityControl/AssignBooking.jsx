import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useComplaints } from "../../context/ComplaintContext";

const AssignBooking = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { bookings, staff, assignBooking } = useComplaints();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const booking = bookings.find(b => b.id?.toString() === id?.toString());

    const handleAssign = async (staffName) => {
        setLoading(true);
        setError(null);
        try {
            await assignBooking(id, staffName);
            navigate("/admin/services/bookings");
        } catch (err) {
            console.error("Assignment failed:", err);
            const msg = err?.response?.data?.message || err?.response?.data || "Failed to assign. Please try again.";
            setError(String(msg));
            setLoading(false);
        }
    };

    if (!booking) return <div className="p-5 text-center text-muted">Booking record not found</div>;

    return (
        <div className="container-fluid page-container animate-fade-in">
            <div className="page-header text-start mb-4">
                <h3 className="page-title">
                    <i className="bi bi-person-plus-fill me-2 text-primary"></i>
                    Assign Booking #{id}
                </h3>
                <p className="page-subtitle">
                    Select a staff member to handle the <strong>{booking.service}</strong> request at <strong>{booking.location}</strong>.
                </p>
            </div>

            {error && (
                <div className="alert alert-danger d-flex align-items-center mb-4" role="alert">
                    <i className="bi bi-exclamation-triangle-fill me-2"></i>
                    <div>{error}</div>
                </div>
            )}

            <div className="dashboard-content-card">
                {staff.length === 0 ? (
                    <div className="text-center py-5 text-muted">
                        <i className="bi bi-people fs-1 d-block mb-3 opacity-25"></i>
                        <p>No staff members available. Please add staff first.</p>
                    </div>
                ) : (
                    <div className="row g-3">
                        {staff.map((s) => (
                            <div key={s.id} className="col-md-6 col-lg-4">
                                <div className="p-3 border rounded-3 h-100 d-flex flex-column justify-content-between hover-shadow transition-all bg-white">
                                    <div className="d-flex align-items-center mb-3">
                                        <div className="avatar-sm bg-soft-primary text-primary rounded-circle d-flex align-items-center justify-content-center me-3" style={{ width: '40px', height: '40px', fontWeight: 'bold' }}>
                                            {s.name?.charAt(0) || '?'}
                                        </div>
                                        <div>
                                            <div className="fw-bold text-dark">{s.name}</div>
                                            <div className="text-muted small">{s.department}</div>
                                        </div>
                                    </div>
                                    <div className="mb-3">
                                        <div className="small text-muted mb-1">Current Workload:</div>
                                        <div className="progress" style={{ height: '6px' }}>
                                            <div
                                                className={`progress-bar ${s.workload > 4 ? 'bg-danger' : s.workload > 2 ? 'bg-warning' : 'bg-success'}`}
                                                style={{ width: `${Math.min((s.workload / 6) * 100, 100)}%` }}
                                            ></div>
                                        </div>
                                        <div className="mt-1 small fw-medium">{s.workload || 0} Active Tasks</div>
                                    </div>
                                    <button
                                        className="btn btn-primary w-100 fw-bold"
                                        onClick={() => handleAssign(s.name)}
                                        disabled={loading}
                                    >
                                        {loading ? (
                                            <><span className="spinner-border spinner-border-sm me-2"></span>Assigning...</>
                                        ) : (
                                            <><i className="bi bi-person-check-fill me-2"></i>Assign Service</>
                                        )}
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default AssignBooking;
