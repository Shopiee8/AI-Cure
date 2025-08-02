import React from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import RoleSelection from './RoleSelection';

export const RoleSelectionPage: React.FC = () => {
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  // If user is already logged in, redirect them to their dashboard
  React.useEffect(() => {
    if (currentUser) {
      // This will be updated to redirect to the appropriate dashboard based on user role
      navigate('/dashboard');
    }
  }, [currentUser, navigate]);

  const handleRoleSelect = (role: string) => {
    // Store the selected role in session storage to use during login/registration
    sessionStorage.setItem('selectedRole', role);
    
    // Redirect to the appropriate login page based on the selected role
    switch (role) {
      case 'admin':
        navigate('/admin-login');
        break;
      case 'doctor':
        navigate('/doctor-login');
        break;
      case 'patient':
        navigate('/patient-login');
        break;
      default:
        navigate('/login');
    }
  };

  return (
    <div className="page-wrapper">
      <RoleSelection onRoleSelect={handleRoleSelect} />
    </div>
  );
};

export default RoleSelectionPage;
