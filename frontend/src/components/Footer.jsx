import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import './Footer.css';
import logo from '../assets/logo.png';

const Footer = () => {
  const currentYear = new Date().getFullYear();
  const [showBackToTop, setShowBackToTop] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
      setShowBackToTop(scrollTop > 300);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <footer className="footer">
      <div className="container">
        <div className="row">
          <div className="col-lg-3 col-md-6 mb-4">
            <div className="footer-section">
                             <div className="footer-logo">
                 <img src={logo} alt="BookEase Logo" height="40" />
               </div>
              <p className="footer-description">
                Your trusted partner for seamless hotel reservations across India's diverse landscapes.
              </p>
            </div>
          </div>
          
          <div className="col-lg-3 col-md-6 mb-4">
            <div className="footer-section">
              <h6 className="footer-title">Quick Links</h6>
              <ul className="footer-links">
                <li><Link to="/">Home</Link></li>
                <li><Link to="/hotels">Hotels</Link></li>
                <li><Link to="/about">About Us</Link></li>
                <li><Link to="/contact">Contact</Link></li>
              </ul>
            </div>
          </div>
          
          <div className="col-lg-3 col-md-6 mb-4">
            <div className="footer-section">
              <h6 className="footer-title">Services</h6>
              <ul className="footer-links">
                <li><Link to="/hotels">Hotel Booking</Link></li>
                <li><Link to="/hotels">Resort Reservations</Link></li>
                <li><Link to="/hotels">Business Travel</Link></li>
                <li><Link to="/hotels">Vacation Packages</Link></li>
              </ul>
            </div>
          </div>
          
          <div className="col-lg-3 col-md-6 mb-4">
            <div className="footer-section">
              <h6 className="footer-title">Contact Info</h6>
              <div className="footer-contact-info">
                <p><i className="fas fa-phone"></i> +91-1800-123-4567</p>
                <p><i className="fas fa-envelope"></i> support@bookease.com</p>
                <p><i className="fas fa-map-marker-alt"></i> 123 MG Road, Bangalore - 560001, India</p>
              </div>
              <div className="social-links">
                <a href="#" aria-label="Facebook"><i className="fab fa-facebook-f"></i></a>
                <a href="#" aria-label="Twitter"><i className="fab fa-twitter"></i></a>
                <a href="#" aria-label="Instagram"><i className="fab fa-instagram"></i></a>
                <a href="#" aria-label="LinkedIn"><i className="fab fa-linkedin-in"></i></a>
              </div>
            </div>
          </div>
        </div>
        
        <div className="row">
          <div className="col text-center">
            <div className="footer-copyright">
              <p>&copy; {currentYear} BookEase. All rights reserved.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Back to Top Button */}
      <button 
        className={`back-to-top ${showBackToTop ? 'show' : ''}`}
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        aria-label="Back to top"
      >
        <i className="fas fa-chevron-up"></i>
      </button>
    </footer>
  );
};

export default Footer;
