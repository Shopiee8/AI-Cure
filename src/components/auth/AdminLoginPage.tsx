import React from 'react';
import RoleBasedLoginPage from './RoleBasedLoginPage';

const AdminLoginPage: React.FC = () => {
  return <RoleBasedLoginPage role="admin" />;
};

export default AdminLoginPage;
