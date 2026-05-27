import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useComplaints } from '../../context/ComplaintContext';
import Pagination from '../../Components/Pagination';
import { generateBookingReceipt } from '../../utils/generateBookingReceipt';
import './ServiceHistory.css';

// Map service names to Bootstrap icons
const getServiceIcon = (serviceName) => {
    const icons = {
        'Water Tanker': 'droplet-fill',
        'Septic Cleaning': 'trash-fill',
        'Pest Control': 'bug-fill',
        'Community Hall': 'house-heart-fill',
        'Tree Pruning': 'tree-fill',
        'Street Light Repair': 'lightbulb-fill',
        'Debris Clearance': 'cone-striped',
        'Ambulance Booking': 'truck-front-fill',
    };
    return icons[serviceName] || 'lightning-charge-fill';
};

const getStatusConfig = (status) => {
    const s = (status || '').toLowerCase();
    if (s === 'completed') return { label: 'Completed', color: 'success', icon: 'check-circle-fill', bg: 'var(--sh-success-bg)', text: 'var(--sh-success-text)', border: 'var(--sh-success-border)' };
    if (s === 'assigned') return { label: 'Assigned', color: 'info', icon: 'person-check-fill', bg: 'var(--sh-info-bg)', text: 'var(--sh-info-text)', border: 'var(--sh-info-border)' };
    if (s === 'paid') return { label: 'Confirmed', color: 'primary', icon: 'shield-check-fill', bg: 'var(--sh-primary-bg)', text: 'var(--sh-primary-text)', border: 'var(--sh-primary-border)' };
    return { label: status || 'Pending', color: 'warning', icon: 'clock-fill', bg: 'var(--sh-warning-bg)', text: 'var(--sh-warning-text)', border: 'var(--sh-warning-border)' };
};

const STATUS_FILTERS = ['All', 'PAID', 'ASSIGNED', 'COMPLETED', 'PENDING'];
const STATUS_LABELS = { All: 'All', PAID: 'Confirmed', ASSIGNED: 'Assigned', COMPLETED: 'Completed', PENDING: 'Pending' };

