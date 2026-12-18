
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { loginUser } from '../services/authService'
import { useAuth } from '../context/AuthContext'

function Login() {
  const navigate = useNavigate()
  const { saveAuth } = useAuth()

  const [formData, setFormData] = useState({
    email: '',
    password: '',
  })

  const [error, setError] = useState('')
  const [requiresVerification, setRequiresVerification] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setRequiresVerification(false)
    setLoading(true)

    try {
      const data = await loginUser(formData)

      saveAuth(data)
      navigate('/')
    } catch (err) {
      setError(err.message)

      if (err.requiresEmailVerification) {
        setRequiresVerification(true)
      }
    } finally {
      setLoading(false)
    }
  }

  const handleVerifyEmail = () => {
    navigate('/register', {
      state: {
        email: formData.email,
        resumeVerification: true,
      },
    })
  }

  return (
    <section className="auth-page">
      <div className="auth-card">
        <h1>Welcome Back!</h1>
        <p>Login to continue with ShareBite.</p>

        <form onSubmit={handleSubmit}>
          <label>Email Address</label>
          <input
            type="email"
            name="email"
            placeholder="Enter your email"
            value={formData.email}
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

          {error && <p className="error-message">{error}</p>}

          {requiresVerification && (
            <button
              type="button"
              className="secondary-button"
              onClick={handleVerifyEmail}
            >
              Verify Email Address
            </button>
          )}

          <button type="submit" disabled={loading}>
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>

        <p>
          Don't have an account? <Link to="/register">Register</Link>
        </p>
      </div>
    </section>
  )
}

export default Login
