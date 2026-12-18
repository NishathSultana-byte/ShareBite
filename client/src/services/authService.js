
const API_URL = 'http://localhost:5000/api/auth'

// Register a new user
export const registerUser = async (userData) => {
  const response = await fetch(`${API_URL}/register`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(userData),
  })

  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.message || 'Registration failed')
  }

  return data
}

// Verify email using OTP
export const verifyEmail = async (verificationData) => {
  const response = await fetch(`${API_URL}/verify-email`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(verificationData),
  })

  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.message || 'Email verification failed')
  }

  return data
}

// Resend verification OTP
export const resendOTP = async (email) => {
  const response = await fetch(`${API_URL}/resend-otp`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email }),
  })

  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.message || 'Unable to resend OTP')
  }

  return data
}

// Login an existing user
export const loginUser = async (credentials) => {
  const response = await fetch(`${API_URL}/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(credentials),
  })

  const data = await response.json()

  if (!response.ok) {
    const error = new Error(data.message || 'Login failed')
    error.requiresEmailVerification =
      data.requiresEmailVerification || false

    throw error
  }

  return data
}