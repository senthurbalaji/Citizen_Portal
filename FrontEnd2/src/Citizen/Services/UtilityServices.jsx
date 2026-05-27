import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useComplaints } from '../../context/ComplaintContext';
import './UtilityServices.css';

const services = [
    {
        id: 1, title: 'Water Tanker', icon: 'droplet-fill',
        desc: 'Request municipal water delivery (5000L capacity).',
        price: '₹750', color: '#3B82F6', bg: '#EFF6FF',
        tag: 'Popular',
    },
    {
        id: 2, title: 'Septic Cleaning', icon: 'trash-fill',
        desc: 'Professional septic tank pump-out service.',
        price: '₹1200', color: '#8B5CF6', bg: '#F5F3FF',
    },
    {
        id: 3, title: 'Pest Control', icon: 'bug-fill',
        desc: 'Vector control for mosquitoes and pests.',
        price: 'Free', color: '#10B981', bg: '#F0FDF4',
        tag: 'Free',
    },
    {
        id: 4, title: 'Community Hall', icon: 'house-heart-fill',
        desc: 'Book local community center for events.',
        price: '₹5000', color: '#F59E0B', bg: '#FFFBEB',
    },
    {
        id: 5, title: 'Tree Pruning', icon: 'tree-fill',
        desc: 'Pruning of overgrown street trees.',
        price: '₹300', color: '#22C55E', bg: '#F0FDF4',
    },
    {
        id: 6, title: 'Street Light Repair', icon: 'lightbulb-fill',
        desc: 'Fix broken street lights in your locality.',
        price: 'Free', color: '#EAB308', bg: '#FEFCE8',
        tag: 'Free',
    },
    {
        id: 7, title: 'Debris Clearance', icon: 'cone-striped',
        desc: 'Clear construction or heavy debris.',
        price: '₹1500', color: '#EF4444', bg: '#FEF2F2',
    },
    {
        id: 8, title: 'Ambulance Booking', icon: 'truck-front-fill',
        desc: 'Pre-book municipal ambulance service.',
        price: '₹500', color: '#EC4899', bg: '#FDF2F8',
        tag: 'Priority',
    },
];

const TIME_SLOTS = ['09:00 AM – 12:00 PM', '12:00 PM – 03:00 PM', '03:00 PM – 06:00 PM'];

