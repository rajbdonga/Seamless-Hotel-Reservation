import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FaStar, FaMapMarkerAlt, FaPhone, FaEnvelope, FaGlobe, FaBed, FaUsers, FaCalendarAlt } from 'react-icons/fa';
import { useAuth } from '../contexts/AuthContext';
import api from '../utils/axios';

import './HotelDetail.css';

const HotelDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [hotel, setHotel] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [bookingData, setBookingData] = useState({
    check_in: '',
    check_out: '',
    guests: 1
  });


  useEffect(() => {
    fetchHotelDetails();
  }, [id]);

  const fetchHotelDetails = async () => {
    try {
      const hotelResponse = await api.get(`/hotels/${id}/`);
      setHotel(hotelResponse.data);
    } catch (err) {
      setError('Failed to load hotel details');
      console.error('Hotel detail error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleBookNow = () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    navigate(`/booking/${hotel.id}`);
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR'
    }).format(price);
  };

  const renderStars = (rating) => {
    const stars = [];
    const numericRating = parseFloat(rating || 0);
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <FaStar
          key={i}
          className={i <= numericRating ? 'star filled' : 'star empty'}
        />
      );
    }
    return stars;
  };





  if (error || !hotel) {
    return (
      <div className="hotel-detail-error">
        <div className="alert alert-danger">
          {error || 'Hotel not found'}
        </div>
      </div>
    );
  }

  return (
    <div className="hotel-detail">
      <div className="container">

        <div className="row mb-4">
          <div className="col">
            <div className="hotel-header">
              <h1 className="hotel-title">{hotel.name}</h1>
              <div className="hotel-location">
                <FaMapMarkerAlt className="me-2" />
                {hotel.city}, {hotel.country}
              </div>
              <div className="hotel-rating">
                {renderStars(4.6)}
                <span className="rating-text ms-2">
                  4.6
                </span>
              </div>
            </div>
          </div>
        </div>


        <div className="row mb-4">
          <div className="col-md-8">
            <div className="hotel-main-image">
              {hotel.image ? (
                <img src={hotel.image} alt={hotel.name} className="img-fluid rounded" />
              ) : (
                <div className="no-image-placeholder">
                  <FaBed size={64} />
                  <p>No Image Available</p>
                </div>
              )}
            </div>
          </div>
          <div className="col-md-4">
            <div className="card hotel-info-card">
              <div className="card-body">
                <h5>Hotel Information</h5>
                <div className="hotel-contact">
                  <p><FaPhone className="me-2" /> {hotel.phone}</p>
                  <p><FaEnvelope className="me-2" /> {hotel.email}</p>
                  {hotel.website && (
                    <p><FaGlobe className="me-2" /> <a href={hotel.website} target="_blank" rel="noopener noreferrer">Website</a></p>
                  )}
                </div>
                <div className="hotel-amenities">
                  <h6>Amenities</h6>
                  <div className="amenities-list">
                    {hotel.amenities.map((amenity, index) => (
                      <span key={index} className="badge bg-light text-dark me-1 mb-1">
                        {amenity}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>


        <div className="row mb-4">
          <div className="col">
            <div className="card">
              <div className="card-body">
                <h5>About this hotel</h5>
                <p>{hotel.description}</p>
                <div className="hotel-highlights mt-3">
                  <h6>Hotel Highlights</h6>
                  <ul className="list-unstyled">
                    <li><strong>Location:</strong> {hotel.city}, {hotel.country}</li>
                    <li><strong>Check-in:</strong> 2:00 PM (IST)</li>
                    <li><strong>Check-out:</strong> 12:00 PM (IST)</li>
                    <li><strong>GST:</strong> 12% included in room rates</li>
                    <li><strong>ID Required:</strong> Aadhaar/PAN/Passport for check-in</li>
                    <li><strong>Languages:</strong> English, Hindi, and local languages</li>
                    <li><strong>Currency:</strong> Indian Rupees (₹)</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>


        <div className="row mb-4">
          <div className="col">
            <div className="card">
              <div className="card-body">
                <h5>Available Rooms</h5>
                <div className="rooms-grid">
                  {hotel.rooms && hotel.rooms.map((room, index) => (
                    <div key={index} className="room-card">
                      <div className="room-image">
                        {room.image ? (
                          <img src={room.image} alt={room.room_type} />
                        ) : (
                          <div className="no-room-image">
                            <FaBed size={48} />
                            <p>No Image</p>
                          </div>
                        )}
                      </div>
                      <div className="room-content">
                        <h6>{room.room_type}</h6>
                        <p className="room-description">{room.description}</p>
                        <div className="room-amenities">
                          {room.amenities.slice(0, 4).map((amenity, idx) => (
                            <span key={idx} className="badge bg-light text-dark me-1 mb-1">
                              {amenity}
                            </span>
                          ))}
                          {room.amenities.length > 4 && (
                            <span className="badge bg-light text-dark me-1 mb-1">
                              +{room.amenities.length - 4} more
                            </span>
                          )}
                        </div>
                        <div className="room-price">
                          <span className="price">₹{formatPrice(room.price_per_night)}</span>
                          <span className="per-night">per night</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>


        <div className="row mb-4">
          <div className="col">
            <div className="card booking-card">
              <div className="card-body">
                <h5>Book Your Stay</h5>
                <div className="row">
                  <div className="col-md-3">
                    <div className="form-group">
                      <label><FaCalendarAlt className="me-2" />Check-in</label>
                      <input
                        type="date"
                        value={bookingData.check_in}
                        onChange={(e) => setBookingData({...bookingData, check_in: e.target.value})}
                        min={new Date().toISOString().split('T')[0]}
                        className="form-control"
                      />
                    </div>
                  </div>
                  <div className="col-md-3">
                    <div className="form-group">
                      <label><FaCalendarAlt className="me-2" />Check-out</label>
                      <input
                        type="date"
                        value={bookingData.check_out}
                        onChange={(e) => setBookingData({...bookingData, check_out: e.target.value})}
                        min={bookingData.check_in || new Date().toISOString().split('T')[0]}
                        className="form-control"
                      />
                    </div>
                  </div>
                  <div className="col-md-3">
                    <div className="form-group">
                      <label><FaUsers className="me-2" />Guests</label>
                      <select
                        value={bookingData.guests}
                        onChange={(e) => setBookingData({...bookingData, guests: parseInt(e.target.value)})}
                        className="form-select"
                      >
                        {[1, 2, 3, 4, 5, 6].map(num => (
                          <option key={num} value={num}>
                            {num} {num === 1 ? 'Guest' : 'Guests'}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className="col-md-3 d-flex align-items-end">
                    <button
                      className="btn btn-primary w-100"
                      onClick={handleBookNow}
                      disabled={!bookingData.check_in || !bookingData.check_out}
                    >
                      {isAuthenticated ? 'Book Now' : 'Login to Book'}
                    </button>
                    <small className="text-muted d-block mt-2">
                      * All prices include 12% GST. Free cancellation up to 24 hours before check-in.
                    </small>
                  </div>
                </div>
                {error && (
                  <div className="alert alert-danger mt-3">
                    {error}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>




      </div>


    </div>
  );
};

export default HotelDetail;
