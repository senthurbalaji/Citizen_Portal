import React from 'react';
import { useComplaints } from '../context/ComplaintContext';
import { AlertTriangle } from 'lucide-react';
import './GlobalConfirm.css';

const GlobalConfirm = () => {
    const { confirmDialog, closeConfirm } = useComplaints();

    if (!confirmDialog.isOpen) return null;

    return (
        <div className="global-confirm-overlay" onClick={closeConfirm}>
            <div
                className="global-confirm-dialog"
                onClick={(e) => e.stopPropagation()} // Prevent clicking modal from closing it
            >
                <div className="global-confirm-header">
                    <AlertTriangle className="global-confirm-icon" size={24} />
                    <h4 className="global-confirm-title">Are you sure?</h4>
                </div>
                <div className="global-confirm-message">
                    {confirmDialog.message}
                </div>
                <div className="global-confirm-actions">
                    <button
                        className="global-confirm-btn global-confirm-btn-cancel"
                        onClick={closeConfirm}
                    >
                        Cancel
                    </button>
                    <button
                        className={`global-confirm-btn global-confirm-btn-confirm ${confirmDialog.isDanger ? 'danger' : ''}`}
                        onClick={() => {
                            closeConfirm();
                            if (confirmDialog.onConfirm) confirmDialog.onConfirm();
                        }}
                    >
                        Confirm
                    </button>
                </div>
            </div>
        </div>
    );
};

export default GlobalConfirm;
