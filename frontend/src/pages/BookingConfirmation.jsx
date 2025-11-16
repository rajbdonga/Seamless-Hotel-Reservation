import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FaCheckCircle, FaMapMarkerAlt, FaCalendarAlt, FaUsers, FaCreditCard, FaStar, FaHome } from 'react-icons/fa';
import { useAuth } from '../contexts/AuthContext';
import api from '../utils/axios';
import './BookingConfirmation.css';

const BookingConfirmation = () => {
  const { bookingId } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');


  useEffect(() => {
    loadBooking();
  }, [bookingId]);

  const loadBooking = async () => {
    try {
      const response = await api.get(`/bookings/${bookingId}/`);
      setBooking(response.data);
    } catch (err) {
      setError('Failed to load booking details');
      console.error('Error loading booking:', err);
    } finally {
      setLoading(false);
    }
  };



  const renderStars = (rating) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <FaStar
          key={i}
          className={i <= rating ? 'star filled' : 'star empty'}
        />
      );
    }
    return stars;
  };

  if (loading) {
    return (
      <div className="confirmation-loading">
        <div className="spinner-border" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
        <p>Loading booking confirmation...</p>
      </div>
    );
  }

  if (error || !booking) {
    return (
      <div className="confirmation-error">
        <h3>Error</h3>
        <p>{error || 'Booking not found'}</p>
        <button className="btn btn-primary" onClick={() => navigate('/hotels')}>
          Back to Hotels
        </button>
      </div>
    );
  }

  return (
    <div className="confirmation-page">
      <div className="container">
        <div className="confirmation-content">
          <div className="success-header">
            <FaCheckCircle className="success-icon" />
            <h1>Booking Confirmed!</h1>
            <p>Your hotel reservation has been successfully confirmed</p>
            <div className="booking-id">
              Booking ID: <strong>{booking.id}</strong>
            </div>
          </div>

          <div className="booking-details-card">
            <div className="row">
              <div className="col-lg-8">
                <div className="hotel-info">
                  <h3>{booking.hotel.name}</h3>
                  <p className="hotel-location">
                    <FaMapMarkerAlt /> {booking.hotel.city}, {booking.hotel.country}
                  </p>
                  <div className="hotel-rating">
                    {renderStars(4.6)}
                    <span>4.6</span>
                  </div>
                </div>

                <div className="booking-info">
                  <div className="info-section">
                    <h4>Booking Details</h4>
                    <div className="info-grid">
                      <div className="info-item">
                        <FaCalendarAlt className="info-icon" />
                        <div>
                          <span className="label">Check-in</span>
                          <span className="value">{new Date(booking.check_in).toLocaleDateString('en-GB')}</span>
                        </div>
                      </div>
                      <div className="info-item">
                        <FaCalendarAlt className="info-icon" />
                        <div>
                          <span className="label">Check-out</span>
                          <span className="value">{new Date(booking.check_out).toLocaleDateString('en-GB')}</span>
                        </div>
                      </div>
                      <div className="info-item">
                        <FaUsers className="info-icon" />
                        <div>
                          <span className="label">Guests</span>
                          <span className="value">{booking.guests}</span>
                        </div>
                      </div>
                      <div className="info-item">
                        <span className="label">Room Type</span>
                        <span className="value">{booking.room_type}</span>
                      </div>
                      <div className="info-item">
                        <span className="label">Nights</span>
                        <span className="value">{booking.total_nights}</span>
                      </div>
                                             <div className="info-item">
                         <span className="label">Total Amount</span>
                         <span className="value total-price">₹{booking.total_price}</span>
                       </div>
                    </div>
                  </div>

                  <div className="info-section">
                    <h4>Guest Information</h4>
                    <div className="guest-info">
                      <p><strong>Name:</strong> {booking.guest_first_name} {booking.guest_last_name}</p>
                      <p><strong>Email:</strong> {booking.guest_email}</p>
                      <p><strong>Phone:</strong> {booking.guest_phone}</p>
                      <p><strong>Address:</strong> {booking.guest_address}, {booking.guest_city}, {booking.guest_country}</p>
                    </div>
                  </div>

                  {booking.special_requests && (
                    <div className="info-section">
                      <h4>Special Requests</h4>
                      <p>{booking.special_requests}</p>
                    </div>
                  )}

                  <div className="info-section">
                    <h4>Payment Information</h4>
                    <div className="payment-info">
                      <p><strong>Payment Method:</strong> {booking.payment_method}</p>
                      <p><strong>Card:</strong> **** **** **** {booking.card_last_four}</p>
                      <p><strong>Payment Status:</strong> <span className="status-confirmed">{booking.payment_status}</span></p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="col-lg-4">
                <div className="confirmation-sidebar">
                  <div className="status-card">
                    <h4>Booking Status</h4>
                    <div className="status-badge confirmed">
                      <FaCheckCircle />
                      Confirmed
                    </div>
                    <p>Your booking is confirmed and ready!</p>
                  </div>

                  <div className="contact-card">
                    <h4>Need Help?</h4>
                    <p>If you have any questions about your booking, please contact us:</p>
                    <div className="contact-info">
                      <p><strong>Phone:</strong> {booking.hotel.phone}</p>
                      <p><strong>Email:</strong> {booking.hotel.email}</p>
                    </div>
                  </div>

                  <div className="actions-card">
                    <h4>What's Next?</h4>
                    <div className="action-buttons">
                      <button 
                        className="btn btn-outline-primary w-100 mb-2"
                        onClick={() => navigate('/hotels')}
                      >
                        <FaHome /> Book Another Hotel
                      </button>

                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

                     <div className="important-info">
             <h4>Important Information</h4>
             <ul>
               <li>Please arrive at the hotel with a valid ID (Aadhaar/PAN/Passport) and the credit card used for booking</li>
               <li>Check-in time is typically 2:00 PM and check-out is 12:00 PM (IST)</li>
               <li>Early check-in and late check-out are subject to availability</li>
               <li>Please contact the hotel directly for any special arrangements</li>
               <li>Your booking confirmation has been sent to {booking.guest_email}</li>
               <li>GST of 12% is included in the total amount for room charges</li>
               <li>For any queries, call our 24/7 customer support at +91-1800-123-4567</li>
             </ul>
           </div>
        </div>
      </div>
    </div>
  );
};

export default BookingConfirmation;