const UtilityServices = () => {
    const { addBooking, showToast, currentUser, requestConfirm } = useComplaints();
    const activeCitizen = currentUser;

    const [selectedService, setSelectedService] = useState(null);
    const [bookingDate, setBookingDate] = useState('');
    const [bookingTime, setBookingTime] = useState('');
    const [location, setLocation] = useState('');
    const [isDetecting, setIsDetecting] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // ── Geo ──────────────────────────────────────────────────────────────────
    const convertCoordinatesToAddress = async (lat, lng) => {
        try {
            const res = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lng}&localityLanguage=en`);
            const data = await res.json();
            return data?.locality ? `${data.locality}, ${data.city}` : `${lat}, ${lng}`;
        } catch { return `${lat}, ${lng}`; }
    };

    const handleDetectLocation = () => {
        if (!navigator.geolocation) { showToast('Geolocation not supported.', 'error'); return; }
        setIsDetecting(true);
        navigator.geolocation.getCurrentPosition(
            async ({ coords: { latitude, longitude } }) => {
                setLocation(await convertCoordinatesToAddress(latitude, longitude));
                setIsDetecting(false);
                showToast('Location detected!', 'success');
            },
            () => { showToast('Could not detect location. Please type manually.', 'error'); setIsDetecting(false); }
        );
    };

    // ── Bill calc ─────────────────────────────────────────────────────────────
    const calcBill = (svc) => {
        if (!svc || svc.price === 'Free') return null;
        const base = parseInt(svc.price.replace(/[^0-9]/g, ''), 10);
        const platform = 25;
        const taxBase = base + platform;
        const cgst = Math.round(taxBase * 0.09);
        const sgst = Math.round(taxBase * 0.09);
        const total = taxBase + cgst + sgst;
        return { base, platform, cgst, sgst, total };
    };

    const bill = calcBill(selectedService);

    // ── Razorpay ─────────────────────────────────────────────────────────────
    const loadRazorpay = () => new Promise(resolve => {
        if (window.Razorpay) { resolve(true); return; }
        const s = document.createElement('script');
        s.src = 'https://checkout.razorpay.com/v1/checkout.js';
        s.onload = () => resolve(true);
        s.onerror = () => resolve(false);
        document.body.appendChild(s);
    });

    const handlePaymentSuccess = async (paymentId) => {
        const rawPrice = selectedService.price;
        const numericAmount = rawPrice === 'Free' ? 0 : parseInt(rawPrice.replace(/[^0-9]/g, ''), 10);
        const displayBooking = {
            service: selectedService.title,
            date: bookingDate,
            time: bookingTime,
            location,
            citizenName: activeCitizen?.name || 'Anonymous',
            citizenPhone: activeCitizen?.mobileNumber || activeCitizen?.phone || '',
            paymentId: paymentId || '',
            amount: numericAmount,
            price: rawPrice,
        };
        try {
            await addBooking(displayBooking);
            showToast(paymentId ? 'Payment Successful & Booking Confirmed!' : 'Booking created!', 'success');
        } catch { /* error handled in context */ }
        setSelectedService(null); setBookingDate(''); setBookingTime(''); setLocation('');
    };

    const handleBook = async (e) => {
        e.preventDefault();
        
        // Form Validation
        if (!selectedService) {
            showToast("Please select a service first.", "warning");
            return;
        }
        if (!bookingDate) {
            showToast("Please select a preferred date.", "warning");
            return;
        }
        if (!bookingTime) {
            showToast("Please select a time slot.", "warning");
            return;
        }
        if (!location || location.trim() === '') {
            showToast("Please provide your location.", "warning");
            return;
        }

        setIsSubmitting(true);

        if (!bill) { await handlePaymentSuccess(null); setIsSubmitting(false); return; }

        const loaded = await loadRazorpay();
        if (!loaded) {
            requestConfirm('Razorpay SDK failed. Bypass payment for testing?', () => handlePaymentSuccess('PAYMENT-BYPASSED-DEV'));
            showToast('Razorpay SDK failed to load.', 'warning');
            setIsSubmitting(false); return;
        }

        const options = {
            key: 'rzp_test_SFVKXXm1caSAVa',
            amount: bill.total * 100,
            currency: 'INR',
            name: 'CitizenConnect',
            description: `Payment for ${selectedService.title}`,
            handler: (res) => handlePaymentSuccess(res.razorpay_payment_id),
            prefill: { name: activeCitizen?.name || '', email: activeCitizen?.email || '', contact: activeCitizen?.mobileNumber || '' },
            theme: { color: '#0D47A1' },
            modal: { ondismiss: () => setIsSubmitting(false) },
        };
        new window.Razorpay(options).open();
        setIsSubmitting(false);
    };

    return (
        <div className="container-fluid page-container animate-fade-in">

            {/* ── Page Header ──────────────────────────────────────────────── */}
            <div className="us-header mb-5">
                <div>
                    <h3 className="page-title mb-1">
                        <i className="bi bi-lightning-charge-fill me-2" style={{ color: 'var(--accent)' }}></i>
                        Utility Services
                    </h3>
                    <p className="page-subtitle mb-0">Book essential municipal services directly from your dashboard.</p>
                </div>
                <Link to="/citizen/service-history" className="us-history-btn">
                    <i className="bi bi-clock-history"></i>
                    My Bookings
                </Link>
            </div>

            {/* ── Two-col layout: cards + booking panel ─────────────────── */}
            <div className={`us-layout ${selectedService ? 'us-layout--split' : ''}`}>

                {/* ── Service Cards Grid ──────────────────────────────────── */}
                <div className="us-grid">
                    {services.map((svc) => {
                        const isSelected = selectedService?.id === svc.id;
                        return (
                            <div
                                key={svc.id}
                                className={`us-card ${isSelected ? 'us-card--active' : ''}`}
                                style={{ '--svc-color': svc.color, '--svc-bg': svc.bg }}
                                onClick={() => setSelectedService(isSelected ? null : svc)}
                            >
                                {/* Tag */}
                                {svc.tag && (
                                    <span className={`us-tag us-tag--${svc.tag.toLowerCase()}`}>{svc.tag}</span>
                                )}

                                {/* Icon */}
                                <div className="us-icon-wrap">
                                    <i className={`bi bi-${svc.icon}`}></i>
                                </div>

                                {/* Info */}
                                <h6 className="us-card-title">{svc.title}</h6>
                                <p className="us-card-desc">{svc.desc}</p>

                                {/* Price */}
                                <div className="us-price-row">
                                    <span className={`us-price ${svc.price === 'Free' ? 'us-price--free' : ''}`}>
                                        {svc.price}
                                    </span>
                                    <span className={`us-select-btn ${isSelected ? 'us-select-btn--selected' : ''}`}>
                                        {isSelected
                                            ? <><i className="bi bi-check2"></i> Selected</>
                                            : 'Book'}
                                    </span>
                                </div>
                            </div>
                        );
                    })}
                </div>

                {/* ── Booking Panel ───────────────────────────────────────── */}
                {selectedService && (
                    <div className="us-panel animate-slide-up">
                        {/* Panel header */}
                        <div className="us-panel-header" style={{ '--svc-color': selectedService.color }}>
                            <div className="us-panel-icon">
                                <i className={`bi bi-${selectedService.icon}`}></i>
                            </div>
                            <div className="us-panel-title-group">
                                <div className="us-panel-title">{selectedService.title}</div>
                                <div className="us-panel-subtitle">{selectedService.desc}</div>
                            </div>
                            <button className="us-close-btn" onClick={() => setSelectedService(null)}>
                                <i className="bi bi-x-lg"></i>
                            </button>
                        </div>

                        <form onSubmit={handleBook} className="us-panel-body">

                            {/* Date */}
                            <div className="us-field">
                                <label className="us-label">
                                    <i className="bi bi-calendar3"></i> Preferred Date
                                </label>
                                <input
                                    type="date"
                                    className="us-input"
                                    value={bookingDate}
                                    onChange={e => setBookingDate(e.target.value)}
                                    min={new Date().toISOString().split('T')[0]}
                                    required
                                />
                            </div>

                            {/* Time */}
                            <div className="us-field">
                                <label className="us-label">
                                    <i className="bi bi-clock"></i> Time Slot
                                </label>
                                <select
                                    className="us-input"
                                    value={bookingTime}
                                    onChange={e => setBookingTime(e.target.value)}
                                    required
                                >
                                    <option value="">Select Time Slot</option>
                                    {TIME_SLOTS.map(t => <option key={t}>{t}</option>)}
                                </select>
                            </div>

                            {/* Location */}
                            <div className="us-field">
                                <label className="us-label">
                                    <i className="bi bi-geo-alt-fill"></i> Service Location
                                </label>
                                <div className="us-location-group">
                                    <input
                                        type="text"
                                        className="us-input"
                                        placeholder="Enter your full address"
                                        value={location}
                                        onChange={e => setLocation(e.target.value)}
                                        required
                                    />
                                    <button
                                        type="button"
                                        className="us-detect-btn"
                                        onClick={handleDetectLocation}
                                        disabled={isDetecting}
                                    >
                                        {isDetecting
                                            ? <span className="spinner-border spinner-border-sm"></span>
                                            : <i className="bi bi-crosshair2"></i>}
                                    </button>
                                </div>
                            </div>

                            {/* Bill Summary */}
                            {bill ? (
                                <div className="us-bill">
                                    <div className="us-bill-header">
                                        <i className="bi bi-receipt me-2"></i>Bill Summary
                                    </div>
                                    <div className="us-bill-body">
                                        <div className="us-bill-row">
                                            <span>Service Charge</span>
                                            <span>₹{bill.base}</span>
                                        </div>
                                        <div className="us-bill-row">
                                            <span>Platform Fee</span>
                                            <span>₹{bill.platform}</span>
                                        </div>
                                        <div className="us-bill-row us-bill-row--tax">
                                            <span>CGST (9%)</span>
                                            <span>₹{bill.cgst}</span>
                                        </div>
                                        <div className="us-bill-row us-bill-row--tax">
                                            <span>SGST (9%)</span>
                                            <span>₹{bill.sgst}</span>
                                        </div>
                                    </div>
                                    <div className="us-bill-total">
                                        <span>Total Amount</span>
                                        <span className="us-bill-total-value">₹{bill.total}</span>
                                    </div>
                                    <div className="us-razorpay-note">
                                        <i className="bi bi-shield-lock-fill me-1"></i>
                                        Secure payment via Razorpay
                                    </div>
                                </div>
                            ) : (
                                <div className="us-free-banner">
                                    <i className="bi bi-gift-fill me-2"></i>
                                    This is a <strong>FREE</strong> service — no payment required
                                </div>
                            )}

                            {/* Actions */}
                            <div className="us-actions">
                                <button
                                    type="button"
                                    className="us-cancel-btn"
                                    onClick={() => setSelectedService(null)}
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="us-submit-btn"
                                    disabled={isSubmitting}
                                >
                                    {isSubmitting
                                        ? <><span className="spinner-border spinner-border-sm me-2"></span>Processing...</>
                                        : bill
                                            ? <><i className="bi bi-credit-card me-2"></i>Pay ₹{bill.total}</>
                                            : <><i className="bi bi-check2-circle me-2"></i>Confirm Booking</>
                                    }
                                </button>
                            </div>
                        </form>
                    </div>
                )}
            </div>
        </div>
    );
};

export default UtilityServices;
