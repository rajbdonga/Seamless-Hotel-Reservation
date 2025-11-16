import React from 'react';
import './About.css';

const About = () => {
  return (
    <div className="about-page">
      <section className="about-hero">
        <div className="container">
          <div className="row justify-content-center">
            <div className="col-lg-8 text-center">
              <h1 className="about-title">About BookEase</h1>
              <p className="about-subtitle">
                Your trusted partner for seamless hotel reservations across India's diverse landscapes
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="mission-section">
        <div className="container">
          <div className="row justify-content-center">
            <div className="col-lg-8 col-md-10">
              <div className="mission-content text-center">
                <h2>Our Mission</h2>
                <p>
                  At BookEase, we believe that every journey should begin with ease and confidence. 
                  Our mission is to simplify the hotel booking process, connecting travelers with 
                  exceptional accommodations across India through our innovative platform.
                </p>
                <p>
                  We strive to provide a seamless, user-friendly experience that saves you time 
                  and ensures you find the perfect place to stay, whether you're traveling for 
                  business or leisure.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="values-section">
        <div className="container">
          <div className="row justify-content-center">
            <div className="col-lg-8 text-center">
              <h2>Our Values</h2>
              <p className="values-intro">
                These core values guide everything we do at BookEase
              </p>
            </div>
          </div>
          <div className="row mt-5">
            <div className="col-md-4 mb-4">
              <div className="card value-card">
                <div className="card-body text-center">
                  <div className="value-icon">
                    <i className="fas fa-shield-alt"></i>
                  </div>
                  <h5 className="card-title">Trust & Security</h5>
                  <p className="card-text">
                    We prioritize the security of your personal information and ensure 
                    all transactions are protected with industry-standard encryption.
                  </p>
                </div>
              </div>
            </div>
            <div className="col-md-4 mb-4">
              <div className="card value-card">
                <div className="card-body text-center">
                  <div className="value-icon">
                    <i className="fas fa-heart"></i>
                  </div>
                  <h5 className="card-title">Customer First</h5>
                  <p className="card-text">
                    Your satisfaction is our top priority. We're committed to providing 
                    exceptional customer service and support throughout your journey.
                  </p>
                </div>
              </div>
            </div>
            <div className="col-md-4 mb-4">
              <div className="card value-card">
                <div className="card-body text-center">
                  <div className="value-icon">
                    <i className="fas fa-star"></i>
                  </div>
                  <h5 className="card-title">Quality Assurance</h5>
                  <p className="card-text">
                    We carefully curate our hotel partners to ensure you have access 
                    to the best accommodations that meet our high standards.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="features-section">
        <div className="container">
          <div className="row justify-content-center">
            <div className="col-lg-8 text-center">
              <h2>Why Choose BookEase?</h2>
            </div>
          </div>
          <div className="row mt-5">
            <div className="col-lg-3 col-md-6 mb-4">
              <div className="feature-item">
                <div className="feature-icon">
                  <i className="fas fa-search"></i>
                </div>
                <h4>Easy Search</h4>
                <p>Find the perfect hotel with our intuitive search and filter system</p>
              </div>
            </div>
            <div className="col-lg-3 col-md-6 mb-4">
              <div className="feature-item">
                <div className="feature-icon">
                  <i className="fas fa-credit-card"></i>
                </div>
                <h4>Secure Booking</h4>
                <p>Book with confidence using our secure payment processing system</p>
              </div>
            </div>
            <div className="col-lg-3 col-md-6 mb-4">
              <div className="feature-item">
                <div className="feature-icon">
                  <i className="fas fa-mobile-alt"></i>
                </div>
                <h4>Mobile Friendly</h4>
                <p>Book on the go with our responsive mobile-optimized platform</p>
              </div>
            </div>
            <div className="col-lg-3 col-md-6 mb-4">
              <div className="feature-item">
                <div className="feature-icon">
                  <i className="fas fa-headset"></i>
                </div>
                <h4>24/7 Support</h4>
                <p>Get help whenever you need it with our round-the-clock customer support</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="team-section">
        <div className="container">
          <div className="row justify-content-center">
            <div className="col-lg-8 text-center">
              <h2>Our Story</h2>
              <p className="team-intro">
                BookEase was born from a simple idea: hotel booking should be effortless and enjoyable.
              </p>
            </div>
          </div>
          <div className="row mt-5">
            <div className="col-lg-12">
              <div className="story-content">
                <p>
                  Founded in 2024, BookEase emerged from the frustration of complex booking processes 
                  and hidden fees that travelers often encounter. Our team of travel enthusiasts and 
                  technology experts came together to create a platform that puts the user experience first.
                </p>
                <p>
                  Today, we're proud to serve thousands of travelers across India, helping them discover 
                  amazing hotels from the Himalayas to the beaches of Goa, and create unforgettable memories. 
                  Our commitment to innovation and customer satisfaction drives us to continuously improve 
                  our platform and expand our network of partner hotels.
                </p>
                <p>
                  Whether you're planning a business trip to Mumbai, a family vacation to Kerala, 
                  or a romantic getaway to Udaipur, BookEase is here to make your hotel booking 
                  experience as smooth and enjoyable as possible.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>


    </div>
  );
};

export default About;
