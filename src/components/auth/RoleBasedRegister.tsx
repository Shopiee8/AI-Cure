import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import type { UserRole } from '../../types/user.types';
import { useEnhancedAuth } from '../../contexts/EnhancedAuthContext';
import { toast } from 'react-toastify';
import ImageWithBasePath from '../../core/imageWithBasePath';

const RoleBasedRegister: React.FC = () => {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: '' as UserRole | '',
    agreeToTerms: false
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const { register } = useEnhancedAuth();
  const navigate = useNavigate();

  const roleOptions = [
    {
      value: 'patient' as UserRole,
      label: 'Patient',
      description: 'I want to book appointments and manage my health records',
      icon: 'ti-user'
    },
    {
      value: 'doctor' as UserRole,
      label: 'Doctor',
      description: 'I am a medical professional providing healthcare services',
      icon: 'ti-stethoscope'
    },
    {
      value: 'admin' as UserRole,
      label: 'Administrator',
      description: 'I manage the healthcare system and users',
      icon: 'ti-settings'
    }
  ];

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value
    }));
  };

  const validateForm = (): boolean => {
    if (!formData.firstName.trim()) {
      setError('First name is required');
      return false;
    }

    if (!formData.lastName.trim()) {
      setError('Last name is required');
      return false;
    }

    if (!formData.email.trim()) {
      setError('Email is required');
      return false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      setError('Please enter a valid email address');
      return false;
    }

    if (!formData.password) {
      setError('Password is required');
      return false;
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters long');
      return false;
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return false;
    }

    if (!formData.role) {
      setError('Please select your role');
      return false;
    }

    if (!formData.agreeToTerms) {
      setError('Please agree to the terms and conditions');
      return false;
    }

    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!validateForm()) {
      return;
    }

    try {
      setIsLoading(true);
      
      const displayName = `${formData.firstName} ${formData.lastName}`;
      await register(formData.email, formData.password, displayName, formData.role as UserRole);
      
      toast.success('Account created successfully! Please check your email for verification.');
      
      // Redirect based on role
      const roleRedirects = {
        admin: '/super-admin/super-admin-dashboard',
        doctor: '/doctor/doctor-dashboard',
        patient: '/patient/patient-dashboard'
      };
      
      navigate(roleRedirects[formData.role as UserRole]);
      
    } catch (error: any) {
      setError(error.message || 'Failed to create account. Please try again.');
      toast.error(error.message || 'Failed to create account');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="container-fluid position-relative z-1">
      <div className="w-100 overflow-hidden position-relative flex-wrap d-block vh-100">
        <div className="row justify-content-center align-items-center vh-100 overflow-auto flex-wrap py-3">
          <div className="col-lg-5 mx-auto">
            <form
              className="d-flex justify-content-center align-items-center"
              onSubmit={handleSubmit}
            >
              <div className="d-flex flex-column justify-content-lg-center p-4 p-lg-0 pb-0 flex-fill">
                
                {/* Logo */}
                <div className="mx-auto mb-4 text-center">
                  <ImageWithBasePath
                    src="assets/img/logo.svg"
                    className="img-fluid"
                    alt="Logo"
                  />
                </div>

                <div className="card border-1 p-lg-3 shadow-md rounded-3 mb-4">
                  <div className="card-body">
                    
                    {/* Header */}
                    <div className="text-center mb-4">
                      <h5 className="mb-1 fs-20 fw-bold">Create Account</h5>
                      <p className="mb-0 text-muted">
                        Join AI-Cure to access healthcare services
                      </p>
                    </div>

                    {error && (
                      <div className="alert alert-danger" role="alert">
                        {error}
                      </div>
                    )}

                    {/* Name Fields */}
                    <div className="row mb-3">
                      <div className="col-md-6">
                        <label className="form-label">First Name</label>
                        <input
                          type="text"
                          name="firstName"
                          value={formData.firstName}
                          onChange={handleInputChange}
                          className="form-control"
                          placeholder="Enter First Name"
                          required
                        />
                      </div>
                      <div className="col-md-6">
                        <label className="form-label">Last Name</label>
                        <input
                          type="text"
                          name="lastName"
                          value={formData.lastName}
                          onChange={handleInputChange}
                          className="form-control"
                          placeholder="Enter Last Name"
                          required
                        />
                      </div>
                    </div>

                    {/* Email */}
                    <div className="mb-3">
                      <label className="form-label">Email Address</label>
                      <div className="input-group">
                        <span className="input-group-text border-end-0 bg-white">
                          <i className="ti ti-mail fs-14 text-dark" />
                        </span>
                        <input
                          type="email"
                          name="email"
                          value={formData.email}
                          onChange={handleInputChange}
                          className="form-control border-start-0 ps-0"
                          placeholder="Enter Email Address"
                          required
                        />
                      </div>
                    </div>

                    {/* Role Selection */}
                    <div className="mb-3">
                      <label className="form-label">I am a</label>
                      <div className="row g-2">
                        {roleOptions.map((option) => (
                          <div key={option.value} className="col-12">
                            <div className="form-check">
                              <input
                                className="form-check-input"
                                type="radio"
                                name="role"
                                id={`role-${option.value}`}
                                value={option.value}
                                checked={formData.role === option.value}
                                onChange={handleInputChange}
                              />
                              <label className="form-check-label w-100" htmlFor={`role-${option.value}`}>
                                <div className="d-flex align-items-center">
                                  <i className={`${option.icon} fs-18 me-3 text-primary`}></i>
                                  <div>
                                    <div className="fw-semibold">{option.label}</div>
                                    <small className="text-muted">{option.description}</small>
                                  </div>
                                </div>
                              </label>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Password Fields */}
                    <div className="row mb-3">
                      <div className="col-md-6">
                        <label className="form-label">Password</label>
                        <div className="pass-group input-group position-relative border rounded">
                          <span className="input-group-text bg-transparent border-0">
                            <i className="ti ti-lock fs-14 text-dark" />
                          </span>
                          <input
                            type={showPassword ? 'text' : 'password'}
                            name="password"
                            className="form-control border-0 ps-0"
                            placeholder="Enter Password"
                            value={formData.password}
                            onChange={handleInputChange}
                            required
                          />
                          <button
                            type="button"
                            className="btn btn-link text-decoration-none text-muted"
                            onClick={() => setShowPassword(!showPassword)}
                          >
                            <i className={`ti ${showPassword ? 'ti-eye-off' : 'ti-eye'} fs-14`} />
                          </button>
                        </div>
                      </div>
                      <div className="col-md-6">
                        <label className="form-label">Confirm Password</label>
                        <div className="pass-group input-group position-relative border rounded">
                          <span className="input-group-text bg-transparent border-0">
                            <i className="ti ti-lock fs-14 text-dark" />
                          </span>
                          <input
                            type={showConfirmPassword ? 'text' : 'password'}
                            name="confirmPassword"
                            className="form-control border-0 ps-0"
                            placeholder="Confirm Password"
                            value={formData.confirmPassword}
                            onChange={handleInputChange}
                            required
                          />
                          <button
                            type="button"
                            className="btn btn-link text-decoration-none text-muted"
                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                          >
                            <i className={`ti ${showConfirmPassword ? 'ti-eye-off' : 'ti-eye'} fs-14`} />
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Terms and Conditions */}
                    <div className="mb-4">
                      <div className="form-check">
                        <input
                          className="form-check-input"
                          type="checkbox"
                          name="agreeToTerms"
                          id="agreeToTerms"
                          checked={formData.agreeToTerms}
                          onChange={handleInputChange}
                          required
                        />
                        <label className="form-check-label" htmlFor="agreeToTerms">
                          I agree to the{' '}
                          <Link to="/terms-condition" className="text-primary">
                            Terms and Conditions
                          </Link>{' '}
                          and{' '}
                          <Link to="/privacy-policy" className="text-primary">
                            Privacy Policy
                          </Link>
                        </label>
                      </div>
                    </div>

                    {/* Register Button */}
                    <div className="d-grid mb-3">
                      <button
                        type="submit"
                        className="btn btn-primary btn-block"
                        disabled={isLoading}
                      >
                        {isLoading ? (
                          <>
                            <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                            Creating Account...
                          </>
                        ) : (
                          'Create Account'
                        )}
                      </button>
                    </div>

                    {/* Login Link */}
                    <div className="text-center">
                      <p className="mb-0">
                        Already have an account?{' '}
                        <Link to="/login" className="text-primary">
                          Sign in
                        </Link>
                      </p>
                    </div>
                  </div>
                </div>

                <p className="text-dark text-center mt-3">
                  Copyright © {new Date().getFullYear()} - AI-Cure
                </p>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RoleBasedRegister;