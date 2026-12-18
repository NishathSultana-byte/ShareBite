
const express = require('express')

const {
  registerUser,
  loginUser,
  verifyEmail,
  resendOTP,
} = require('../controllers/authController')

const {
  getProfile,
  updateProfile,
  changePassword,
} = require('../controllers/profileController')

const { protect } = require('../middleware/authMiddleware')

const router = express.Router()

// Registration and email verification
router.post('/register', registerUser)
router.post('/verify-email', verifyEmail)
router.post('/resend-otp', resendOTP)

// Login
router.post('/login', loginUser)

// Protected profile routes
router.get('/profile', protect, getProfile)
router.put('/profile', protect, updateProfile)
router.put('/change-password', protect, changePassword)

module.exports = router
