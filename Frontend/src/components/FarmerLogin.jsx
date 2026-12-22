
import React, { useState } from 'react';

function FarmerLogin({ onBack, onRegister, onLoginSuccess }) {

  const [formData, setFormData] = useState({
    mobile: '',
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
        'http://localhost:5000/api/auth/login/farmer',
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
        alert('Welcome back, ' + data.farmer.name + '!');

        if (onLoginSuccess) {
          onLoginSuccess(data.farmer);
        }
      } else {
        alert(data.message || 'Login failed');
      }

    } catch (error) {
      console.error('Login Error:', error);
      alert('Unable to connect to server.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-container">

      <div className="register-card">

        <button
          type="button"
          className="back-button"
          onClick={onBack}
        >
          ← Back to Home
        </button>

        <h2>🌱 Farmer Login</h2>

        <p>Welcome back to AgriConnect!</p>

        <form onSubmit={handleSubmit}>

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

          <label>Password</label>

          <input
            type="password"
            name="password"
            placeholder="Enter your password"
            value={formData.password}
            onChange={handleChange}
            required
          />

          <button type="submit" disabled={loading}>
            {loading ? 'Logging in...' : 'Login'}
          </button>

        </form>

        <p className="login-register-text">
          Don't have an account?
        </p>

        <button
          type="button"
          className="login-register-btn"
          onClick={onRegister}
        >
          Register Now
        </button>

      </div>

    </div>
  );
}

export default FarmerLogin;
