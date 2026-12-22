
import React, { useState } from 'react';

function FarmerRegister({ onBack }) {
  const [formData, setFormData] = useState({
    name: '',
    mobile: '',
    email: '',
    location: '',
    password: ''
  });

  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch(
        'http://localhost:5000/api/auth/register/farmer',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(formData)
        }
      );

      const data = await response.json();

      if (response.ok) {
        alert('Farmer registered successfully!');

        setFormData({
          name: '',
          mobile: '',
          email: '',
          location: '',
          password: ''
        });
      } else {
        alert(data.message || 'Registration failed');
      }

    } catch (error) {
      console.error('Registration Error:', error);
      alert('Unable to connect to the server. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-container">
      <div className="register-card">

        <button
          type="button"
          onClick={onBack}
          className="back-button"
        >
          ← Back to Home
        </button>

        <h2>🌱 Farmer Registration</h2>
        <p>Join AgriConnect and sell your products directly!</p>

        <form onSubmit={handleSubmit}>

          <label>Farmer Name</label>
          <input
            type="text"
            name="name"
            placeholder="Enter your full name"
            value={formData.name}
            onChange={handleChange}
            required
          />

          <label>Mobile Number</label>
          <input
            type="tel"
            name="mobile"
            placeholder="Enter your mobile number"
            pattern="[0-9]{10}"
            maxLength="10"
            value={formData.mobile}
            onChange={handleChange}
            required
          />

          <label>Email Address</label>
          <input
            type="email"
            name="email"
            placeholder="Enter your email"
            value={formData.email}
            onChange={handleChange}
            required
          />

          <label>Village / Location</label>
          <input
            type="text"
            name="location"
            placeholder="Enter your village or city"
            value={formData.location}
            onChange={handleChange}
            required
          />

          <label>Password</label>
          <input
            type="password"
            name="password"
            placeholder="Create a password"
            value={formData.password}
            onChange={handleChange}
            minLength="6"
            required
          />

          <button type="submit" disabled={loading}>
            {loading ? 'Registering...' : 'Register Now'}
          </button>

        </form>
      </div>
    </div>
  );
}

export default FarmerRegister;
