import React from 'react';
import { useComplaints } from '../../context/ComplaintContext';
import './CitizenToast.css';

const CitizenToast = () => {
    const { toast } = useComplaints();

    if (!toast.show) return null;

    const bgClass =
        toast.type === 'success' ? 'bg-success text-white' :
            toast.type === 'danger' ? 'bg-danger text-white' :
                'bg-primary text-white';

    return (
        <div className={`citizen-toast-container ${bgClass}`}>
            <i className="bi bi-info-circle-fill"></i>
            <span className="fw-bold">{toast.message}</span>
        </div>
    );
};

export default CitizenToast;
