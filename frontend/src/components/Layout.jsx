import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import ProfileDropdown from './ProfileDropdown';
import Footer from './Footer';
import { useAuth } from '../contexts/AuthContext';
import logo from '../assets/logo.png';

const Layout = ({ children }) => {
  const [showOffcanvas, setShowOffcanvas] = useState(false);
  
  const { user, isAuthenticated, logout } = useAuth();

  const handleLogout = () => {
    logout();
    setShowOffcanvas(false);
  };

  const handleNavClick = () => {
    setShowOffcanvas(false);
  };

  return (
    <>
      {/* Desktop Navbar */}
      <nav className='navbar navbar-expand-lg desktop-navbar sticky-top bg-light'>
        <div className="container">
          <Link className="navbar-brand" to="/">
            <img
              src={logo}
              alt="BookEase Logo"
              height="40"
              className="d-inline-block align-top"
            />
          </Link>
          <div className="navbar-nav m-auto nav-items">
            <Link className="nav-link" to="/">Home</Link>
            <Link className="nav-link" to="/hotels">Hotels</Link>
            <Link className="nav-link" to="/about">About Us</Link>
            <Link className="nav-link" to="/contact">Contact</Link>
            {isAuthenticated && (
              <Link className="nav-link" to="/my-bookings">My Reservations</Link>
            )}
          </div>
          <div className="nav-buttons">
            {isAuthenticated ? (
              <ProfileDropdown user={user} />
            ) : (
              <>
                <Link to="/login" className='nav-btn login-btn'>
                  Login
                </Link>
                <Link to="/signup" className='nav-btn signup-btn'>
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Mobile Navbar */}
      <nav className='navbar mobile-navbar sticky-top bg-light'>
        <div className="container">
          <Link className="navbar-brand" to="/">
            <img
              src={logo}
              alt="BookEase Logo"
              height="35"
              className="d-inline-block align-top"
            />
          </Link>
          <button 
            className="navbar-toggler mobile-toggle"
            type="button"
            onClick={() => setShowOffcanvas(true)}
            aria-controls="mobile-navbar"
          >
            <span className="navbar-toggler-icon"></span>
          </button>
        </div>
      </nav>

      {/* Mobile Offcanvas Menu */}
      {showOffcanvas && (
        <div className="offcanvas offcanvas-end mobile-offcanvas show" tabIndex="-1">
          <div className="offcanvas-header">
            <h5 className="offcanvas-title">
              <img
                src={logo}
                alt="BookEase Logo"
                height="30"
                className="d-inline-block align-top"
              />
            </h5>
            <button 
              type="button" 
              className="btn-close" 
              onClick={() => setShowOffcanvas(false)}
            ></button>
          </div>
          <div className="offcanvas-body">
            <div className="mobile-nav-items">
              <Link className="nav-link" to="/" onClick={handleNavClick}>Home</Link>
              <Link className="nav-link" to="/hotels" onClick={handleNavClick}>Hotels</Link>
              <Link className="nav-link" to="/about" onClick={handleNavClick}>About Us</Link>
              <Link className="nav-link" to="/contact" onClick={handleNavClick}>Contact</Link>
                      {isAuthenticated && (
          <Link className="nav-link" to="/my-bookings" onClick={handleNavClick}>My Reservations</Link>
        )}
            </div>
            <div className="mobile-auth-buttons">
              {isAuthenticated ? (
                <div className="mobile-profile-section">
                  <div className="mobile-user-info">
                    <div className="mobile-profile-icon">
                      {user?.first_name?.charAt(0) || user?.username?.charAt(0) || 'U'}
                    </div>
                    <div className="mobile-user-details">
                      <div className="mobile-user-name">
                        {user?.first_name} {user?.last_name}
                      </div>
                      <div className="mobile-user-email">{user?.email}</div>
                    </div>
                  </div>

                  <button 
                    className="mobile-logout-btn"
                    onClick={handleLogout}
                  >
                    Logout
                  </button>
                </div>
              ) : (
                <>
                  <Link 
                    to="/login" 
                    className="mobile-login-btn"
                    onClick={handleNavClick}
                  >
                    Login
                  </Link>
                  <Link 
                    to="/signup" 
                    className="mobile-signup-btn"
                    onClick={handleNavClick}
                  >
                    Sign Up
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main>
        {children}
      </main>

      {/* Footer */}
      <Footer />
    </>
  );
};

export default Layout;
