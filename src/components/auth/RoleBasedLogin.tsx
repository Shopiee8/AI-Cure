import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import type { UserRole } from '../../types/user.types';
import { useAuth } from '../../contexts/AuthContext';
import { UserService } from '../../services/firebase/userService';
import { toast } from 'react-toastify';
import ImageWithBasePath from '../../core/imageWithBasePath';

interface RoleBasedLoginProps {
  role: UserRole;
  onLogin: (email: string, password: string) => Promise<void>;
  onBackToRoleSelection?: () => void;
}

const RoleBasedLogin: React.FC<RoleBasedLoginProps> = ({ role, onBackToRoleSelection }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const { login, loginWithGoogle, loginWithFacebook } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // Role-specific configurations
  const roleConfig = {
    admin: {
      title: 'Administrator Login',
      subtitle: 'Access the admin dashboard to manage the system',
      icon: 'ti-settings',
      color: 'danger',
      redirectPath: '/super-admin/super-admin-dashboard'
    },
    doctor: {
      title: 'Doctor Login',
      subtitle: 'Access your medical practice dashboard',
      icon: 'ti-stethoscope',
      color: 'primary',
      redirectPath: '/doctor/doctor-dashboard'
    },
    patient: {
      title: 'Patient Login',
      subtitle: 'Access your health records and appointments',
      icon: 'ti-user',
      color: 'success',
      redirectPath: '/patient/patient-dashboard'
    }
  };

  const config = roleConfig[role];

  useEffect(() => {
    // Pre-fill email if provided in URL params
    const emailParam = searchParams.get('email');
    if (emailParam) {
      setEmail(emailParam);
    }
  }, [searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email || !password) {
      setError('Please fill in all fields');
      return;
    }

    try {
      setIsLoading(true);
      
      // First, authenticate with Firebase
      await login(email, password);
      
      // Then verify the user has the correct role
      const userProfile = await UserService.getUserProfile(email);
      
      if (!userProfile) {
        setError('User profile not found. Please contact support.');
        return;
      }

      if (userProfile.role !== role) {
        setError(`This login is for ${role}s only. Please use the correct login page for your role.`);
        return;
      }

      if (!userProfile.isActive) {
        setError('Your account has been deactivated. Please contact support.');
        return;
      }

      toast.success(`Welcome back, ${userProfile.displayName}!`);
      navigate(config.redirectPath);
      
    } catch (error: any) {
      setError(error.message || 'Failed to log in. Please check your credentials.');
      toast.error(error.message || 'Failed to log in');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSocialLogin = async (provider: 'google' | 'facebook') => {
    try {
      setError('');
      setIsLoading(true);

      if (provider === 'google') {
        await loginWithGoogle();
      } else {
        await loginWithFacebook();
      }

      // After social login, we need to check/create user profile
      // This would be handled in the AuthContext or a separate effect
      toast.success('Successfully logged in!');
      navigate(config.redirectPath);
      
    } catch (error: any) {
      setError(error.message || `Failed to sign in with ${provider}`);
      toast.error(error.message || `Failed to sign in with ${provider}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleBackToRoleSelection = () => {
    if (onBackToRoleSelection) {
      onBackToRoleSelection();
    } else {
      navigate('/role-selection');
    }
  };

  return (
    <div className="container-fluid position-relative z-1">
      <div className="w-100 overflow-hidden position-relative flex-wrap d-block vh-100">
        <div className="row justify-content-center align-items-center vh-100 overflow-auto flex-wrap py-3">
          <div className="col-lg-4 mx-auto">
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
                    
                    {/* Header with Role Icon */}
                    <div className="text-center mb-4">
                      <div className={`mb-3 text-${config.color}`}>
                        <i className={`${config.icon} fs-48`}></i>
                      </div>
                      <h5 className="mb-1 fs-20 fw-bold">{config.title}</h5>
                      <p className="mb-0 text-muted">
                        {config.subtitle}
                      </p>
                    </div>

                    {/* Role Indicator */}
                    <div className="text-center mb-3">
                      <span className={`badge bg-${config.color} bg-opacity-10 text-${config.color} px-3 py-2`}>
                        <i className={`${config.icon} me-2`}></i>
                        {role.charAt(0).toUpperCase() + role.slice(1)} Portal
                      </span>
                    </div>

                    {error && (
                      <div className="alert alert-danger" role="alert">
                        {error}
                      </div>
                    )}

                    {/* Email Input */}
                    <div className="mb-3">
                      <label className="form-label">Email Address</label>
                      <div className="input-group">
                        <span className="input-group-text border-end-0 bg-white">
                          <i className="ti ti-mail fs-14 text-dark" />
                        </span>
                        <input
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className="form-control border-start-0 ps-0"
                          placeholder="Enter Email Address"
                          required
                        />
                      </div>
                    </div>

                    {/* Password Input */}
                    <div className="mb-4">
                      <div className="d-flex justify-content-between align-items-center mb-2">
                        <label className="form-label mb-0">Password</label>
                        <Link
                          to="/forgot-password"
                          className="text-primary text-decoration-underline small"
                        >
                          Forgot Password?
                        </Link>
                      </div>
                      <div className="pass-group input-group position-relative border rounded">
                        <span className="input-group-text bg-transparent border-0">
                          <i className="ti ti-lock fs-14 text-dark" />
                        </span>
                        <input
                          type={showPassword ? 'text' : 'password'}
                          className="form-control border-0 ps-0"
                          placeholder="Enter Password"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          required
                        />
                        <button
                          type="button"
                          className="btn btn-link text-decoration-none text-muted"
                          onClick={() => setShowPassword(!showPassword)}
                          aria-label={showPassword ? 'Hide password' : 'Show password'}
                        >
                          <i className={`ti ${showPassword ? 'ti-eye-off' : 'ti-eye'} fs-14`} />
                        </button>
                      </div>
                    </div>

                    {/* Login Button */}
                    <div className="d-grid mb-3">
                      <button
                        type="submit"
                        className={`btn btn-${config.color} btn-block`}
                        disabled={isLoading}
                      >
                        {isLoading ? (
                          <>
                            <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                            Signing In...
                          </>
                        ) : (
                          <>
                            <i className={`${config.icon} me-2`}></i>
                            Sign In as {role.charAt(0).toUpperCase() + role.slice(1)}
                          </>
                        )}
                      </button>
                    </div>

                    {/* Social Login */}
                    <div className="login-or">
                      <span className="or-line"></span>
                      <span className="span-or">or</span>
                    </div>

                    <div className="d-grid gap-2 mb-3">
                      <button
                        type="button"
                        className="btn btn-outline-danger"
                        onClick={() => handleSocialLogin('google')}
                        disabled={isLoading}
                      >
                        <i className="fab fa-google me-2"></i> Sign in with Google
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline-primary"
                        onClick={() => handleSocialLogin('facebook')}
                        disabled={isLoading}
                      >
                        <i className="fab fa-facebook-f me-2"></i> Sign in with Facebook
                      </button>
                    </div>

                    {/* Navigation Links */}
                    <div className="text-center">
                      <p className="mb-2">
                        <button
                          type="button"
                          className="btn btn-link text-primary p-0"
                          onClick={handleBackToRoleSelection}
                        >
                          <i className="ti ti-arrow-left me-1"></i>
                          Choose Different Role
                        </button>
                      </p>
                      <p className="mb-0">
                        Don't have an account?{' '}
                        <Link to="/register" className="text-primary">
                          Sign up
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

export default RoleBasedLogin;