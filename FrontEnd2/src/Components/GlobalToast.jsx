import React from 'react';
import { useComplaints } from '../context/ComplaintContext';
import { CheckCircle, AlertTriangle, AlertCircle, Info } from 'lucide-react';
import './GlobalToast.css';

const GlobalToast = () => {
    const { toast } = useComplaints();

    if (!toast.show) return null;

    let bgClass = 'toast-info';
    let Icon = Info;

    switch (toast.type) {
        case 'success':
            bgClass = 'toast-success';
            Icon = CheckCircle;
            break;
        case 'danger':
        case 'error':
            bgClass = 'toast-danger';
            Icon = AlertCircle;
            break;
        case 'warning':
            bgClass = 'toast-warning';
            Icon = AlertTriangle;
            break;
        default:
            bgClass = 'toast-info';
            Icon = Info;
    }

    return (
        <div className={`global-toast-container ${bgClass}`}>
            <div className="toast-icon-wrapper">
                <Icon size={18} strokeWidth={2.5} color="currentColor" />
            </div>
            <span className="toast-message">{toast.message}</span>
        </div>
    );
};

export default GlobalToast;
