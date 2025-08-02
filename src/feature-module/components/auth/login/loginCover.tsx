import { Link, useNavigate } from "react-router";
import { all_routes } from "../../../routes/all_routes";
import ImageWithBasePath from "../../../../core/imageWithBasePath";
import { useState } from "react";
import { useAuth } from "../../../../contexts/AuthContext";
import { toast } from "react-toastify";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faEye, faEyeSlash } from "@fortawesome/free-solid-svg-icons";

interface FormData {
  email: string;
  password: string;
  rememberMe: boolean;
}

interface FormErrors {
  email?: string;
  password?: string;
  general?: string;
}

const LoginCover = () => {
  // Form state
  const [formData, setFormData] = useState<FormData>({
    email: "",
    password: "",
    rememberMe: false
  });
  
  const [isLoading, setIsLoading] = useState(false);
  const [formErrors, setFormErrors] = useState<FormErrors>({});
  const [showPassword, setShowPassword] = useState(false);

  const { login, loginWithGoogle, loginWithFacebook } = useAuth();
  const navigate = useNavigate();
  const routes = all_routes;

  // Toggle password visibility
  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  // Handle input changes
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    
    // Clear error for the field being edited
    if (formErrors[name as keyof FormErrors]) {
      setFormErrors(prev => ({
        ...prev,
        [name]: undefined
      }));
    }
  };

  // Validate form fields
  const validateForm = (): boolean => {
    const errors: FormErrors = {};
    let isValid = true;

    // Email validation
    if (!formData.email.trim()) {
      errors.email = 'Email is required';
      isValid = false;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errors.email = 'Please enter a valid email address';
      isValid = false;
    }

    // Password validation
    if (!formData.password) {
      errors.password = 'Password is required';
      isValid = false;
    } else if (formData.password.length < 6) {
      errors.password = 'Password must be at least 6 characters';
      isValid = false;
    }

    setFormErrors(errors);
    return isValid;
  };

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsLoading(true);
    setFormErrors({});

    try {
      await login(formData.email, formData.password);
      toast.success('Successfully logged in!');
      navigate(routes.dashboard);
    } catch (error: any) {
      let errorMessage = 'Failed to log in. Please try again.';
      
      // Handle Firebase auth errors
      switch (error.code) {
        case 'auth/user-not-found':
        case 'auth/wrong-password':
        case 'auth/invalid-credential':
          errorMessage = 'Invalid email or password';
          break;
        case 'auth/too-many-requests':
          errorMessage = 'Too many failed attempts. Please try again later.';
          break;
        case 'auth/user-disabled':
          errorMessage = 'This account has been disabled. Please contact support.';
          break;
        case 'auth/network-request-failed':
          errorMessage = 'Network error. Please check your connection.';
          break;
        default:
          errorMessage = error.message || errorMessage;
      }
      
      setFormErrors({ general: errorMessage });
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  // Handle social login
  const handleSocialLogin = async (provider: 'google' | 'facebook') => {
    try {
      setIsLoading(true);
      setFormErrors({});
      
      if (provider === 'google') {
        await loginWithGoogle();
      } else {
        await loginWithFacebook();
      }
      
      toast.success('Successfully logged in!');
      navigate(routes.dashboard);
    } catch (error: any) {
      const errorMessage = error.message || `Failed to sign in with ${provider}`;
      setFormErrors({ general: errorMessage });
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-cover">
      <div className="container-fluid position-relative h-100">
        <div className="row h-100 g-0">
          {/* Left Side - Background Section */}
          <div className="col-lg-6 d-none d-lg-block">
            <div className="position-relative h-100 overflow-hidden">
              {/* Background Gradient Overlay */}
              <div className="position-absolute top-0 start-0 w-100 h-100 bg-gradient-primary opacity-90" style={{
                background: 'linear-gradient(135deg, rgba(13, 110, 253, 0.8) 0%, rgba(25, 135, 84, 0.6) 100%)'
              }}></div>
              
              {/* Background Decoration Image - Bottom Layer */}
              <div className="position-absolute bottom-0 end-0" style={{ zIndex: 1 }}>
                <div 
                  className="decoration-image" 
                  style={{
                    maxHeight: '200px',
                    opacity: 0.3,
                    transform: 'translateX(20px)'
                  }}
                >
                  <ImageWithBasePath
                    src="assets/img/auth/cover-imgs-2.png"
                    alt="Healthcare Background Decoration"
                    className="img-fluid"
                  />
                </div>
              </div>
              
              {/* Main Content Container */}
              <div className="position-relative h-100 d-flex flex-column justify-content-center align-items-center p-5" style={{ zIndex: 2 }}>
                {/* Text Content */}
                <div className="text-center text-white mb-5">
                  <h1 className="display-5 fw-bold mb-4 lh-sm">
                    Seamless healthcare access <br />
                    <span className="text-warning">with smart, modern clinic</span>
                  </h1>
                  <p className="lead mb-0 opacity-90">
                    Experience efficient, secure, and user-friendly
                    healthcare management designed for modern clinics and
                    growing practices.
                  </p>
                </div>
                
                {/* Main Illustration */}
                <div className="text-center">
                  <div className="bg-white bg-opacity-10 rounded-4 p-4 backdrop-blur">
                    <div style={{ height: '300px' }}>
                      <ImageWithBasePath
                        src="assets/img/auth/healthcare-illustration.svg"
                        alt="Healthcare Access"
                        className="img-fluid h-100"
                      />
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Decorative Elements */}
              <div className="position-absolute top-0 start-0 w-100 h-100" style={{ zIndex: 0 }}>
                {/* Floating circles for decoration */}
                <div className="position-absolute" style={{
                  top: '10%',
                  left: '10%',
                  width: '100px',
                  height: '100px',
                  background: 'rgba(255,255,255,0.1)',
                  borderRadius: '50%',
                  animation: 'float 6s ease-in-out infinite'
                }}></div>
                <div className="position-absolute" style={{
                  top: '60%',
                  right: '15%',
                  width: '60px',
                  height: '60px',
                  background: 'rgba(255,193,7,0.2)',
                  borderRadius: '50%',
                  animation: 'float 4s ease-in-out infinite reverse'
                }}></div>
              </div>
            </div>
          </div>
          
          {/* Right Side - Login Form */}
          <div className="col-lg-6 d-flex align-items-center justify-content-center p-4 bg-light">
            <div className="w-100" style={{ maxWidth: '420px' }}>
              {/* Logo and Header */}
              <div className="text-center mb-5">
                <div className="mb-4">
                  <div 
                    className="logo-container" 
                    style={{
                      maxHeight: '40px',
                      filter: 'brightness(0) invert(1)'
                    }}
                  >
                    <ImageWithBasePath
                      src="assets/img/logo.svg"
                      alt="Logo"
                      className="img-fluid"
                    />
                  </div>
                </div>
                <h2 className="h3 fw-bold text-dark mb-2">Welcome Back</h2>
                <p className="text-muted mb-0">Sign in to continue to your dashboard</p>
              </div>

              {/* Login Form Card */}
              <div className="card border-0 shadow-lg">
                <div className="card-body p-4">
                  <form onSubmit={handleSubmit}>
                    {/* General Error Display */}
                    {formErrors.general && (
                      <div className="alert alert-danger mb-4" role="alert">
                        <i className="fas fa-exclamation-triangle me-2"></i>
                        {formErrors.general}
                      </div>
                    )}

                    {/* Email Field */}
                    <div className="mb-3">
                      <label htmlFor="email" className="form-label fw-medium">
                        Email Address <span className="text-danger">*</span>
                      </label>
                      <div className="input-group">
                        <span className="input-group-text bg-light border-end-0">
                          <i className="fas fa-envelope text-muted"></i>
                        </span>
                        <input
                          type="email"
                          id="email"
                          name="email"
                          className={`form-control border-start-0 ${formErrors.email ? 'is-invalid' : ''}`}
                          placeholder="Enter your email address"
                          value={formData.email}
                          onChange={handleChange}
                          disabled={isLoading}
                          autoComplete="email"
                        />
                      </div>
                      {formErrors.email && (
                        <div className="invalid-feedback d-block">
                          {formErrors.email}
                        </div>
                      )}
                    </div>

                    {/* Password Field */}
                    <div className="mb-3">
                      <div className="d-flex justify-content-between align-items-center mb-2">
                        <label htmlFor="password" className="form-label fw-medium mb-0">
                          Password <span className="text-danger">*</span>
                        </label>
                        <Link 
                          to={routes.forgotpasswordcover} 
                          className="text-primary text-decoration-none small"
                        >
                          Forgot Password?
                        </Link>
                      </div>
                      <div className="input-group">
                        <span className="input-group-text bg-light border-end-0">
                          <i className="fas fa-lock text-muted"></i>
                        </span>
                        <input
                          type={showPassword ? 'text' : 'password'}
                          id="password"
                          name="password"
                          className={`form-control border-start-0 border-end-0 ${formErrors.password ? 'is-invalid' : ''}`}
                          placeholder="Enter your password"
                          value={formData.password}
                          onChange={handleChange}
                          disabled={isLoading}
                          autoComplete="current-password"
                        />
                        <button
                          type="button"
                          className="btn btn-outline-secondary border-start-0"
                          onClick={togglePasswordVisibility}
                          disabled={isLoading}
                          aria-label={showPassword ? 'Hide password' : 'Show password'}
                        >
                          <FontAwesomeIcon icon={showPassword ? faEyeSlash : faEye} />
                        </button>
                      </div>
                      {formErrors.password && (
                        <div className="invalid-feedback d-block">
                          {formErrors.password}
                        </div>
                      )}
                    </div>

                    {/* Remember Me */}
                    <div className="mb-4">
                      <div className="form-check">
                        <input
                          type="checkbox"
                          id="rememberMe"
                          name="rememberMe"
                          className="form-check-input"
                          checked={formData.rememberMe}
                          onChange={handleChange}
                          disabled={isLoading}
                        />
                        <label className="form-check-label text-muted" htmlFor="rememberMe">
                          Keep me signed in
                        </label>
                      </div>
                    </div>

                    {/* Submit Button */}
                    <button
                      type="submit"
                      className="btn btn-primary w-100 py-3 mb-4 fw-medium"
                      disabled={isLoading}
                    >
                      {isLoading ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                          Signing in...
                        </>
                      ) : (
                        <>
                          <i className="fas fa-sign-in-alt me-2"></i>
                          Sign In
                        </>
                      )}
                    </button>

                    {/* Divider */}
                    <div className="position-relative text-center my-4">
                      <hr className="text-muted" />
                      <span className="position-absolute top-50 start-50 translate-middle bg-white px-3 text-muted small">
                        Or continue with
                      </span>
                    </div>

                    {/* Social Login Buttons */}
                    <div className="row g-3">
                      <div className="col-6">
                        <button
                          type="button"
                          className="btn btn-outline-danger w-100 py-2"
                          onClick={() => handleSocialLogin('google')}
                          disabled={isLoading}
                        >
                          <i className="fab fa-google me-2"></i>
                          <span className="d-none d-sm-inline">Google</span>
                        </button>
                      </div>
                      <div className="col-6">
                        <button
                          type="button"
                          className="btn btn-outline-primary w-100 py-2"
                          onClick={() => handleSocialLogin('facebook')}
                          disabled={isLoading}
                        >
                          <i className="fab fa-facebook-f me-2"></i>
                          <span className="d-none d-sm-inline">Facebook</span>
                        </button>
                      </div>
                    </div>
                  </form>
                </div>
              </div>

              {/* Sign Up Link */}
              <div className="text-center mt-4">
                <p className="text-muted mb-0">
                  Don't have an account?{' '}
                  <Link to={routes.registercover} className="text-primary text-decoration-none fw-medium">
                    Create Account
                  </Link>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Copyright Footer */}
      <div className="position-fixed bottom-0 start-0 w-100 text-center py-3 bg-white bg-opacity-90 backdrop-blur border-top">
        <p className="small text-muted mb-0">
          <i className="fas fa-copyright me-1"></i>
          2025 Preclinic. All rights reserved.
        </p>
      </div>

      {/* CSS Animations */}
      <style>{`
        .login-cover {
          min-height: 100vh;
          background: linear-gradient(135deg, #f5f7fa 0%, #eef2f6 100%);
        }
        
        .backdrop-blur {
          backdrop-filter: blur(10px);
          -webkit-backdrop-filter: blur(10px);
        }
        
        .bg-gradient-primary {
          background: linear-gradient(135deg, #0d6efd 0%, #198754 100%);
        }
        
        @media (max-width: 991.98px) {
          .login-cover {
            background: linear-gradient(135deg, #0d6efd 0%, #198754 100%);
          }
        }
      `}</style>
    </div>
  );
};

export default LoginCover;