import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { UserRole, RoleSelectionData } from '../../types/user.types';
import ImageWithBasePath from '../../core/imageWithBasePath';

interface RoleSelectionProps {
  onRoleSelect: (role: UserRole) => void;
  isLoading?: boolean;
}

const RoleSelection: React.FC<RoleSelectionProps> = ({ onRoleSelect, isLoading = false }) => {
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);
  const navigate = useNavigate();

  const roleData: RoleSelectionData[] = [
    {
      role: 'admin',
      title: 'Administrator',
      description: 'Manage the entire healthcare system, users, and settings',
      icon: 'ti-settings',
      features: [
        'Full system access',
        'User management',
        'System configuration',
        'Reports and analytics',
        'Security settings'
      ],
      redirectPath: '/super-admin/super-admin-dashboard'
    },
    {
      role: 'doctor',
      title: 'Doctor',
      description: 'Provide medical consultations and manage patient care',
      icon: 'ti-stethoscope',
      features: [
        'Patient consultations',
        'Medical records access',
        'Appointment scheduling',
        'Prescription management',
        'Treatment planning'
      ],
      redirectPath: '/doctor/doctor-dashboard'
    },
    {
      role: 'patient',
      title: 'Patient',
      description: 'Access your medical records and book appointments',
      icon: 'ti-user',
      features: [
        'Book appointments',
        'View medical history',
        'Access prescriptions',
        'Health monitoring',
        'Doctor consultations'
      ],
      redirectPath: '/patient/patient-dashboard'
    }
  ];

  const handleRoleSelect = (role: UserRole) => {
    setSelectedRole(role);
  };

  const handleContinue = () => {
    if (selectedRole) {
      onRoleSelect(selectedRole);
    }
  };

  const handleBackToLogin = () => {
    navigate('/login');
  };

  return (
    <div className="container-fluid position-relative z-1">
      <div className="w-100 overflow-hidden position-relative flex-wrap d-block vh-100">
        <div className="row justify-content-center align-items-center vh-100 overflow-auto flex-wrap py-3">
          <div className="col-lg-8 mx-auto">
            <div className="d-flex justify-content-center align-items-center">
              <div className="d-flex flex-column justify-content-lg-center p-4 p-lg-0 pb-0 flex-fill">
                
                {/* Logo */}
                <div className="mx-auto mb-4 text-center">
                  <ImageWithBasePath
                    src="assets/img/logo.svg"
                    className="img-fluid"
                    alt="Logo"
                  />
                </div>

                {/* Header */}
                <div className="text-center mb-4">
                  <h4 className="mb-2 fs-24 fw-bold">Choose Your Role</h4>
                  <p className="text-muted mb-0">
                    Select your role to access the appropriate dashboard and features
                  </p>
                </div>

                {/* Role Selection Cards */}
                <div className="row g-4 mb-4">
                  {roleData.map((role) => (
                    <div key={role.role} className="col-md-4">
                      <div 
                        className={`card h-100 cursor-pointer transition-all ${
                          selectedRole === role.role 
                            ? 'border-primary shadow-lg bg-primary bg-opacity-10' 
                            : 'border-light hover-shadow'
                        }`}
                        onClick={() => handleRoleSelect(role.role)}
                        style={{ cursor: 'pointer' }}
                      >
                        <div className="card-body text-center p-4">
                          {/* Role Icon */}
                          <div className={`mb-3 ${selectedRole === role.role ? 'text-primary' : 'text-muted'}`}>
                            <i className={`${role.icon} fs-48`}></i>
                          </div>

                          {/* Role Title */}
                          <h5 className={`mb-2 fw-bold ${selectedRole === role.role ? 'text-primary' : ''}`}>
                            {role.title}
                          </h5>

                          {/* Role Description */}
                          <p className="text-muted small mb-3">
                            {role.description}
                          </p>

                          {/* Features List */}
                          <ul className="list-unstyled text-start small">
                            {role.features.slice(0, 3).map((feature, index) => (
                              <li key={index} className="mb-1">
                                <i className="ti ti-check text-success me-2"></i>
                                {feature}
                              </li>
                            ))}
                            {role.features.length > 3 && (
                              <li className="text-muted">
                                <i className="ti ti-dots me-2"></i>
                                +{role.features.length - 3} more features
                              </li>
                            )}
                          </ul>

                          {/* Selection Indicator */}
                          {selectedRole === role.role && (
                            <div className="mt-3">
                              <span className="badge bg-primary">
                                <i className="ti ti-check me-1"></i>
                                Selected
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Action Buttons */}
                <div className="d-flex gap-3 justify-content-center mb-4">
                  <button
                    type="button"
                    className="btn btn-outline-secondary px-4"
                    onClick={handleBackToLogin}
                    disabled={isLoading}
                  >
                    <i className="ti ti-arrow-left me-2"></i>
                    Back to Login
                  </button>
                  
                  <button
                    type="button"
                    className="btn btn-primary px-4"
                    onClick={handleContinue}
                    disabled={!selectedRole || isLoading}
                  >
                    {isLoading ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                        Processing...
                      </>
                    ) : (
                      <>
                        Continue
                        <i className="ti ti-arrow-right ms-2"></i>
                      </>
                    )}
                  </button>
                </div>

                {/* Help Text */}
                <div className="text-center">
                  <p className="text-muted small mb-0">
                    Need help choosing? Contact our support team for assistance.
                  </p>
                </div>

                {/* Copyright */}
                <p className="text-dark text-center mt-4">
                  Copyright © {new Date().getFullYear()} - AI-Cure
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RoleSelection;