import React from 'react';
import RoleBasedLoginPage from './RoleBasedLoginPage';

const PatientLoginPage: React.FC = () => {
  return <RoleBasedLoginPage role="patient" />;
};

export default PatientLoginPage;
