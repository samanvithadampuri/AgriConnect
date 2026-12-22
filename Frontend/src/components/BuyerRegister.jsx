
import React, { useState } from 'react';

function BuyerRegister({ onBack, onLogin }) {

  const [formData, setFormData] = useState({
    name: '',
    mobile: '',
    email: '',
    address: '',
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
        'http://localhost:5000/api/auth/register/buyer',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            ...formData,
            location: formData.address
          })
        }
      );

      const data = await response.json();

      if (response.ok) {
        alert('Buyer registered successfully!');

        setFormData({
          name: '',
          mobile: '',
          email: '',
          address: '',
          password: ''
        });
      } else {
        alert(data.message || 'Buyer registration failed');
      }

    } catch (error) {
      console.error('Buyer Registration Error:', error);
      alert('Unable to connect to the server.');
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

        <h2>🛒 Buyer Registration</h2>

        <p>
          Join AgriConnect and buy fresh products directly!
        </p>

        <form onSubmit={handleSubmit}>

          <label>Full Name</label>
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

          <label>Delivery Address</label>
          <textarea
            name="address"
            placeholder="Enter your complete delivery address"
            value={formData.address}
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

        <p className="login-register-text">
          Already have an account?
        </p>

        <button
          type="button"
          className="login-register-btn"
          onClick={onLogin}
        >
          Login Now
        </button>

      </div>
    </div>
  );
}

export default BuyerRegister;
