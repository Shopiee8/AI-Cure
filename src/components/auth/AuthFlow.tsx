import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import type { UserRole } from '../../types/user.types';
import { useEnhancedAuth } from '../../contexts/EnhancedAuthContext';
import RoleSelection from './RoleSelection';
import RoleBasedLogin from './RoleBasedLogin';

type AuthFlowStep = 'role-selection' | 'login';

const AuthFlow: React.FC = () => {
  const [currentStep, setCurrentStep] = useState<AuthFlowStep>('role-selection');
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  
  const { currentUser, userProfile } = useEnhancedAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Check if user is already authenticated and redirect accordingly
  useEffect(() => {
    if (currentUser && userProfile) {
      const roleRedirects = {
        admin: '/super-admin/super-admin-dashboard',
        doctor: '/doctor/doctor-dashboard',
        patient: '/patient/patient-dashboard'
      };
      
      const redirectPath = roleRedirects[userProfile.role];
      const from = (location.state as any)?.from?.pathname || redirectPath;
      navigate(from, { replace: true });
    }
  }, [currentUser, userProfile, navigate, location]);

  const handleRoleSelect = async (role: UserRole) => {
    setIsLoading(true);
    setSelectedRole(role);
    
    // Small delay for better UX
    setTimeout(() => {
      setCurrentStep('login');
      setIsLoading(false);
    }, 500);
  };

  const handleBackToRoleSelection = () => {
    setCurrentStep('role-selection');
    setSelectedRole(null);
  };

  // Don't render anything if user is already authenticated
  if (currentUser && userProfile) {
    return null;
  }

  return (
    <div className="auth-flow">
      {currentStep === 'role-selection' && (
        <RoleSelection 
          onRoleSelect={handleRoleSelect}
          isLoading={isLoading}
        />
      )}
      
      {currentStep === 'login' && selectedRole && (
        <RoleBasedLogin 
          role={selectedRole}
          onBackToRoleSelection={handleBackToRoleSelection}
        />
      )}
    </div>
  );
};

export default AuthFlow;