
const express = require('express')

const {
  createListing,
  getListings,
  createReservation,
  getMyReservations,
  getDonorReservations,
  updateReservationStatus,
  createReview,
} = require('../controllers/listingController')

const { protect } = require('../middleware/authMiddleware')

const router = express.Router()

// Public food listings
router.get('/', getListings)

// Create a food listing
router.post('/', protect, createListing)

// Reserve food
router.post('/reserve', protect, createReservation)

// Buyer's reservation history
router.get('/my-reservations', protect, getMyReservations)

// Donor's incoming reservations and listings
router.get('/donor-reservations', protect, getDonorReservations)

// Update reservation status (Confirm, Cancel, Complete)
router.patch(
  '/reservations/:reservationId/status',
  protect,
  updateReservationStatus
)

// Submit a review for a completed reservation
router.post(
  '/reservations/:reservationId/review',
  protect,
  createReview
)

module.exports = router
