import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import RoleBasedLogin from './RoleBasedLogin';
import type { UserRole } from '../../types/user.types';

interface RoleBasedLoginPageProps {
  role: UserRole;
}

const RoleBasedLoginPage: React.FC<RoleBasedLoginPageProps> = ({ role }) => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || `/${role}/dashboard`;

  const handleLogin = async (email: string, password: string) => {
    try {
      await login(email, password);
      // On successful login, redirect to the intended destination or role-specific dashboard
      navigate(from, { replace: true });
    } catch (error) {
      console.error('Login error:', error);
      throw error; // Re-throw to be handled by the RoleBasedLogin component
    }
  };

  const handleBackToRoleSelection = () => {
    navigate('/role-selection');
  };

  return (
    <RoleBasedLogin 
      role={role}
      onLogin={handleLogin}
      onBackToRoleSelection={handleBackToRoleSelection}
    />
  );
};

export default RoleBasedLoginPage;
