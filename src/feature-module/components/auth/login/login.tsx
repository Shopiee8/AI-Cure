import { Link, useNavigate } from "react-router";
import { all_routes } from "../../../routes/all_routes";
import ImageWithBasePath from "../../../../core/imageWithBasePath";
import { useState } from "react";
import { useAuth } from "../../../../contexts/AuthContext";
import { toast } from "react-toastify";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  
  const { login, loginWithGoogle, loginWithFacebook } = useAuth();
  const navigate = useNavigate();
  const routes = all_routes;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    
    if (!email || !password) {
      setError("Please fill in all fields");
      return;
    }

    try {
      setIsLoading(true);
      await login(email, password);
      toast.success("Successfully logged in!");
      navigate(routes.dashboard);
    } catch (error: any) {
      setError(error.message || "Failed to log in. Please check your credentials.");
      toast.error(error.message || "Failed to log in");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSocialLogin = async (provider: 'google' | 'facebook') => {
    try {
      setError("");
      setIsLoading(true);
      
      if (provider === 'google') {
        await loginWithGoogle();
      } else {
        await loginWithFacebook();
      }
      
      toast.success("Successfully logged in!");
      navigate(routes.dashboard);
    } catch (error: any) {
      setError(error.message || `Failed to sign in with ${provider}`);
      toast.error(error.message || `Failed to sign in with ${provider}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="container-fuild position-relative z-1">
      <div className="w-100 overflow-hidden position-relative flex-wrap d-block vh-100">
        <div className="row justify-content-center align-items-center vh-100 overflow-auto flex-wrap py-3">
          <div className="col-lg-4 mx-auto">
            <form
              className="d-flex justify-content-center align-items-center"
              onSubmit={handleSubmit}
            >
              <div className="d-flex flex-column justify-content-lg-center p-4 p-lg-0 pb-0 flex-fill">
                <div className="mx-auto mb-4 text-center">
                  <ImageWithBasePath
                    src="assets/img/logo.svg"
                    className="img-fluid"
                    alt="Logo"
                  />
                </div>
                <div className="card border-1 p-lg-3 shadow-md rounded-3 mb-4">
                  <div className="card-body">
                    <div className="text-center mb-3">
                      <h5 className="mb-1 fs-20 fw-bold">Sign In</h5>
                      <p className="mb-0">
                        Please enter below details to access the dashboard
                      </p>
                    </div>
                    
                    {error && (
                      <div className="alert alert-danger" role="alert">
                        {error}
                      </div>
                    )}
                    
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
                          type={showPassword ? "text" : "password"}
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
                          aria-label={showPassword ? "Hide password" : "Show password"}
                        >
                          <i className={`ti ${showPassword ? 'ti-eye-off' : 'ti-eye'} fs-14`} />
                        </button>
                      </div>
                    </div>
                    
                    <div className="d-grid mb-3">
                      <button
                        type="submit"
                        className="btn btn-primary btn-block"
                        disabled={isLoading}
                      >
                        {isLoading ? (
                          <>
                            <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                            Signing In...
                          </>
                        ) : (
                          'Sign In'
                        )}
                      </button>
                    </div>
                    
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
                    
                    <div className="text-center">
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
                  Copyright © {new Date().getFullYear()} - Preclinic
                </p>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
