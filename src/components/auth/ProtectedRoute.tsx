import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useEnhancedAuth } from '../../contexts/EnhancedAuthContext';
import type { UserRole } from '../../types/user.types';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: UserRole[];
  requireAuth?: boolean;
  redirectTo?: string;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  allowedRoles = [],
  requireAuth = true,
  redirectTo = '/login'
}) => {
  const { currentUser, userProfile, loading } = useEnhancedAuth();
  const location = useLocation();

  // Show loading spinner while checking authentication
  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center vh-100">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  // If authentication is required but user is not logged in
  if (requireAuth && !currentUser) {
    return <Navigate to={redirectTo} state={{ from: location }} replace />;
  }

  // If user is logged in but profile is not loaded
  if (requireAuth && currentUser && !userProfile) {
    return (
      <div className="d-flex justify-content-center align-items-center vh-100">
        <div className="text-center">
          <div className="spinner-border text-primary mb-3" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p>Loading your profile...</p>
        </div>
      </div>
    );
  }

  // If user account is not active
  if (requireAuth && userProfile && !userProfile.isActive) {
    return (
      <div className="d-flex justify-content-center align-items-center vh-100">
        <div className="text-center">
          <div className="alert alert-warning">
            <h4>Account Deactivated</h4>
            <p>Your account has been deactivated. Please contact support for assistance.</p>
            <button 
              className="btn btn-primary"
              onClick={() => window.location.href = 'mailto:support@ai-cure.com'}
            >
              Contact Support
            </button>
          </div>
        </div>
      </div>
    );
  }

  // If specific roles are required, check if user has the right role
  if (allowedRoles.length > 0 && userProfile) {
    if (!allowedRoles.includes(userProfile.role)) {
      // Redirect to appropriate dashboard based on user's actual role
      const roleRedirects = {
        admin: '/super-admin/super-admin-dashboard',
        doctor: '/doctor/doctor-dashboard',
        patient: '/patient/patient-dashboard'
      };

      return <Navigate to={roleRedirects[userProfile.role]} replace />;
    }
  }

  // If all checks pass, render the protected content
  return <>{children}</>;
};

export default ProtectedRoute;

// Convenience components for specific roles
export const AdminRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <ProtectedRoute allowedRoles={['admin']}>
    {children}
  </ProtectedRoute>
);

export const DoctorRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <ProtectedRoute allowedRoles={['doctor']}>
    {children}
  </ProtectedRoute>
);

export const PatientRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <ProtectedRoute allowedRoles={['patient']}>
    {children}
  </ProtectedRoute>
);

export const AdminOrDoctorRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <ProtectedRoute allowedRoles={['admin', 'doctor']}>
    {children}
  </ProtectedRoute>
);