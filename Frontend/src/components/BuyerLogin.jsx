
import { useState } from 'react'

function BuyerLogin({ onBack, onRegister, onLogin }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()

    setMessage('')
    setLoading(true)

    try {
      const response = await fetch(
        'http://localhost:5000/api/auth/login/buyer',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            email: email.trim(),
            password
          })
        }
      )

      const data = await response.json()

      if (!response.ok) {
        setMessage(data.message || 'Buyer login failed')
        return
      }

      sessionStorage.setItem(
        'buyer',
        JSON.stringify(data.buyer)
      )

      setMessage('Buyer login successful! Welcome to AgriConnect.')

      setPassword('')

      onLogin(data.buyer)

    } catch (error) {
      console.error('Buyer login error:', error)

      setMessage(
        'Unable to connect to the server. Please try again.'
      )

    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="register-container">
      <div className="register-card">

        <h2>🛒 Buyer Login</h2>

        <p>Welcome back to AgriConnect!</p>

        <form onSubmit={handleSubmit}>

          <input
            type="email"
            placeholder="Enter your registered email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />

          <input
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />

          <button type="submit" disabled={loading}>
            {loading ? 'Logging in...' : 'Login'}
          </button>

        </form>

        {message && (
          <p style={{ marginTop: '15px' }}>
            {message}
          </p>
        )}

        <p>
          Don't have an account?{' '}
          <button
            type="button"
            className="secondary-btn"
            onClick={onRegister}
          >
            Register Now
          </button>
        </p>

        <button
          type="button"
          className="back-btn"
          onClick={onBack}
        >
          ← Back to Home
        </button>

      </div>
    </div>
  )
}

export default BuyerLogin
