import React, { useState, useEffect } from 'react';
import { FaStar, FaMapMarkerAlt, FaSearch, FaBed, FaUsers } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import api from '../utils/axios';
import './Hotels.css';

const Hotels = () => {
  const [searchParams, setSearchParams] = useState({
    city: '',
    check_in: '',
    check_out: '',
    guests: 1
  });
  const [hotels, setHotels] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    loadHotels();
  }, []);

  const loadHotels = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await api.get('/hotels/');
      setHotels(response.data);
    } catch (err) {
      setError('Failed to load hotels. Please try again.');
      console.error('Failed to load hotels:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (searchParams.check_in && searchParams.check_out) {
      const checkIn = new Date(searchParams.check_in);
      const checkOut = new Date(searchParams.check_out);
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      if (checkIn < today) {
        setError('Check-in date cannot be in the past');
        setLoading(false);
        return;
      }

      if (checkOut <= checkIn) {
        setError('Check-out date must be after check-in date');
        setLoading(false);
        return;
      }
    }

    try {
      const params = new URLSearchParams();
      Object.keys(searchParams).forEach(key => {
        if (searchParams[key]) {
          params.append(key, searchParams[key]);
        }
      });

      const response = await api.get(`/hotels/search/?${params.toString()}`);
      setHotels(response.data);
    } catch (err) {
      setError('Failed to search hotels. Please try again.');
      console.error('Search error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    
    if (name === 'check_in') {
      setSearchParams(prev => ({
        ...prev,
        [name]: value,
        check_out: prev.check_out && value && prev.check_out < value ? '' : prev.check_out
      }));
    } else {
      setSearchParams(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const handleClearSearch = () => {
    setSearchParams({
      city: '',
      check_in: '',
      check_out: '',
      guests: 1
    });
    loadHotels();
  };

  const handleViewDetails = (hotelId) => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    navigate(`/booking/${hotelId}`);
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

  return (
    <div className="hotels-page">
      <div className="container">
        <div className="page-header">
          <h1>Discover India's Finest Hotels</h1>
          <p>From luxury palaces to serene backwaters, find your perfect Indian getaway</p>
        </div>

        <div className="card search-card">
          <div className="card-body">
            <form onSubmit={handleSearch}>
              <div className="row g-3">
                <div className="col-lg-4 col-md-12">
                  <div className="form-group">
                    <label>
                      <FaMapMarkerAlt className="me-2" />
                      Destination
                    </label>
                    <input
                      type="text"
                      name="city"
                      value={searchParams.city}
                      onChange={handleInputChange}
                      placeholder="Mumbai, Delhi, Bangalore, Udaipur..."
                      className="form-control"
                    />
                  </div>
                </div>
                <div className="col-lg-2 col-md-6">
                  <div className="form-group">
                    <label>Check-in Date</label>
                    <input
                      type="date"
                      name="check_in"
                      value={searchParams.check_in}
                      onChange={handleInputChange}
                      className="form-control"
                      min={new Date().toISOString().split('T')[0]}
                    />
                  </div>
                </div>
                <div className="col-lg-2 col-md-6">
                  <div className="form-group">
                    <label>Check-out Date</label>
                    <input
                      type="date"
                      name="check_out"
                      value={searchParams.check_out}
                      onChange={handleInputChange}
                      className="form-control"
                      min={searchParams.check_in || new Date().toISOString().split('T')[0]}
                    />
                  </div>
                </div>
                <div className="col-lg-2 col-md-6">
                  <div className="form-group">
                    <label>
                      <FaUsers className="me-2" />
                      Guests
                    </label>
                    <select
                      name="guests"
                      value={searchParams.guests}
                      onChange={handleInputChange}
                      className="form-select"
                    >
                      {[1, 2, 3, 4].map(num => (
                        <option key={num} value={num}>
                          {num} {num === 1 ? 'Guest' : 'Guests'}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="col-lg-2 col-md-6">
                  <div className="form-group">
                    <label className="invisible">Search</label>
                    <button
                      type="submit"
                      className="btn btn-primary w-100 search-btn"
                      disabled={loading}
                    >
                      {loading ? 'Searching...' : (
                        <>
                          <FaSearch className="me-2" />
                          Search
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </form>
          </div>
        </div>

        {error && (
          <div className="alert alert-danger mb-4">
            {error}
          </div>
        )}

        {!loading && (
          <div className="results-summary">
            <h5>{hotels.length} hotels found</h5>
            {(searchParams.city || searchParams.check_in || searchParams.check_out) && (
              <p className="text-muted">
                Showing results for: {searchParams.city && `"${searchParams.city}"`} 
                {searchParams.check_in && ` from ${searchParams.check_in}`}
                {searchParams.check_out && ` to ${searchParams.check_out}`}
              </p>
            )}
          </div>
        )}

        <div className="hotels-list">
            {hotels.length === 0 && !error && (
              <div className="text-center py-5">
                <FaBed size={64} className="text-muted mb-3" />
                <h4>No hotels found</h4>
                <p className="text-muted">Try adjusting your search criteria or browse all available hotels</p>
                <button className="btn btn-outline-primary" onClick={handleClearSearch}>
                  View All Hotels
                </button>
              </div>
            )}

            <div className="hotels-grid">
              {hotels.map(hotel => (
                <div key={hotel.id} className="card hotel-card">
                  <div className="hotel-image">
                    {hotel.image ? (
                      <img
                        src={hotel.image}
                        alt={hotel.name}
                        className="img-fluid"
                      />
                    ) : (
                      <div className="no-image">
                        <FaBed size={48} />
                        <p>No Image</p>
                      </div>
                    )}
                  </div>
                  <div className="hotel-content">
                    <h5 className="hotel-name">{hotel.name}</h5>
                    <p className="hotel-location">
                      <FaMapMarkerAlt />
                      {hotel.city}, {hotel.country}
                    </p>
                    <div className="hotel-rating">
                      {renderStars(4.6)}
                      <span className="rating-text">
                        4.6
                      </span>
                    </div>
                    <p className="hotel-description">
                      {hotel.description.substring(0, 120)}...
                    </p>
                    <div className="hotel-amenities">
                      {hotel.amenities.slice(0, 3).map((amenity, index) => (
                        <span key={index} className="badge me-1">
                          {amenity}
                        </span>
                      ))}
                      {hotel.amenities.length > 3 && (
                        <span className="badge">
                          +{hotel.amenities.length - 3} more
                        </span>
                      )}
                    </div>
                    <div className="hotel-footer">
                      <div className="hotel-price">
                        <span className="price-label">From</span>
                        <span className="price-amount">
                          {formatPrice(hotel.rooms?.[0]?.price_per_night || 0)}
                        </span>
                        <span className="price-period">per night</span>
                      </div>
                      <div className="hotel-actions">
                        <button
                          className="btn btn-primary btn-sm"
                          onClick={() => handleViewDetails(hotel.id)}
                        >
                          {isAuthenticated ? 'View Details & Book' : 'Login to Book'}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
      </div>
    </div>
  );
};

export default Hotels;
