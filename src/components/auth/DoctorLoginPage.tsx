import React from 'react';
import RoleBasedLoginPage from './RoleBasedLoginPage';
const DoctorLoginPage: React.FC = () => {
  return <RoleBasedLoginPage role="doctor" />;
};

export default DoctorLoginPage;
