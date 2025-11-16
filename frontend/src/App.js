import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import './App.css';


import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';


import Home from './pages/Home';
import Hotels from './pages/Hotels';
import About from './pages/About';
import Contact from './pages/Contact';
import HotelDetail from './components/HotelDetail';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Booking from './pages/Booking';
import BookingConfirmation from './pages/BookingConfirmation';
import UserBookings from './pages/UserBookings';


import { AuthProvider } from './contexts/AuthContext';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="App">
          <Layout>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/hotels" element={<Hotels />} />
              <Route path="/about" element={<About />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/hotel/:id" element={<HotelDetail />} />
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />
              <Route path="/booking/:hotelId" element={
                <ProtectedRoute>
                  <Booking />
                </ProtectedRoute>
              } />
              <Route path="/booking-confirmation/:bookingId" element={
                <ProtectedRoute>
                  <BookingConfirmation />
                </ProtectedRoute>
              } />
              <Route path="/my-bookings" element={
                <ProtectedRoute>
                  <UserBookings />
                </ProtectedRoute>
              } />
            </Routes>
          </Layout>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
