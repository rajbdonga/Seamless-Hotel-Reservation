import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { FaMapMarkerAlt, FaCalendarAlt, FaUsers, FaCheckCircle, FaClock, FaHistory, FaEye, FaHotel } from 'react-icons/fa';
import api from '../utils/axios';
import './UserBookings.css';

const UserBookings = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');


  useEffect(() => {
    loadBookings();
  }, []);

  const loadBookings = async () => {
    try {
      const response = await api.get('/bookings/user/');
      setBookings(response.data);
    } catch (err) {
      setError('Failed to load bookings');
      console.error('Error loading bookings:', err);
    } finally {
      setLoading(false);
    }
  };



  const isCurrentBooking = (booking) => {
    const today = new Date();
    const checkOut = new Date(booking.check_out);
    return checkOut >= today;
  };

  const isPastBooking = (booking) => {
    const today = new Date();
    const checkOut = new Date(booking.check_out);
    return checkOut < today;
  };

  const filteredBookings = bookings.filter(booking => {
    if (filter === 'current' && !isCurrentBooking(booking)) return false;
    if (filter === 'past' && !isPastBooking(booking)) return false;
    return true;
  });

  const getStatusBadge = (booking) => {
    const status = booking.status;
    const isCurrent = isCurrentBooking(booking);
    const isPast = isPastBooking(booking);
    
    if (status === 'confirmed') {
      if (isCurrent) {
        return <span className="status-badge active">Active</span>;
      } else if (isPast) {
        return <span className="status-badge completed">Completed</span>;
      } else {
        return <span className="status-badge confirmed">Confirmed</span>;
      }
    } else if (status === 'pending') {
      return <span className="status-badge pending">Pending</span>;
    } else {
      return <span className="status-badge cancelled">Cancelled</span>;
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-GB', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    });
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR'
    }).format(price);
  };

  if (loading) {
    return (
      <div className="bookings-container">
        <div className="loading-state">
          <div className="spinner"></div>
          <p>Loading bookings...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bookings-container">
        <div className="error-state">
          <h3>Error</h3>
          <p>{error}</p>
          <button className="retry-btn" onClick={loadBookings}>
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bookings-container">
      <div className="bookings-header">
        <h1>My Bookings</h1>
        <div className="filter-tabs">
          <button 
            className={`filter-tab ${filter === 'all' ? 'active' : ''}`}
            onClick={() => setFilter('all')}
          >
            All ({bookings.length})
          </button>
          <button 
            className={`filter-tab ${filter === 'current' ? 'active' : ''}`}
            onClick={() => setFilter('current')}
          >
            Current ({bookings.filter(b => isCurrentBooking(b)).length})
          </button>
          <button 
            className={`filter-tab ${filter === 'past' ? 'active' : ''}`}
            onClick={() => setFilter('past')}
          >
            Past ({bookings.filter(b => isPastBooking(b)).length})
          </button>
        </div>
      </div>

      <div className="bookings-main">
        {bookings.length === 0 ? (
          <div className="empty-state">
            <h3>No bookings yet</h3>
            <p>Start exploring hotels and make your first reservation!</p>
            <button 
              className="browse-btn"
              onClick={() => navigate('/hotels')}
            >
              Browse Hotels
            </button>
          </div>
        ) : filteredBookings.length === 0 ? (
          <div className="empty-state">
            <h3>No bookings in this category</h3>
            <p>Try selecting a different filter option.</p>
            <button 
              className="browse-btn"
              onClick={() => setFilter('all')}
            >
              Show All Bookings
            </button>
          </div>
        ) : (
          <div className="bookings-list">
            {filteredBookings.map(booking => (
              <div key={booking.id} className="booking-card">
                <div className="card-header">
                  <div className="hotel-info">
                    <FaHotel className="hotel-icon" />
                    <div>
                      <h3>{booking.hotel.name}</h3>
                      <p className="location">
                        <FaMapMarkerAlt /> {booking.hotel.city}, {booking.hotel.country}
                      </p>
                    </div>
                  </div>
                  <div className="booking-meta">
                    {getStatusBadge(booking)}
                    <span className="booking-id">#{booking.id}</span>
                  </div>
                </div>

                <div className="card-body">
                  <div className="booking-details">
                    <div className="detail-item">
                      <FaCalendarAlt />
                      <span>Check-in: {formatDate(booking.check_in)}</span>
                    </div>
                    <div className="detail-item">
                      <FaCalendarAlt />
                      <span>Check-out: {formatDate(booking.check_out)}</span>
                    </div>
                    <div className="detail-item">
                      <FaUsers />
                      <span>Guests: {booking.guests}</span>
                    </div>
                    <div className="detail-item">
                      <span>Room: {booking.room_type}</span>
                    </div>
                  </div>

                  <div className="card-footer">
                    <div className="price">
                      <span className="price-label">Total:</span>
                      <span className="price-value">{formatPrice(booking.total_price)}</span>
                    </div>
                    <div className="actions">
                      <button 
                        className="view-btn"
                        onClick={() => navigate(`/booking-confirmation/${booking.id}`)}
                      >
                        <FaEye /> View
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default UserBookings;
