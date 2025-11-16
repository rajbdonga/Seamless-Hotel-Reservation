import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import './Auth.css';

const Signup = () => {
  const navigate = useNavigate();
  const { register } = useAuth();
  const [signupData, setSignupData] = useState({
    username: '', 
    email: '', 
    first_name: '', 
    last_name: '', 
    password: '', 
    password2: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSignupChange = (e) => {
    setSignupData({ ...signupData, [e.target.name]: e.target.value });
  };

  const validateSignupForm = () => {
    if (signupData.password !== signupData.password2) {
      setError('Passwords do not match');
      return false;
    }
    if (signupData.password.length < 8) {
      setError('Password must be at least 8 characters long');
      return false;
    }
    return true;
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (!validateSignupForm()) {
      setLoading(false);
      return;
    }

    try {
      const result = await register(signupData);
      
      if (result.success) {
        navigate('/');
      } else {
        if (result.error && typeof result.error === 'object') {
          const errorMessages = Object.values(result.error).flat();
          setError(errorMessages.join(', '));
        } else {
          setError(result.error?.error || 'Registration failed');
        }
      }
    } catch (err) {
      setError('An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  const isPasswordValid = signupData.password.length >= 8;
  const doPasswordsMatch = signupData.password === signupData.password2 && signupData.password2.length > 0;

  return (
    <div className="auth-page">
      <div className="auth-container">
        <div className="auth-card">
          <div className="auth-header">
            <h2>Create Account</h2>
            <p>Join BookEase and start booking your perfect stay across India</p>
          </div>

          {error && (
            <div className="alert alert-danger auth-alert">
              {error}
            </div>
          )}

          <form onSubmit={handleSignup} className="auth-form">
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="first_name">First Name</label>
                <input
                  type="text"
                  id="first_name"
                  name="first_name"
                  value={signupData.first_name}
                  onChange={handleSignupChange}
                  required
                  placeholder="Enter your first name"
                  className="form-control auth-input"
                />
              </div>

              <div className="form-group">
                <label htmlFor="last_name">Last Name</label>
                <input
                  type="text"
                  id="last_name"
                  name="last_name"
                  value={signupData.last_name}
                  onChange={handleSignupChange}
                  required
                  placeholder="Enter your last name"
                  className="form-control auth-input"
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="username">Username</label>
              <input
                type="text"
                id="username"
                name="username"
                value={signupData.username}
                onChange={handleSignupChange}
                required
                placeholder="Choose a username"
                className="form-control auth-input"
              />
            </div>

            <div className="form-group">
              <label htmlFor="email">Email</label>
              <input
                type="email"
                id="email"
                name="email"
                value={signupData.email}
                onChange={handleSignupChange}
                required
                placeholder="Enter your email"
                className="form-control auth-input"
              />
            </div>

            <div className="form-group">
              <label htmlFor="password">Password</label>
              <input
                type="password"
                id="password"
                name="password"
                value={signupData.password}
                onChange={handleSignupChange}
                required
                placeholder="Create a password"
                className={`form-control auth-input ${signupData.password.length > 0 ? (isPasswordValid ? 'is-valid' : 'is-invalid') : ''}`}
              />
              {signupData.password.length > 0 && (
                <div className={`validation-text ${isPasswordValid ? 'text-success' : 'text-danger'}`}>
                  {isPasswordValid ? '✓ Password meets requirements' : 'Password must be at least 8 characters'}
                </div>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="password2">Confirm Password</label>
              <input
                type="password"
                id="password2"
                name="password2"
                value={signupData.password2}
                onChange={handleSignupChange}
                required
                placeholder="Confirm your password"
                className={`form-control auth-input ${signupData.password2.length > 0 ? (doPasswordsMatch ? 'is-valid' : 'is-invalid') : ''}`}
              />
              {signupData.password2.length > 0 && (
                <div className={`validation-text ${doPasswordsMatch ? 'text-success' : 'text-danger'}`}>
                  {doPasswordsMatch ? '✓ Passwords match' : 'Passwords do not match'}
                </div>
              )}
            </div>

            <button 
              className="btn btn-primary auth-btn"
              type="submit" 
              disabled={loading ||
                !signupData.username ||
                !signupData.email ||
                !signupData.first_name ||
                !signupData.last_name ||
                signupData.password.length < 8 ||
                signupData.password !== signupData.password2
              }
            >
              {loading ? (
                <>
                  <div className="spinner-border spinner-border-sm me-2" role="status"></div>
                  Creating Account...
                </>
              ) : (
                'Create Account'
              )}
            </button>
          </form>

          <div className="auth-footer">
            <p>
              Already have an account?{' '}
              <Link to="/login" className="auth-link">
                Sign In
              </Link>
            </p>
            <Link to="/" className="auth-link">
              ← Back to Home
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Signup;
