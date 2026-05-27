import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useComplaints } from '../context/ComplaintContext';

const ProtectedRoute = ({ allowedRoles }) => {
    const { currentUser } = useComplaints();

    if (!currentUser) {
        // User not logged in, redirect to login
        return <Navigate to="/login" replace />;
    }

    if (allowedRoles && !allowedRoles.includes(currentUser.role)) {
        // User does not have permission
        // Redirect to their own dashboard based on their actual role
        if (currentUser.role === 'admin') return <Navigate to="/admin/dashboard" replace />;
        if (currentUser.role === 'staff') return <Navigate to="/staff/dashboard" replace />;
        return <Navigate to="/citizen/dashboard" replace />;
    }

    return <Outlet />;
};

export default ProtectedRoute;