const ServiceHistory = () => {
    const { bookings, currentUser } = useComplaints();

    const myBookings = bookings.filter(b =>
        b.citizenName === currentUser?.name ||
        b.citizenPhone === currentUser?.mobileNumber ||
        b.citizenEmail === currentUser?.email
    );

    const [currentPage, setCurrentPage] = useState(1);
    const [statusFilter, setStatusFilter] = useState('All');
    const [serviceFilter, setServiceFilter] = useState('All');
    const [downloadingId, setDownloadingId] = useState(null);
    const itemsPerPage = 5;

    const handleDownload = async (booking) => {
        setDownloadingId(booking.id);
        try {
            // Enrich with currentUser data as fallback — backend may return null for phone/name
            const enrichedBooking = {
                ...booking,
                citizenName: booking.citizenName || currentUser?.name || 'N/A',
                citizenPhone: booking.citizenPhone || currentUser?.mobileNumber || currentUser?.phone || 'N/A',
            };
            await generateBookingReceipt(enrichedBooking);
        } catch (err) {
            console.error('Receipt generation failed:', err);
        } finally {
            setDownloadingId(null);
        }
    };

    const filteredBookings = myBookings.filter(b => {
        const matchesStatus = statusFilter === 'All' || (b.status || '').toUpperCase() === statusFilter;
        const matchesService = serviceFilter === 'All' || b.service === serviceFilter || b.serviceName === serviceFilter;
        return matchesStatus && matchesService;
    });

    const sortedBookings = [...filteredBookings].sort((a, b) => (b.id > a.id ? 1 : -1));
    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentItems = sortedBookings.slice(indexOfFirstItem, indexOfLastItem);
    const totalPages = Math.ceil(filteredBookings.length / itemsPerPage);

    const handlePageChange = (page) => { setCurrentPage(page); window.scrollTo(0, 0); };

    // KPI counts
    const totalCount = myBookings.length;
    const completedCount = myBookings.filter(b => (b.status || '').toUpperCase() === 'COMPLETED').length;
    const activeCount = myBookings.filter(b => ['PAID', 'ASSIGNED'].includes((b.status || '').toUpperCase())).length;
    const pendingCount = myBookings.filter(b => (b.status || '').toUpperCase() === 'PENDING').length;

    return (
        <div className="container-fluid page-container animate-fade-in">

            {/* ── Header ─────────────────────────────────── */}
            <div className="sh-page-header mb-4 d-flex justify-content-between align-items-center flex-wrap gap-3">
                <div>
                    <h3 className="page-title mb-1">
                        <i className="bi bi-clock-history me-2 text-primary"></i>Service History
                    </h3>
                    <p className="page-subtitle mb-0">Track your utility booking requests and status.</p>
                </div>
                <Link to="/citizen/services" className="sh-back-btn">
                    <i className="bi bi-lightning-charge-fill"></i> Book a Service
                </Link>
            </div>

            {/* ── KPI Strip ──────────────────────────────── */}
            <div className="row g-3 mb-4">
                {[
                    { label: 'Total Bookings', value: totalCount, icon: 'calendar2-check-fill', color: 'primary' },
                    { label: 'Completed', value: completedCount, icon: 'check-circle-fill', color: 'success' },
                    { label: 'Active', value: activeCount, icon: 'lightning-charge-fill', color: 'info' },
                    { label: 'Pending', value: pendingCount, icon: 'clock-fill', color: 'warning' },
                ].map(kpi => (
                    <div key={kpi.label} className="col-6 col-lg-3">
                        <div className={`sh-kpi-card sh-kpi-${kpi.color}`}>
                            <div className="sh-kpi-icon">
                                <i className={`bi bi-${kpi.icon}`}></i>
                            </div>
                            <div>
                                <div className="sh-kpi-value">{kpi.value}</div>
                                <div className="sh-kpi-label">{kpi.label}</div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* ── Filter Bar ─────────────────────────────── */}
            <div className="sh-filter-bar mb-4">
                <div className="d-flex align-items-center gap-3 flex-wrap">
                    <div className="sh-filter-group">
                        <span className="sh-filter-label">Status</span>
                        <div className="d-flex gap-2 flex-wrap">
                            {STATUS_FILTERS.map(s => (
                                <button
                                    key={s}
                                    className={`sh-chip ${statusFilter === s ? 'sh-chip-active' : ''}`}
                                    onClick={() => { setStatusFilter(s); setCurrentPage(1); }}
                                >
                                    {STATUS_LABELS[s]}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="sh-filter-divider d-none d-lg-block"></div>

                    <div className="sh-filter-group">
                        <span className="sh-filter-label">Service</span>
                        <select
                            className="sh-select"
                            value={serviceFilter}
                            onChange={e => { setServiceFilter(e.target.value); setCurrentPage(1); }}
                        >
                            <option value="All">All Services</option>
                            {['Water Tanker', 'Septic Cleaning', 'Pest Control', 'Community Hall', 'Tree Pruning', 'Street Light Repair', 'Debris Clearance', 'Ambulance Booking'].map(svc => (
                                <option key={svc} value={svc}>{svc}</option>
                            ))}
                        </select>
                    </div>

                    <div className="ms-auto">
                        <span className="sh-count-badge">
                            <i className="bi bi-funnel-fill me-1"></i>
                            {filteredBookings.length} result{filteredBookings.length !== 1 ? 's' : ''}
                        </span>
                    </div>
                </div>
            </div>

            {/* ── Booking List ───────────────────────────── */}
            <div className="row">
                <div className="col-12">
                    {filteredBookings.length === 0 ? (
                        <div className="sh-empty-state">
                            <div className="sh-empty-icon">
                                <i className="bi bi-calendar-x"></i>
                            </div>
                            <h5 className="mt-3 mb-1">No bookings found</h5>
                            <p className="text-muted small mb-4">Try changing your filters or book a new service.</p>
                            <Link to="/citizen/services" className="btn btn-primary rounded-pill px-4">
                                <i className="bi bi-plus-circle me-2"></i>Book a Service
                            </Link>
                        </div>
                    ) : (
                        <div className="sh-booking-list">
                            {currentItems.map((booking, idx) => {
                                const stConf = getStatusConfig(booking.status);
                                const icon = getServiceIcon(booking.service || booking.serviceName);
                                const isPaid = booking.paymentId && booking.paymentId !== '';
                                return (
                                    <div
                                        key={booking.id || idx}
                                        className="sh-booking-card animate-fade-in"
                                        style={{ animationDelay: `${idx * 60}ms` }}
                                    >
                                        {/* Left accent bar */}
                                        <div className="sh-accent-bar" style={{ background: `var(--sh-${stConf.color}-text)` }}></div>

                                        <div className="sh-card-body">
                                            {/* Service Icon + Name */}
                                            <div className="sh-service-section">
                                                <div className={`sh-service-icon sh-icon-${stConf.color}`}>
                                                    <i className={`bi bi-${icon}`}></i>
                                                </div>
                                                <div>
                                                    <h6 className="sh-service-name">{booking.service || booking.serviceName || 'Service'}</h6>
                                                    <div className="sh-booking-id">
                                                        <i className="bi bi-hash"></i>
                                                        <span>{(booking.id || '').toString().slice(-8).toUpperCase() || 'N/A'}</span>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Meta info */}
                                            <div className="sh-meta-section">
                                                <div className="sh-meta-item">
                                                    <i className="bi bi-calendar3 sh-meta-icon"></i>
                                                    <span>{booking.date || booking.preferredDate || '—'}</span>
                                                </div>
                                                <div className="sh-meta-item">
                                                    <i className="bi bi-clock sh-meta-icon"></i>
                                                    <span>{booking.time || booking.timeSlot || '—'}</span>
                                                </div>
                                                <div className="sh-meta-item sh-location">
                                                    <i className="bi bi-geo-alt-fill sh-meta-icon"></i>
                                                    <span className="sh-location-text">{booking.location || booking.serviceLocation || 'Not specified'}</span>
                                                </div>
                                            </div>

                                            {/* Right section: price + status */}
                                            <div className="sh-right-section">
                                                <div className="sh-payment-info">
                                                    {booking.amount > 0 ? (
                                                        <>
                                                            <div className="sh-amount">₹{booking.amount}</div>
                                                            <div className="sh-payment-tag">
                                                                {isPaid
                                                                    ? <><i className="bi bi-shield-check me-1"></i>Paid</>
                                                                    : <><i className="bi bi-credit-card me-1"></i>Unpaid</>
                                                                }
                                                            </div>
                                                        </>
                                                    ) : (
                                                        <div className="sh-free-tag">
                                                            <i className="bi bi-gift me-1"></i>Free
                                                        </div>
                                                    )}
                                                </div>

                                                <div
                                                    className="sh-status-badge"
                                                    style={{
                                                        background: stConf.bg,
                                                        color: stConf.text,
                                                        borderColor: stConf.border,
                                                    }}
                                                >
                                                    <i className={`bi bi-${stConf.icon} me-1`}></i>
                                                    {stConf.label}
                                                </div>

                                                {booking.assignedTo && (
                                                    <div className="sh-assigned-tag">
                                                        <i className="bi bi-person-check me-1"></i>
                                                        {booking.assignedTo}
                                                    </div>
                                                )}

                                                <button
                                                    className="sh-download-btn"
                                                    onClick={() => handleDownload(booking)}
                                                    disabled={downloadingId === booking.id}
                                                    title="Download Receipt"
                                                >
                                                    {downloadingId === booking.id ? (
                                                        <><span className="spinner-border spinner-border-sm me-1" style={{ width: '12px', height: '12px', borderWidth: '1.5px' }}></span>Generating...</>
                                                    ) : (
                                                        <><i className="bi bi-download me-1"></i>Receipt</>
                                                    )}
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                    <Pagination
                        currentPage={currentPage}
                        totalPages={totalPages}
                        onPageChange={handlePageChange}
                    />
                </div>
            </div>
        </div>
    );
};

export default ServiceHistory;
