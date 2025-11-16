import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { FaMapMarkerAlt, FaCalendarAlt, FaUsers, FaStar, FaCheckCircle, FaPhone, FaEnvelope, FaGlobe, FaTimes, FaCreditCard, FaCheck, FaBed, FaUser, FaLock } from 'react-icons/fa';
import api from '../utils/axios';
import './Booking.css';

const Booking = () => {
  const { hotelId } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const [hotel, setHotel] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [currentStep, setCurrentStep] = useState(1);
  const [validationErrors, setValidationErrors] = useState({});
  const [bookingData, setBookingData] = useState({
    check_in: '',
    check_out: '',
    guests: 1,
    room_type: '',
    special_requests: '',
    guest_first_name: user?.first_name || '',
    guest_last_name: user?.last_name || '',
    guest_email: user?.email || '',
    guest_phone: '',
    guest_address: '',
    guest_city: '',
    guest_country: 'India',
    guest_postal_code: '',
    payment_method: 'credit_card',
    card_number: '',
    card_expiry: '',
    card_cvv: '',
    card_holder_name: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [roomAvailability, setRoomAvailability] = useState({});
  const [checkingAvailability, setCheckingAvailability] = useState(false);

  useEffect(() => {
    loadHotel();
    prefillUserDetails();
  }, [hotelId]);

  useEffect(() => {
    if (bookingData.check_in && bookingData.check_out && hotel) {
      checkRoomAvailability();
    }
  }, [bookingData.check_in, bookingData.check_out, hotel]);

  const loadHotel = async () => {
    try {
      const response = await api.get(`/hotels/${hotelId}/`);
      setHotel(response.data);
    } catch (err) {
      setError('Failed to load hotel details');
      console.error('Error loading hotel:', err);
    } finally {
      setLoading(false);
    }
  };

  const prefillUserDetails = () => {
    if (user) {
      setBookingData(prev => ({
        ...prev,
        guest_first_name: user.first_name || '',
        guest_last_name: user.last_name || '',
        guest_email: user.email || '',
        guest_phone: '',
        guest_address: '',
        guest_city: '',
        guest_country: 'India',
        guest_postal_code: ''
      }));
    }
  };

  const handleInputChange = (setter, field, value) => {
    setter(prev => ({ ...prev, [field]: value }));
    if (validationErrors[field]) {
      setValidationErrors(prev => ({ ...prev, [field]: '' }));
    }
    if (error) {
      setError('');
    }
    
    if (field === 'check_in' || field === 'check_out') {
      checkRoomAvailability();
    }
  };

  const checkRoomAvailability = async () => {
    if (bookingData.check_in && bookingData.check_out && hotel) {
      setCheckingAvailability(true);
      try {
        const response = await api.get(`/hotels/${hotel.id}/availability/`, {
          params: {
            check_in: bookingData.check_in,
            check_out: bookingData.check_out
          }
        });
        
        const { available_rooms } = response.data;
        
        const availability = {};
        
        if (hotel.rooms) {
          hotel.rooms.forEach(room => {
            availability[room.room_type] = false;
          });
        }
        
        available_rooms.forEach(room => {
          availability[room.room_type] = true;
        });
        
        setRoomAvailability(availability);
        console.log('Real availability data:', response.data);
      } catch (error) {
        console.error('Error checking room availability:', error);
        const availability = {};
        if (hotel.rooms) {
          hotel.rooms.forEach(room => {
            availability[room.room_type] = true;
          });
        }
        setRoomAvailability(availability);
      } finally {
        setCheckingAvailability(false);
      }
    }
  };

  const formatCardNumber = (value) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    const matches = v.match(/\d{4,16}/g);
    const match = matches && matches[0] || '';
    const parts = [];
    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4));
    }
    if (parts.length) {
      return parts.join(' ');
    } else {
      return v;
    }
  };

  const formatExpiryDate = (value) => {
    const v = value.replace(/\D/g, '');
    if (v.length >= 2) {
      return v.substring(0, 2) + '/' + v.substring(2, 4);
    }
    return v;
  };

  const formatCVV = (value) => {
    return value.replace(/\D/g, '');
  };

  const formatPhoneNumber = (value) => {
    return value.replace(/\D/g, '').slice(0, 10);
  };

  const validateBookingData = () => {
    const errors = {};
    
    if (!bookingData.check_in) errors.check_in = 'Check-in date is required';
    if (!bookingData.check_out) errors.check_out = 'Check-out date is required';
    if (bookingData.check_in && bookingData.check_out) {
      const checkIn = new Date(bookingData.check_in);
      const checkOut = new Date(bookingData.check_out);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      if (checkIn < today) {
        errors.check_in = 'Check-in date cannot be in the past';
      }
      if (checkOut <= checkIn) {
        errors.check_out = 'Check-out date must be after check-in date';
      }
    }
    if (!bookingData.room_type) errors.room_type = 'Please select a room type';
    if (bookingData.guests < 1) errors.guests = 'At least 1 guest is required';
    if (bookingData.guests > 4) errors.guests = 'Maximum 4 guests allowed per room';
    

    if (bookingData.room_type && bookingData.guests > 0) {
      const selectedRoom = hotel.rooms?.find(r => r.room_type === bookingData.room_type);
      if (selectedRoom && bookingData.guests > selectedRoom.capacity) {
        errors.guests = `This ${selectedRoom.room_type} room can accommodate maximum ${selectedRoom.capacity} guests`;
      }
    }

    if (bookingData.room_type && bookingData.check_in && bookingData.check_out) {
      const isRoomAvailable = roomAvailability[bookingData.room_type];
      
      if (isRoomAvailable === false) {
        errors.room_type = `Sorry, ${bookingData.room_type} is not available for the selected dates. Please choose different dates or select another room type.`;
      }
    }

    if (bookingData.check_in && bookingData.check_out && Object.keys(roomAvailability).length > 0) {
      const availableRooms = Object.values(roomAvailability).filter(available => available === true);
      
      if (availableRooms.length === 0) {
        errors.check_in = `Sorry, no rooms are available for the selected dates at ${hotel?.name}. Please try different dates.`;
      }
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const validateUserDetails = () => {
    const errors = {};
    
    if (!bookingData.guest_first_name.trim()) {
      errors.guest_first_name = 'First name is required';
    } else if (bookingData.guest_first_name.trim().length < 2) {
      errors.guest_first_name = 'First name must be at least 2 characters';
    } else if (bookingData.guest_first_name.trim().length > 50) {
      errors.guest_first_name = 'First name cannot exceed 50 characters';
    } else if (!/^[a-zA-Z\s]+$/.test(bookingData.guest_first_name.trim())) {
      errors.guest_first_name = 'First name can only contain letters and spaces';
    }
    
    if (!bookingData.guest_last_name.trim()) {
      errors.guest_last_name = 'Last name is required';
    } else if (bookingData.guest_last_name.trim().length < 2) {
      errors.guest_last_name = 'Last name must be at least 2 characters';
    } else if (bookingData.guest_last_name.trim().length > 50) {
      errors.guest_last_name = 'Last name cannot exceed 50 characters';
    } else if (!/^[a-zA-Z\s]+$/.test(bookingData.guest_last_name.trim())) {
      errors.guest_last_name = 'Last name can only contain letters and spaces';
    }
    
    if (!bookingData.guest_email.trim()) {
      errors.guest_email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(bookingData.guest_email.trim())) {
      errors.guest_email = 'Please enter a valid email address';
    } else if (bookingData.guest_email.trim().length > 100) {
      errors.guest_email = 'Email address cannot exceed 100 characters';
    }
    
    if (!bookingData.guest_phone.trim()) {
      errors.guest_phone = 'Phone number is required';
    } else {
      const cleanPhone = bookingData.guest_phone.replace(/\D/g, '');
      if (!/^\d{10}$/.test(cleanPhone)) {
        errors.guest_phone = 'Phone number must be exactly 10 digits';
      } else if (!/^[1-9]\d{9}$/.test(cleanPhone)) {
        errors.guest_phone = 'Phone number must start with any digit except 0';
      }
    }
    
    if (!bookingData.guest_address.trim()) {
      errors.guest_address = 'Address is required';
    } else if (bookingData.guest_address.trim().length < 10) {
      errors.guest_address = 'Address must be at least 10 characters';
    } else if (bookingData.guest_address.trim().length > 200) {
      errors.guest_address = 'Address cannot exceed 200 characters';
    }
    
    if (!bookingData.guest_city.trim()) {
      errors.guest_city = 'City is required';
    } else if (bookingData.guest_city.trim().length < 2) {
      errors.guest_city = 'City must be at least 2 characters';
    } else if (bookingData.guest_city.trim().length > 50) {
      errors.guest_city = 'City cannot exceed 50 characters';
    } else if (!/^[a-zA-Z\s]+$/.test(bookingData.guest_city.trim())) {
      errors.guest_city = 'City can only contain letters and spaces';
    }
    
    if (!bookingData.guest_country.trim()) {
      errors.guest_country = 'Country is required';
    } else if (bookingData.guest_country.trim().length < 2) {
      errors.guest_country = 'Country must be at least 2 characters';
    } else if (bookingData.guest_country.trim().length > 50) {
      errors.guest_country = 'Country cannot exceed 50 characters';
    } else if (!/^[a-zA-Z\s]+$/.test(bookingData.guest_country.trim())) {
      errors.guest_country = 'Country can only contain letters and spaces';
    }
    

    if (bookingData.guest_postal_code.trim()) {
      const postalCode = bookingData.guest_postal_code.trim();
      if (postalCode.length < 3) {
        errors.guest_postal_code = 'Postal code must be at least 3 characters';
      } else if (postalCode.length > 10) {
        errors.guest_postal_code = 'Postal code cannot exceed 10 characters';
      } else if (!/^[a-zA-Z0-9\s\-]+$/.test(postalCode)) {
        errors.guest_postal_code = 'Postal code can only contain letters, numbers, spaces, and hyphens';
      }
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const validatePaymentData = () => {
    const errors = {};
    
    if (!bookingData.card_number.replace(/\s/g, '')) {
      errors.card_number = 'Card number is required';
    } else if (bookingData.card_number.replace(/\s/g, '').length < 13) {
      errors.card_number = 'Please enter a valid card number';
    }
    if (!bookingData.card_holder_name.trim()) errors.card_holder_name = 'Card holder name is required';
    

    const expiryParts = bookingData.card_expiry.split('/');
    if (expiryParts.length !== 2) {
      errors.card_expiry = 'Please enter expiry date in MM/YY format';
    } else {
      const month = parseInt(expiryParts[0]);
      const year = parseInt(expiryParts[1]);
      const currentDate = new Date();
      const currentYear = currentDate.getFullYear() % 100;
      const currentMonth = currentDate.getMonth() + 1;

      if (isNaN(month) || month < 1 || month > 12) {
        errors.card_expiry = 'Please enter a valid month (01-12)';
      } else if (isNaN(year) || year < currentYear || year > currentYear + 20) {
        errors.card_expiry = 'Please enter a valid year';
      } else if (year === currentYear && month < currentMonth) {
        errors.card_expiry = 'Card has expired';
      }
    }
    

    if (!bookingData.card_cvv) {
      errors.card_cvv = 'CVV is required';
    } else if (!/^\d{3}$/.test(bookingData.card_cvv)) {
      errors.card_cvv = 'CVV must be exactly 3 digits';
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleNext = () => {
    if (currentStep === 1 && validateBookingData()) {
      setCurrentStep(2);
    } else if (currentStep === 2 && validateUserDetails()) {
      setCurrentStep(3);
    } else if (currentStep === 3 && validatePaymentData()) {
      setCurrentStep(4);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleConfirmBooking = async () => {
    setSubmitting(true);
    try {
  
      const selectedRoom = hotel.rooms?.find(r => r.room_type === bookingData.room_type);
      const pricePerNight = parseFloat(selectedRoom?.price_per_night);
      if (isNaN(pricePerNight)) {
        setError('Invalid room price. Please try again.');
        setSubmitting(false);
        return;
      }
      const checkIn = new Date(bookingData.check_in);
      const checkOut = new Date(bookingData.check_out);
      const nights = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24));
      const totalPrice = pricePerNight * nights;

      const bookingPayload = {
        hotel_id: hotelId,
        check_in: bookingData.check_in,
        check_out: bookingData.check_out,
        guests: bookingData.guests,
        room_type: bookingData.room_type,
        total_price: totalPrice,
        special_requests: bookingData.special_requests || '',
        guest_first_name: bookingData.guest_first_name,
        guest_last_name: bookingData.guest_last_name,
        guest_email: bookingData.guest_email,
        guest_phone: bookingData.guest_phone,
        guest_address: bookingData.guest_address || 'Not provided',
        guest_city: bookingData.guest_city || 'Not provided',
        guest_country: bookingData.guest_country || 'India',
        guest_postal_code: bookingData.guest_postal_code || '',
        payment_method: bookingData.payment_method || 'credit_card',
        card_number: bookingData.card_number || '',
        card_holder_name: bookingData.card_holder_name || '',
        card_expiry: bookingData.card_expiry || '',
        card_cvv: bookingData.card_cvv || ''
      };

      console.log('Sending booking payload:', bookingPayload);
      const response = await api.post('/bookings/', bookingPayload);
      
      if (response.data.id) {
        navigate(`/booking-confirmation/${response.data.id}`);
      }
    } catch (err) {
      console.error('Error creating booking:', err);
      
      
      if (err.response && err.response.status === 400) {
        const errorData = err.response.data;
        
        
        if (typeof errorData === 'object' && !Array.isArray(errorData)) {
          const backendErrors = {};
          let hasFieldErrors = false;
          
          
          Object.keys(errorData).forEach(field => {
            if (Array.isArray(errorData[field])) {
              backendErrors[field] = errorData[field][0];
              hasFieldErrors = true;
            }
          });
          
          if (hasFieldErrors) {
            setValidationErrors(prev => ({ ...prev, ...backendErrors }));
            setError('Please fix the errors below and try again.');
          } else {
  
            const errorMessage = errorData.non_field_errors?.[0] || 
                               (Array.isArray(errorData) ? errorData[0] : 
                               JSON.stringify(errorData));
            setError(errorMessage);
          }
        } else if (Array.isArray(errorData)) {

          setError(errorData[0] || 'Validation error occurred.');
        } else if (typeof errorData === 'string') {
          setError(errorData);
        } else {
          setError('Please check your booking details and try again.');
        }
      } else {
        setError('Failed to create booking. Please try again.');
      }
      
      if (err.response) {
        console.error('Backend error details:', err.response.data);
      }
    } finally {
      setSubmitting(false);
    }
  };



  if (error) {
    return (
      <div className="booking-error">
        <h3>Error</h3>
        <p>{error}</p>
        <button className="btn btn-primary" onClick={() => navigate('/hotels')}>
          Back to Hotels
        </button>
      </div>
    );
  }

  if (!hotel) {
    return (
      <div className="booking-error">
        <h3>Hotel Not Found</h3>
        <p>The requested hotel could not be found.</p>
        <button className="btn btn-primary" onClick={() => navigate('/hotels')}>
          Back to Hotels
        </button>
      </div>
    );
  }

  return (
    <div className="booking-page">
      <div className="container">

        <div className="hotel-header">
          <div className="hotel-info">
            <h2>{hotel.name}</h2>
            <p className="hotel-location">
              <FaMapMarkerAlt /> {hotel.city}, {hotel.country}
            </p>
            <div className="hotel-rating">
              {[...Array(5)].map((_, i) => (
                <FaStar key={i} className={i < 4.6 ? 'star filled' : 'star empty'} />
              ))}
                                      <span>4.6</span>
            </div>
          </div>
        </div>


        <div className="booking-steps">
          <div className={`step ${currentStep >= 1 ? 'active' : ''}`}>
            <div className="step-number">1</div>
            <div className="step-label">Booking Details</div>
          </div>
          <div className={`step ${currentStep >= 2 ? 'active' : ''}`}>
            <div className="step-number">2</div>
            <div className="step-label">Guest Information</div>
          </div>
          <div className={`step ${currentStep >= 3 ? 'active' : ''}`}>
            <div className="step-number">3</div>
            <div className="step-label">Payment</div>
          </div>
          <div className={`step ${currentStep >= 4 ? 'active' : ''}`}>
            <div className="step-number">4</div>
            <div className="step-label">Confirmation</div>
          </div>
        </div>

        <div className="booking-content">
          <div className="booking-main">

            {currentStep === 1 && (
              <div className="booking-step">
                <h3>Booking Details</h3>
                {error && (
                  <div className="alert alert-danger mb-4">
                    <strong>Error:</strong> {error}
                  </div>
                )}
                <div className="row">
                  <div className="col-md-6">
                    <div className="form-group">
                      <label>Check-in Date *</label>
                      <input
                        type="date"
                        value={bookingData.check_in}
                        onChange={(e) => handleInputChange(setBookingData, 'check_in', e.target.value)}
                        className={`form-control ${validationErrors.check_in ? 'is-invalid' : ''}`}
                        min={new Date().toISOString().split('T')[0]}
                      />
                      {validationErrors.check_in && (
                        <div className="invalid-feedback">{validationErrors.check_in}</div>
                      )}
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="form-group">
                      <label>Check-out Date *</label>
                      <input
                        type="date"
                        value={bookingData.check_out}
                        onChange={(e) => handleInputChange(setBookingData, 'check_out', e.target.value)}
                        className={`form-control ${validationErrors.check_out ? 'is-invalid' : ''}`}
                        min={bookingData.check_in || new Date().toISOString().split('T')[0]}
                      />
                      {validationErrors.check_out && (
                        <div className="invalid-feedback">{validationErrors.check_out}</div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="row">
                  <div className="col-md-6">
                    <div className="form-group">
                      <label>Number of Guests *</label>
                      <input
                        type="number"
                        value={bookingData.guests}
                        onChange={(e) => handleInputChange(setBookingData, 'guests', parseInt(e.target.value))}
                        className={`form-control ${validationErrors.guests ? 'is-invalid' : ''}`}
                        min="1"
                        max="4"
                      />
                      {validationErrors.guests && (
                        <div className="invalid-feedback">{validationErrors.guests}</div>
                      )}
                    </div>
                  </div>
                  <div className="col-12">
                    <div className="form-group">
                      <label>Room Type *</label>
                      {checkingAvailability && (
                        <div className="availability-loading">
                          <small className="text-info">
                            🔍 Checking room availability...
                          </small>
                        </div>
                      )}

                      <div className="room-selection">
                        {hotel.rooms && hotel.rooms.map((room, index) => {
                          const isAvailable = roomAvailability[room.room_type];
                          const isUnavailable = isAvailable === false;
                          
                          return (
                            <div
                              key={index}
                              className={`room-option ${bookingData.room_type === room.room_type ? 'selected' : ''} ${isUnavailable ? 'unavailable' : ''}`}
                              onClick={() => {
                                if (!isUnavailable) {
                                  handleInputChange(setBookingData, 'room_type', room.room_type);
                          
                                  if (validationErrors.guests) {
                                    setValidationErrors(prev => ({ ...prev, guests: '' }));
                                  }
                                }
                              }}
                            >
                            <div className="room-image">
                              {room.image ? (
                                <img src={room.image} alt={room.room_type} />
                              ) : (
                                <div className="no-room-image">
                                  <FaBed size={32} />
                                </div>
                              )}
                            </div>
                            <div className="room-details">
                              <h5>{room.room_type}</h5>
                              <p className="room-description">{room.description}</p>
                              <div className="room-capacity">
                                <FaUsers className="capacity-icon" />
                                <span className="capacity-text">Max {room.capacity} guests</span>
                              </div>
                              <div className="room-amenities">
                                {room.amenities.slice(0, 3).map((amenity, idx) => (
                                  <span key={idx} className="amenity-tag">{amenity}</span>
                                ))}
                                {room.amenities.length > 3 && (
                                  <span className="amenity-tag">+{room.amenities.length - 3} more</span>
                                )}
                              </div>
                              <div className="room-price">
                                <span className="price">₹{(() => {
                                  const price = parseFloat(room.price_per_night);
                                  return isNaN(price) ? '0.00' : price.toFixed(2);
                                })()}</span>
                                <span className="per-night">per night</span>
                              </div>
              
                              {isUnavailable && (
                                <div className="unavailable-overlay">
                                  <span className="unavailable-text">Not Available</span>
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                      </div>
                      {validationErrors.room_type && (
                        <div className="invalid-feedback">{validationErrors.room_type}</div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="form-group">
                  <label>Special Requests</label>
                  <textarea
                    value={bookingData.special_requests}
                    onChange={(e) => handleInputChange(setBookingData, 'special_requests', e.target.value)}
                    className="form-control"
                    rows="3"
                    placeholder="Any special requests or requirements (optional)..."
                    maxLength="500"
                  />
                </div>

                <div className="step-actions">
                  <button className="btn btn-primary" onClick={handleNext}>
                    Next: Guest Information
                  </button>
                </div>
              </div>
            )}


            {currentStep === 2 && (
              <div className="booking-step">
                <h3>Guest Information</h3>
                {error && (
                  <div className="alert alert-danger mb-4">
                    <strong>Error:</strong> {error}
                  </div>
                )}
                <div className="row">
                  <div className="col-md-6">
                    <div className="form-group">
                      <label>First Name *</label>
                      <input
                        type="text"
                        value={bookingData.guest_first_name}
                        onChange={(e) => handleInputChange(setBookingData, 'guest_first_name', e.target.value)}
                        className={`form-control ${validationErrors.guest_first_name ? 'is-invalid' : ''}`}
                        placeholder="Enter your first name"
                        maxLength="50"
                        autoComplete="given-name"
                      />
                      {validationErrors.guest_first_name && (
                        <div className="invalid-feedback">{validationErrors.guest_first_name}</div>
                      )}
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="form-group">
                      <label>Last Name *</label>
                      <input
                        type="text"
                        value={bookingData.guest_last_name}
                        onChange={(e) => handleInputChange(setBookingData, 'guest_last_name', e.target.value)}
                        className={`form-control ${validationErrors.guest_last_name ? 'is-invalid' : ''}`}
                        placeholder="Enter your last name"
                        maxLength="50"
                        autoComplete="family-name"
                      />
                      {validationErrors.guest_last_name && (
                        <div className="invalid-feedback">{validationErrors.guest_last_name}</div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="row">
                  <div className="col-md-6">
                    <div className="form-group">
                      <label>Email *</label>
                      <input
                        type="email"
                        value={bookingData.guest_email}
                        onChange={(e) => handleInputChange(setBookingData, 'guest_email', e.target.value)}
                        className={`form-control ${validationErrors.guest_email ? 'is-invalid' : ''}`}
                        placeholder="Enter your email address"
                        autoComplete="email"
                      />
                      {validationErrors.guest_email && (
                        <div className="invalid-feedback">{validationErrors.guest_email}</div>
                      )}
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="form-group">
                      <label>Phone Number *</label>
                      <input
                        type="tel"
                        value={bookingData.guest_phone}
                        onChange={(e) => handleInputChange(setBookingData, 'guest_phone', formatPhoneNumber(e.target.value))}
                        className={`form-control ${validationErrors.guest_phone ? 'is-invalid' : ''}`}
                        placeholder="Enter 10-digit phone number"
                        autoComplete="tel"
                        maxLength="10"
                        pattern="[0-9]{10}"
                        inputMode="numeric"
                      />
                      {validationErrors.guest_phone && (
                        <div className="invalid-feedback">{validationErrors.guest_phone}</div>
                      )}
                     
                    </div>
                  </div>
                </div>

                <div className="form-group">
                  <label>Address *</label>
                  <input
                    type="text"
                    value={bookingData.guest_address}
                    onChange={(e) => handleInputChange(setBookingData, 'guest_address', e.target.value)}
                    className={`form-control ${validationErrors.guest_address ? 'is-invalid' : ''}`}
                    placeholder="Enter your complete address"
                    autoComplete="street-address"
                    maxLength="200"
                  />
                  {validationErrors.guest_address && (
                    <div className="invalid-feedback">{validationErrors.guest_address}</div>
                  )}
                </div>

                <div className="row">
                  <div className="col-md-4">
                    <div className="form-group">
                      <label>City *</label>
                      <input
                        type="text"
                        value={bookingData.guest_city}
                        onChange={(e) => handleInputChange(setBookingData, 'guest_city', e.target.value)}
                        className={`form-control ${validationErrors.guest_city ? 'is-invalid' : ''}`}
                        placeholder="Enter your city"
                        autoComplete="address-level2"
                        maxLength="100"
                      />
                      {validationErrors.guest_city && (
                        <div className="invalid-feedback">{validationErrors.guest_city}</div>
                      )}
                    </div>
                  </div>
                  <div className="col-md-4">
                    <div className="form-group">
                      <label>Country *</label>
                      <input
                        type="text"
                        value={bookingData.guest_country}
                        onChange={(e) => handleInputChange(setBookingData, 'guest_country', e.target.value)}
                        className={`form-control ${validationErrors.guest_country ? 'is-invalid' : ''}`}
                        placeholder="Enter your country"
                        autoComplete="country-name"
                        maxLength="100"
                      />
                      {validationErrors.guest_country && (
                        <div className="invalid-feedback">{validationErrors.guest_country}</div>
                      )}
                    </div>
                  </div>
                  <div className="col-md-4">
                    <div className="form-group">
                      <label>Postal Code</label>
                      <input
                        type="text"
                        value={bookingData.guest_postal_code}
                        onChange={(e) => handleInputChange(setBookingData, 'guest_postal_code', e.target.value)}
                        className="form-control"
                        placeholder="Enter postal code (optional)"
                        autoComplete="postal-code"
                        maxLength="10"
                      />
                    </div>
                  </div>
                </div>

                <div className="step-actions">
                  <button className="btn btn-secondary" onClick={handleBack}>
                    Back
                  </button>
                  <button className="btn btn-primary" onClick={handleNext}>
                    Next: Payment
                  </button>
                </div>
              </div>
            )}


            {currentStep === 3 && (
  <div className="booking-step">
    <h3>Payment Information</h3>
    {error && (
      <div className="alert alert-danger mb-4">
        <strong>Error:</strong> {error}
      </div>
    )}
    
    {/* UPI Payment Option */}
    <div className="upi-payment-section mb-4">
      <div className="alert alert-info">
        <div className="d-flex align-items-center">
          <span className="me-2">📱</span>
          <div>
            <strong>UPI Payment Option</strong>
            <div className="small">Pay using UPI apps (Google Pay, PhonePe, Paytm, etc.)</div>
          </div>
        </div>
      </div>
      <div className="row g-3">
        <div className="col-md-12">
          <div className="form-group">
            <label>UPI ID</label>
            <input
              type="text"
              className="form-control"
              value="dhruv@sbi"
              disabled
            />
            <small className="text-muted">Use this UPI ID to complete your payment</small>
          </div>
        </div>
      </div>
    </div>

    {/* UPI Payment Section */}
    {bookingData.payment_method === 'upi' && (
      <div className="upi-payment-section mb-4">
        <div className="alert alert-info">
          <div className="d-flex align-items-center">
           
            <div>
              <strong>UPI Payment</strong>
              <div className="small">Complete your payment using any UPI app (Google Pay, PhonePe, Paytm, etc.)</div>
            </div>
          </div>
        </div>
        <div className="row g-3">
          <div className="col-md-12">
            <div className="form-group">
              <label>UPI ID</label>
              <input
                type="text"
                className="form-control"
                placeholder="username@upi"
                disabled
              />


              <small className="text-muted">UPI ID will be generated after booking confirmation</small>
            </div>
          </div>
        </div>
      </div>
    )}

    {/* Card Payment Section */}
    <div className="card-payment-section">
      <div className="row g-3">
        <div className="col-md-12">
          <div className="form-group">
            <label>
              <FaCreditCard className="me-2" />
              Card Number *
            </label>
            <input
              type="text"
              value={bookingData.card_number}
              onChange={(e) => handleInputChange(setBookingData, 'card_number', formatCardNumber(e.target.value))}
              className={`form-control ${validationErrors.card_number ? 'is-invalid' : ''}`}
              placeholder="1234 5678 9012 3456"
              maxLength="19"
              autoComplete="off"
              spellCheck="false"
            />
            {validationErrors.card_number && (
              <div className="invalid-feedback">{validationErrors.card_number}</div>
            )}
          </div>
        </div>
        <div className="col-md-12">
          <div className="form-group">
            <label>
              <FaUser className="me-2" />
              Card Holder Name *
            </label>
            <input
              type="text"
              value={bookingData.card_holder_name}
              onChange={(e) => handleInputChange(setBookingData, 'card_holder_name', e.target.value)}
              className={`form-control ${validationErrors.card_holder_name ? 'is-invalid' : ''}`}
              placeholder="Rahul Kumar"
              autoComplete="cc-name"
            />
            {validationErrors.card_holder_name && (
              <div className="invalid-feedback">{validationErrors.card_holder_name}</div>
            )}
          </div>
        </div>
        <div className="col-md-6">
          <div className="form-group">
            <label>Expiry Date *</label>
            <input
              type="text"
              value={bookingData.card_expiry}
              onChange={(e) => handleInputChange(setBookingData, 'card_expiry', formatExpiryDate(e.target.value))}
              className={`form-control ${validationErrors.card_expiry ? 'is-invalid' : ''}`}
              placeholder="MM/YY"
              maxLength="5"
              autoComplete="cc-exp"
            />
            {validationErrors.card_expiry && (
              <div className="invalid-feedback">{validationErrors.card_expiry}</div>
            )}
          </div>
        </div>
        <div className="col-md-6">
          <div className="form-group">
            <label>
              <FaLock className="me-2" />
              CVV *
            </label>
            <input
              type="text"
              value={bookingData.card_cvv}
              onChange={(e) => handleInputChange(setBookingData, 'card_cvv', formatCVV(e.target.value))}
              className={`form-control ${validationErrors.card_cvv ? 'is-invalid' : ''}`}
              placeholder="123"
              maxLength="3"
              autoComplete="cc-csc"
            />
            {validationErrors.card_cvv && (
              <div className="invalid-feedback">{validationErrors.card_cvv}</div>
            )}
          </div>
        </div>
      </div>
    </div>

    <div className="step-actions">
      <button className="btn btn-secondary" onClick={handleBack}>
        Back
      </button>
      <button className="btn btn-primary" onClick={handleNext}>
        Next: Confirmation
      </button>
    </div>
  </div>
)}

            {currentStep === 4 && (
              <div className="booking-step">
                <div className="confirmation-header">
                  <h3>Review Your Booking</h3>
                  <p>Please review all details before confirming</p>
                </div>

                <div className="confirmation-details">
  
                  <div className="summary-section">
                    <h4>Hotel: {hotel.name}</h4>
                    <p><FaMapMarkerAlt /> {hotel.city}, {hotel.country}</p>
                  </div>

                  
                  <div className="summary-section">
                    <h4>Booking Details</h4>
                    <div className="summary-item">
                      <span>Check-in:</span>
                      <span>{new Date(bookingData.check_in).toLocaleDateString('en-GB')}</span>
                    </div>
                    <div className="summary-item">
                      <span>Check-out:</span>
                      <span>{new Date(bookingData.check_out).toLocaleDateString('en-GB')}</span>
                    </div>
                    <div className="summary-item">
                      <span>Guests:</span>
                      <span>{bookingData.guests}</span>
                    </div>
                    <div className="summary-item">
                      <span>Room Type:</span>
                      <span>{bookingData.room_type}</span>
                    </div>
                  </div>

                  
                  <div className="summary-section">
                    <h4>Guest Information</h4>
                    <div className="summary-item">
                      <span>Name:</span>
                      <span>{bookingData.guest_first_name} {bookingData.guest_last_name}</span>
                    </div>
                    <div className="summary-item">
                      <span>Email:</span>
                      <span>{bookingData.guest_email}</span>
                    </div>
                    <div className="summary-item">
                      <span>Phone:</span>
                      <span>{bookingData.guest_phone}</span>
                    </div>
                    <div className="summary-item">
                      <span>Address:</span>
                      <span>{bookingData.guest_address}, {bookingData.guest_city}, {bookingData.guest_country}</span>
                    </div>
                  </div>

                  
                  <div className="summary-section">
                    <h4>Payment Information</h4>
                    <div className="summary-item">
                      <span>Card Holder:</span>
                      <span>{bookingData.card_holder_name}</span>
                    </div>
                    <div className="summary-item">
                      <span>Card Number:</span>
                      <span>**** **** **** {bookingData.card_number.slice(-4)}</span>
                    </div>
                    <div className="summary-item">
                      <span>Expiry:</span>
                      <span>{bookingData.card_expiry}</span>
                    </div>
                  </div>


                  <div className="step-actions">
                    <button className="btn btn-secondary" onClick={handleBack}>
                      Back
                    </button>
                    <button 
                      className="btn btn-success" 
                      onClick={handleConfirmBooking}
                      disabled={submitting}
                    >
                      {submitting ? (
                        'Processing...'
                      ) : (
                        <>
                          <FaCheck /> Confirm Booking
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>


        </div>
      </div>
    </div>
  );
};

export default Booking;
