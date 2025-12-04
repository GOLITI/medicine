import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import LoadingSpinner from './Common/LoadingSpinner';

const RoleGuard = ({ roles = [], children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!user) return <Navigate to="/auth" />;

  // user_type is provided by the backend (patient/doctor/admin)
  if (roles.length > 0 && !roles.includes(user.user_type)) {
    // Unauthorized for this role
    return <Navigate to="/" />;
  }

  return children;
};

export default RoleGuard;
