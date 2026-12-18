
import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  registerUser,
  verifyEmail,
  resendOTP,
} from '../services/authService'

function Register() {
  const navigate = useNavigate()
  const location = useLocation()

  const [formData, setFormData] = useState({
  name: '',
  email: location.state?.email || '',
  password: '',
  role: '',
})

  const [otp, setOtp] = useState('')
  const [step, setStep] = useState(
  location.state?.resumeVerification ? 'verify' : 'register'
)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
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
    setMessage('')
    setLoading(true)

    try {
      const data = await registerUser(formData)

      setStep('verify')
      setMessage(data.message)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleVerify = async (e) => {
    e.preventDefault()
    setError('')
    setMessage('')
    setLoading(true)

    try {
      const data = await verifyEmail({
        email: formData.email,
        otp,
      })

      setMessage(data.message)

      setTimeout(() => {
        navigate('/login', {
          state: { email: formData.email },
        })
      }, 1500)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleResendOTP = async () => {
    setError('')
    setMessage('')
    setLoading(true)

    try {
      const data = await resendOTP(formData.email)
      setMessage(data.message)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="auth-page">
      <div className="auth-card">

        {step === 'register' ? (
          <>
            <h1>Create Your Account</h1>
            <p>Join the ShareBite community.</p>

            <form onSubmit={handleSubmit}>
              <label>Full Name</label>
              <input
                type="text"
                name="name"
                placeholder="Enter your name"
                value={formData.name}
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

              <label>Password</label>
              <input
                type="password"
                name="password"
                placeholder="Create a password (minimum 8 characters)"
                value={formData.password}
                onChange={handleChange}
                minLength={8}
                required
              />

              <label>Account Type</label>
              <select
                name="role"
                value={formData.role}
                onChange={handleChange}
                required
              >
                <option value="" disabled>
                  Select account type
                </option>
                <option value="donor">Food Donor / Seller</option>
                <option value="ngo">
                  NGO / Food Recovery Organization
                </option>
                <option value="buyer">Consumer / Buyer</option>
              </select>

              {error && <p className="error-message">{error}</p>}

              <button type="submit" disabled={loading}>
                {loading ? 'Creating Account...' : 'Create Account'}
              </button>
            </form>

            <p>
              Already registered? <Link to="/login">Login</Link>
            </p>
          </>
        ) : (
          <>
            <h1>Verify Your Email</h1>
            <p>
  Enter the six-digit verification code sent to your email.
  If you haven't received it, you can request a new one below.
</p>

            <strong>{formData.email}</strong>

            <form onSubmit={handleVerify}>
              <label>Verification Code</label>
              <input
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                placeholder="Enter 6-digit OTP"
                value={otp}
                onChange={(e) =>
                  setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))
                }
                maxLength={6}
                required
              />

              {error && <p className="error-message">{error}</p>}
              {message && <p className="success-message">{message}</p>}

              <button
                type="submit"
                disabled={loading || otp.length !== 6}
              >
                {loading ? 'Verifying...' : 'Verify Email'}
              </button>
            </form>

            <button
              type="button"
              className="secondary-button"
              onClick={handleResendOTP}
              disabled={loading}
            >
              Resend OTP
            </button>

            <p>
              Wrong email?{' '}
              <button
                type="button"
                className="text-button"
                onClick={() => {
                  setStep('register')
                  setOtp('')
                  setError('')
                  setMessage('')
                }}
              >
                Go Back
              </button>
            </p>
          </>
        )}

      </div>
    </section>
  )
}

export default Register
