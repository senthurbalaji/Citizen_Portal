import React from "react";
import { useComplaints } from "../../context/ComplaintContext";
import "./StaffUtility.css";

const StaffUtility = () => {
    const { bookings, currentUser, updateBookingStatus } = useComplaints();

    // Filter bookings assigned to current staff
    const myBookings = bookings.filter(b => {
        if (!currentUser) return false;
        // Check both name and email for assignment match
        return (b.assignedTo === currentUser.name || b.assignedTo === currentUser.email);
    });

    return (
        <div className="staff-utility-container">
            <div className="staff-utility-header">
                <div>
                    <h2 className="fw-bold text-dark">My Service Requests</h2>
                    <p className="text-muted">Manage and complete utility services assigned to you.</p>
                </div>
                <div className="stats-badge bg-white shadow-sm border p-2 px-3 rounded-pill">
                    <span className="fw-bold text-primary">{myBookings.length}</span>
                    <span className="ms-2 text-muted small">Total Tasks</span>
                </div>
            </div>

            {myBookings.length > 0 ? (
                <div className="booking-grid">
                    {myBookings.map((booking) => (
                        <div key={booking.id} className="booking-card">
                            <div className="booking-card-header">
                                <span className="service-badge">{booking.service || booking.serviceName || "General Service"}</span>
                                <span className={`status-badge ${booking.status === 'COMPLETED' ? 'status-completed' : 'status-assigned'}`}>
                                    {booking.status}
                                </span>
                            </div>

                            <div className="booking-body">
                                <div className="booking-info-item mb-2">
                                    <i className="bi bi-person-fill"></i>
                                    <div>
                                        <div className="fw-bold">{booking.citizenName || "Unknown Citizen"}</div>
                                        <div className="text-muted extra-small">{booking.citizenPhone || "No Phone Provided"}</div>
                                    </div>
                                </div>
                                <div className="booking-info-item mb-2">
                                    <i className="bi bi-calendar-event"></i>
                                    <span>
                                        {booking.date || booking.preferredDate || "Date TBD"}
                                        <span className="mx-1">at</span>
                                        {booking.time || booking.timeSlot || "Time TBD"}
                                    </span>
                                </div>
                                <div className="booking-info-item">
                                    <i className="bi bi-geo-alt-fill"></i>
                                    <span className="text-truncate">{booking.location || booking.serviceLocation || "No Location Specified"}</span>
                                </div>
                            </div>

                            {booking.status !== 'COMPLETED' && (
                                <div className="booking-card-footer">
                                    <button
                                        className="btn btn-success w-100 fw-bold ripple"
                                        onClick={() => updateBookingStatus(booking.id, 'Completed')}
                                    >
                                        <i className="bi bi-check2-circle me-2"></i> Mark as Completed
                                    </button>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            ) : (
                <div className="text-center p-5 bg-white rounded-4 border">
                    <i className="bi bi-inbox fs-1 text-muted opacity-25 d-block mb-3"></i>
                    <h5 className="text-muted">No services assigned to you yet.</h5>
                </div>
            )}
        </div>
    );
};

export default StaffUtility;
