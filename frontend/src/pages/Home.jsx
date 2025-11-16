import './Home.css';
import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import mainbackground from '../assets/mainbackground.jpg'
import mumbaiImg from '../assets/mumbai.jpg'
import delhiImg from '../assets/delhi.jpg'
import bangaloreImg from '../assets/bangalore.jpg'
import chennaiImg from '../assets/chennai.jpg'

function Home() {
  const { isAuthenticated } = useAuth();

  return (
    <div>
      <div className="hero-section">
        <div className="container">
          <div className="main">
            <img src={mainbackground} alt="" className='main-img' />
            <div className="main-text">
              <h3>Book your stay with BookEase</h3>
              <p>Discover India's finest hotels — from luxury palaces to cozy homestays, we've got your perfect stay covered.</p>
              <Link to="/hotels" className="cta-button">Explore Hotels</Link>
            </div>
          </div>
        </div>
      </div>

      <div className="stats-section">
        <div className="container">
          <div className="stats-grid">
            <div className="stat-item">
              <div className="stat-number">500+</div>
              <div className="stat-label">Hotels</div>
            </div>
            <div className="stat-item">
              <div className="stat-number">50+</div>
              <div className="stat-label">Cities</div>
            </div>
            <div className="stat-item">
              <div className="stat-number">10K+</div>
              <div className="stat-label">Happy Guests</div>
            </div>
            <div className="stat-item">
              <div className="stat-number">24/7</div>
              <div className="stat-label">Support</div>
            </div>
          </div>
        </div>
      </div>

      <div className="destinations-section">
        <div className="container">
          <div className="section-header">
            <h2>Popular Destinations</h2>
            <p>Explore India's most sought-after destinations</p>
          </div>
          <div className="destinations-grid">
            <Link to="/hotels" className="destination-card">
              <div className="destination-image" style={{backgroundImage: `linear-gradient(rgba(0,0,0,0.3), rgba(0,0,0,0.3)), url(${mumbaiImg})`}}></div>
              <div className="destination-content">
                <h3>Mumbai</h3>
                <p>The City of Dreams</p>
                <span className="hotel-count">120+ Hotels</span>
              </div>
            </Link>
            <Link to="/hotels" className="destination-card">
              <div className="destination-image" style={{backgroundImage: `linear-gradient(rgba(0,0,0,0.3), rgba(0,0,0,0.3)), url(${delhiImg})`}}></div>
              <div className="destination-content">
                <h3>Delhi</h3>
                <p>Heart of India</p>
                <span className="hotel-count">150+ Hotels</span>
              </div>
            </Link>
            <Link to="/hotels" className="destination-card">
              <div className="destination-image" style={{backgroundImage: `linear-gradient(rgba(0,0,0,0.3), rgba(0,0,0,0.3)), url(${bangaloreImg})`}}></div>
              <div className="destination-content">
                <h3>Bangalore</h3>
                <p>Garden City</p>
                <span className="hotel-count">90+ Hotels</span>
              </div>
            </Link>
            <Link to="/hotels" className="destination-card">
              <div className="destination-image" style={{backgroundImage: `linear-gradient(rgba(0,0,0,0.3), rgba(0,0,0,0.3)), url(${chennaiImg})`}}></div>
              <div className="destination-content">
                <h3>Chennai</h3>
                <p>Gateway to South</p>
                <span className="hotel-count">80+ Hotels</span>
              </div>
            </Link>
          </div>
        </div>
      </div>

      <div className="testimonials-section">
        <div className="container">
          <div className="section-header">
            <h2>What Our Guests Say</h2>
            <p>Real experiences from satisfied customers</p>
          </div>
          <div className="testimonials-grid">
            <div className="testimonial-card">
              <div className="testimonial-content">
                <p>"Amazing experience! Found the perfect hotel in Mumbai at a great price. The booking process was seamless."</p>
              </div>
              <div className="testimonial-author">
                <div className="author-avatar">R</div>
                <div className="author-info">
                  <h4>Rahul Sharma</h4>
                  <span>Business Traveler</span>
                </div>
              </div>
            </div>
            <div className="testimonial-card">
              <div className="testimonial-content">
                <p>"BookEase made our family vacation to Delhi so much easier. Great selection of family-friendly hotels."</p>
              </div>
              <div className="testimonial-author">
                <div className="author-avatar">P</div>
                <div className="author-info">
                  <h4>Priya Patel</h4>
                  <span>Family Traveler</span>
                </div>
              </div>
            </div>
            <div className="testimonial-card">
              <div className="testimonial-content">
                <p>"The customer support is exceptional. They helped me modify my booking when my plans changed."</p>
              </div>
              <div className="testimonial-author">
                <div className="author-avatar">A</div>
                <div className="author-info">
                  <h4>Arjun Mehta</h4>
                  <span>Frequent Traveler</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="cta-section">
        <div className="container">
          <div className="cta-content">
            <h2>Ready to Start Your Journey?</h2>
            <p>Join thousands of satisfied travelers who trust BookEase for their accommodation needs</p>
            <div className="cta-buttons">
              <Link to="/hotels" className="cta-primary">Browse Hotels</Link>
              {!isAuthenticated && (
                <Link to="/signup" className="cta-secondary">Sign Up Now</Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Home