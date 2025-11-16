import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import './ProfileDropdown.css';

const ProfileDropdown = ({ user }) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);
  const { logout } = useAuth();

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleLogout = async () => {
    await logout();
    setIsOpen(false);
  };

  const getInitials = (firstName, lastName) => {
    const first = firstName ? firstName.charAt(0).toUpperCase() : '';
    const last = lastName ? lastName.charAt(0).toUpperCase() : '';
    return first + last;
  };

  const toggleDropdown = () => {
    setIsOpen(!isOpen);
  };

  const handleItemClick = () => {
    setIsOpen(false);
  };

  return (
    <div className="profile-dropdown" ref={dropdownRef}>
      <div className="profile-icon" onClick={toggleDropdown}>
        {getInitials(user?.first_name, user?.last_name) || 'U'}
      </div>
      
      {isOpen && (
        <div className="profile-dropdown-menu">
          <div className="profile-dropdown-item">
            <strong>{user?.first_name} {user?.last_name}</strong>
            <div style={{ fontSize: '0.875rem', color: '#6c757d' }}>
              {user?.email}
            </div>
          </div>
          <div className="profile-dropdown-item">
            <strong>Username:</strong> {user?.username}
          </div>



          <div className="profile-dropdown-item logout" onClick={handleLogout}>
            <i className="bi bi-box-arrow-right me-2"></i>
            Logout
          </div>
        </div>
      )}
    </div>
  );
};

export default ProfileDropdown;
