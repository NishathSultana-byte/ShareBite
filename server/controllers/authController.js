
const User = require('../models/User')
const jwt = require('jsonwebtoken')
const crypto = require('crypto')
const sendVerificationEmail = require('../services/emailService')

// OTP settings
const OTP_EXPIRY_MINUTES = 10
const OTP_RESEND_COOLDOWN_SECONDS = 60
const MAX_OTP_ATTEMPTS = 5

// Generate authentication token
const generateToken = (user) => {
  return jwt.sign(
    {
      id: user._id,
      roles: user.roles,
    },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  )
}

// Generate a secure six-digit OTP
const generateOTP = () => {
  return crypto.randomInt(100000, 1000000).toString()
}

// Hash OTP before storing it
const hashOTP = (otp) => {
  return crypto.createHash('sha256').update(otp).digest('hex')
}

// Safely compare OTP hashes
const compareOTP = (enteredOTP, storedHash) => {
  const enteredHash = Buffer.from(hashOTP(enteredOTP), 'hex')
  const savedHash = Buffer.from(storedHash, 'hex')

  return (
    enteredHash.length === savedHash.length &&
    crypto.timingSafeEqual(enteredHash, savedHash)
  )
}

// Send and store a new verification OTP
const createAndSendOTP = async (user) => {
  const otp = generateOTP()

  user.emailVerificationOTP = hashOTP(otp)
  user.emailVerificationExpires = new Date(
    Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000
  )
  user.emailVerificationAttempts = 0
  user.emailVerificationLastSentAt = new Date()

  await user.save()

  await sendVerificationEmail(user.email, otp)
}

// Register a new user
const registerUser = async (req, res) => {
  try {
    const { name, email, password, role } = req.body

    if (!name || !email || !password || !role) {
      return res.status(400).json({
        message: 'Please provide all required fields.',
      })
    }

    if (typeof name !== 'string' ||
        typeof email !== 'string' ||
        typeof password !== 'string' ||
        typeof role !== 'string') {
      return res.status(400).json({
        message: 'Invalid registration details.',
      })
    }

    if (password.length < 8) {
      return res.status(400).json({
        message: 'Password must contain at least 8 characters.',
      })
    }

    const normalizedEmail = email.trim().toLowerCase()

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

    if (!emailPattern.test(normalizedEmail)) {
      return res.status(400).json({
        message: 'Please provide a valid email address.',
      })
    }

    const validRoles = {
      donor: 'DONOR_SELLER',
      ngo: 'NGO',
      buyer: 'BUYER',
    }

    const selectedRole = validRoles[role.toLowerCase()]

    if (!selectedRole) {
      return res.status(400).json({
        message: 'Invalid account type.',
      })
    }

    const existingUser = await User.findOne({
      email: normalizedEmail,
    })

    if (existingUser) {
      return res.status(409).json({
        message: existingUser.isEmailVerified
          ? 'An account with this email already exists.'
          : 'An unverified account already exists. Please request a new OTP.',
      })
    }

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password,
      roles: [selectedRole],
      verificationStatus:
        selectedRole === 'NGO' ? 'PENDING' : 'NOT_REQUIRED',
      isEmailVerified: false,
    })

    await createAndSendOTP(user)

    return res.status(201).json({
      message: 'Account created. Please check your email for the verification code.',
      email: user.email,
      requiresEmailVerification: true,
    })
  } catch (error) {
    console.error('Registration error:', error.message)

    return res.status(500).json({
      message: 'Unable to complete registration or send verification email.',
    })
  }
}

// Verify email using OTP
const verifyEmail = async (req, res) => {
  try {
    const { email, otp } = req.body

    if (
      typeof email !== 'string' ||
      typeof otp !== 'string' ||
      !/^\d{6}$/.test(otp)
    ) {
      return res.status(400).json({
        message: 'Please provide a valid email and six-digit OTP.',
      })
    }

    const user = await User.findOne({
      email: email.trim().toLowerCase(),
    }).select(
      '+emailVerificationOTP +emailVerificationExpires'
    )

    if (!user) {
      return res.status(400).json({
        message: 'Invalid verification request.',
      })
    }

    if (user.isEmailVerified) {
      return res.status(200).json({
        message: 'Email is already verified. You can log in.',
      })
    }

    if (user.emailVerificationAttempts >= MAX_OTP_ATTEMPTS) {
      return res.status(429).json({
        message: 'Maximum verification attempts reached. Request a new OTP.',
      })
    }

    if (
      !user.emailVerificationOTP ||
      !user.emailVerificationExpires ||
      user.emailVerificationExpires.getTime() <= Date.now()
    ) {
      return res.status(400).json({
        message: 'OTP has expired. Please request a new one.',
      })
    }

    user.emailVerificationAttempts += 1

    if (!compareOTP(otp, user.emailVerificationOTP)) {
      await user.save()

      return res.status(400).json({
        message: 'Incorrect OTP. Please try again.',
        remainingAttempts:
          MAX_OTP_ATTEMPTS - user.emailVerificationAttempts,
      })
    }

    user.isEmailVerified = true
    user.emailVerificationOTP = undefined
    user.emailVerificationExpires = undefined
    user.emailVerificationAttempts = 0
    user.emailVerificationLastSentAt = undefined

    await user.save()

    return res.status(200).json({
      message: 'Email verified successfully! You can now log in.',
    })
  } catch (error) {
    console.error('Email verification error:', error.message)

    return res.status(500).json({
      message: 'Unable to verify email.',
    })
  }
}

// Resend verification OTP
const resendOTP = async (req, res) => {
  try {
    const { email } = req.body

    if (typeof email !== 'string' || !email.trim()) {
      return res.status(400).json({
        message: 'Please provide your email address.',
      })
    }

    const user = await User.findOne({
      email: email.trim().toLowerCase(),
    }).select(
      '+emailVerificationOTP +emailVerificationExpires +emailVerificationLastSentAt'
    )

    if (!user) {
      return res.status(404).json({
        message: 'Account not found.',
      })
    }

    if (user.isEmailVerified) {
      return res.status(400).json({
        message: 'This email is already verified.',
      })
    }

    if (
      user.emailVerificationLastSentAt &&
      Date.now() - user.emailVerificationLastSentAt.getTime() <
        OTP_RESEND_COOLDOWN_SECONDS * 1000
    ) {
      return res.status(429).json({
        message: 'Please wait 60 seconds before requesting another OTP.',
      })
    }

    await createAndSendOTP(user)

    return res.status(200).json({
      message: 'A new verification code has been sent to your email.',
    })
  } catch (error) {
    console.error('OTP resend error:', error.message)

    return res.status(500).json({
      message: 'Unable to resend verification code.',
    })
  }
}

// Login an existing user
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body

    if (!email || !password) {
      return res.status(400).json({
        message: 'Please provide email and password.',
      })
    }

    const user = await User.findOne({
      email: email.trim().toLowerCase(),
    })

    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({
        message: 'Invalid email or password.',
      })
    }

    if (!user.isEmailVerified) {
      return res.status(403).json({
        message: 'Please verify your email before logging in.',
        requiresEmailVerification: true,
      })
    }

    const token = generateToken(user)

    return res.status(200).json({
      message: 'Login successful!',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        roles: user.roles,
        verificationStatus: user.verificationStatus,
        isEmailVerified: user.isEmailVerified,
      },
    })
  } catch (error) {
    console.error('Login error:', error.message)

    return res.status(500).json({
      message: 'Unable to login.',
    })
  }
}

module.exports = {
  registerUser,
  verifyEmail,
  resendOTP,
  loginUser,
}
