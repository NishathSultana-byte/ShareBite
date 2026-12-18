
const mongoose = require('mongoose')
const Listing = require('../models/Listing')
const Reservation = require('../models/Reservation')
const Review = require('../models/Review')

// Helper for returning meaningful HTTP errors
const createHttpError = (message, statusCode) => {
  const error = new Error(message)
  error.statusCode = statusCode
  return error
}

// Create a new food listing
const createListing = async (req, res) => {
  try {
    const {
      title,
      description,
      listingType,
      category,
      quantity,
      unit,
      preparedAt,
      safeUntil,
      pickupBy,
      storageInstructions,
      allergens,
      originalPrice,
      price,
      location,
      imageUrl,
    } = req.body

    if (
      !title ||
      !description ||
      !listingType ||
      !category ||
      !quantity ||
      !unit ||
      !preparedAt ||
      !safeUntil ||
      !pickupBy ||
      !location?.address ||
      !location?.city ||
      !location?.state ||
      !location?.pincode
    ) {
      return res.status(400).json({
        message: 'Please provide all required food and pickup details.',
      })
    }

    if (!['DONATION', 'SALE'].includes(listingType)) {
      return res.status(400).json({
        message: 'Listing type must be DONATION or SALE.',
      })
    }

    if (!req.user.roles.includes('DONOR_SELLER')) {
      return res.status(403).json({
        message: 'Only food donors and sellers can publish listings.',
      })
    }

    if (!Number.isFinite(Number(quantity)) || Number(quantity) <= 0) {
      return res.status(400).json({
        message: 'Quantity must be greater than zero.',
      })
    }

    const preparedDate = new Date(preparedAt)
    const safeDate = new Date(safeUntil)
    const pickupDate = new Date(pickupBy)

    if (
      Number.isNaN(preparedDate.getTime()) ||
      Number.isNaN(safeDate.getTime()) ||
      Number.isNaN(pickupDate.getTime())
    ) {
      return res.status(400).json({
        message: 'Please provide valid food preparation and pickup dates.',
      })
    }

    const now = new Date()

    if (
      preparedDate > now ||
      safeDate <= preparedDate ||
      pickupDate <= now ||
      pickupDate > safeDate
    ) {
      return res.status(400).json({
        message: 'Please check the preparation, safety and pickup deadlines.',
      })
    }

    const original = Number(originalPrice ?? 0)
    const selling = Number(price ?? 0)

    if (
      !Number.isFinite(original) ||
      !Number.isFinite(selling) ||
      original < 0 ||
      selling < 0
    ) {
      return res.status(400).json({
        message: 'Prices must be valid non-negative numbers.',
      })
    }

    if (listingType === 'DONATION' && (original !== 0 || selling !== 0)) {
      return res.status(400).json({
        message: 'Donation listings must be free.',
      })
    }

    if (
      listingType === 'SALE' &&
      (original <= 0 || selling <= 0 || selling >= original)
    ) {
      return res.status(400).json({
        message: 'Sale price must be positive and lower than the original price.',
      })
    }

    const listing = await Listing.create({
      title,
      description,
      listingType,
      category,
      quantity,
      unit,
      preparedAt: preparedDate,
      safeUntil: safeDate,
      pickupBy: pickupDate,
      storageInstructions,
      allergens,
      originalPrice: original,
      price: selling,
      location,
      imageUrl,
      donor: req.user._id,
    })

    return res.status(201).json({
      message: 'Food listing created successfully!',
      listing,
    })
  } catch (error) {
    console.error('Create listing error:', error.message)

    return res.status(500).json({
      message: 'Unable to create food listing.',
    })
  }
}

// Get available food listings

const getListings = async (req, res) => {
  try {
    const { type, city, category } = req.query

    const filter = {
      status: 'ACTIVE',
      quantity: { $gt: 0 },
      safeUntil: { $gt: new Date() },
      pickupBy: { $gt: new Date() },
    }

    if (type) {
      if (!['DONATION', 'SALE'].includes(type)) {
        return res.status(400).json({
          message: 'Invalid listing type.',
        })
      }

      filter.listingType = type
    }

    if (city) {
      filter['location.city'] = new RegExp(
        `^${city.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`,
        'i'
      )
    }

    if (category) {
      filter.category = category
    }

    const listings = await Listing.find(filter)
      .populate('donor', 'name')
      .sort({ createdAt: -1 })

    // Calculate donor ratings
    const donorIds = [
      ...new Set(
        listings
          .map((listing) => listing.donor?._id?.toString())
          .filter(Boolean)
      ),
    ]

    const donorRatings = await Review.aggregate([
      {
        $match: {
          donor: {
            $in: donorIds.map(
              (id) => new mongoose.Types.ObjectId(id)
            ),
          },
        },
      },
      {
        $group: {
          _id: '$donor',
          averageRating: { $avg: '$rating' },
          reviewCount: { $sum: 1 },
        },
      },
    ])

    const ratingsMap = new Map(
      donorRatings.map((item) => [
        item._id.toString(),
        item,
      ])
    )

    const listingsWithRatings = listings.map((listing) => {
      const item = listing.toObject()
      const donorId = item.donor?._id?.toString()
      const rating = ratingsMap.get(donorId)

      if (item.donor) {
        item.donor.averageRating = rating
          ? Math.round(rating.averageRating * 10) / 10
          : 0

        item.donor.reviewCount = rating?.reviewCount || 0
      }

      return item
    })

    return res.status(200).json({
      count: listingsWithRatings.length,
      listings: listingsWithRatings,
    })
  } catch (error) {
    console.error('Get listings error:', error.message)

    return res.status(500).json({
      message: 'Unable to retrieve food listings.',
    })
  }
}


// Reserve food using a MongoDB transaction

const createReservation = async (req, res) => {
  const session = await mongoose.startSession()

  try {
    const { listingId, quantity } = req.body
    const requestedQuantity = Number(quantity)

    if (
      !listingId ||
      !mongoose.isValidObjectId(listingId) ||
      !Number.isInteger(requestedQuantity) ||
      requestedQuantity <= 0
    ) {
      return res.status(400).json({
        message: 'Please provide a valid listing ID and quantity.',
      })
    }

    let reservationResult
    let remainingQuantity

    await session.withTransaction(async () => {
      const listing = await Listing.findById(listingId).session(session)

      if (!listing) {
        throw createHttpError('Food listing not found.', 404)
      }

      // Only NGOs can reserve free food donations.
      const userRoles = Array.isArray(req.user.roles)
        ? req.user.roles
        : [req.user.role || req.user.roles].filter(Boolean)

      if (
        listing.listingType === 'DONATION' &&
        !userRoles.includes('NGO')
      ) {
        throw createHttpError(
          'Only registered NGOs can reserve free food donations.',
          403
        )
      }

      if (listing.donor.toString() === req.user._id.toString()) {
        throw createHttpError(
          'You cannot reserve your own food listing.',
          403
        )
      }

      const updatedListing = await Listing.findOneAndUpdate(
        {
          _id: listingId,
          status: 'ACTIVE',
          quantity: { $gte: requestedQuantity },
          safeUntil: { $gt: new Date() },
          pickupBy: { $gt: new Date() },
        },
        {
          $inc: { quantity: -requestedQuantity },
        },
        {
          new: true,
          session,
        }
      )

      if (!updatedListing) {
        throw createHttpError(
          'Food is no longer available in the requested quantity.',
          400
        )
      }

      const createdReservations = await Reservation.create(
        [{
          listing: listingId,
          buyer: req.user._id,
          quantity: requestedQuantity,
          status: 'PENDING',
        }],
        { session }
      )

      reservationResult = createdReservations[0]
      remainingQuantity = updatedListing.quantity
    })

    return res.status(201).json({
      message: 'Food reserved successfully!',
      reservation: reservationResult,
      remainingQuantity,
    })
  } catch (error) {
    console.error('Create reservation error:', error.message)

    return res.status(error.statusCode || 500).json({
      message: error.message || 'Unable to reserve food.',
    })
  } finally {
    await session.endSession()
  }
}


// Get reservations made by the logged-in buyer

// Get reservations made by the logged-in buyer
const getMyReservations = async (req, res) => {
  try {
    const reservations = await Reservation.find({
      buyer: req.user._id,
    })
      .populate(
        'listing',
        'title description listingType category price quantity unit imageUrl location pickupBy safeUntil'
      )
      .sort({ createdAt: -1 })

    const Review = require('../models/Review')

    const reviews = await Review.find({
      buyer: req.user._id,
      reservation: { $in: reservations.map((item) => item._id) },
    })

    const reviewMap = new Map(
      reviews.map((review) => [
        review.reservation.toString(),
        review,
      ])
    )

    const reservationsWithReviews = reservations.map((reservation) => ({
      ...reservation.toObject(),
      review: reviewMap.get(reservation._id.toString()) || null,
    }))

    return res.status(200).json({
      count: reservations.length,
      reservations: reservationsWithReviews,
    })
  } catch (error) {
    console.error('Get reservations error:', error.message)

    return res.status(500).json({
      message: 'Unable to retrieve your reservations.',
    })
  }
}

// Get incoming reservations for the logged-in donor
const getDonorReservations = async (req, res) => {
  try {
    if (!req.user.roles.includes('DONOR_SELLER')) {
      return res.status(403).json({
        message: 'Only donors and sellers can access reservation management.',
      })
    }

    const listings = await Listing.find({
      donor: req.user._id,
    }).sort({ createdAt: -1 })

    const listingIds = listings.map((listing) => listing._id)

    const reservations = await Reservation.find({
      listing: { $in: listingIds },
    })
      .populate('buyer', 'name email')
      .populate(
        'listing',
        'title listingType category quantity unit price imageUrl location pickupBy safeUntil'
      )
      .sort({ createdAt: -1 })

    return res.status(200).json({
      listings,
      reservations,
      count: reservations.length,
    })
  } catch (error) {
    console.error('Get donor reservations error:', error.message)

    return res.status(500).json({
      message: 'Unable to retrieve donor reservations.',
    })
  }
}

// Update reservation status using a MongoDB transaction
const updateReservationStatus = async (req, res) => {
  const session = await mongoose.startSession()

  try {
    const { reservationId } = req.params
    const { status } = req.body

    const allowedStatuses = ['CONFIRMED', 'CANCELLED', 'COMPLETED']

    if (
      !mongoose.isValidObjectId(reservationId) ||
      !allowedStatuses.includes(status)
    ) {
      return res.status(400).json({
        message: 'Invalid reservation ID or status.',
      })
    }

    if (!req.user.roles.includes('DONOR_SELLER')) {
      return res.status(403).json({
        message: 'Only donors and sellers can manage reservations.',
      })
    }

    let updatedReservation

    await session.withTransaction(async () => {
      const reservation = await Reservation.findById(reservationId)
        .session(session)

      if (!reservation) {
        throw createHttpError('Reservation not found.', 404)
      }

      const listing = await Listing.findOne({
        _id: reservation.listing,
        donor: req.user._id,
      }).session(session)

      if (!listing) {
        throw createHttpError(
          'You cannot manage reservations for another donor.',
          403
        )
      }

      if (reservation.status === status) {
        throw createHttpError(
          `Reservation is already ${status.toLowerCase()}.`,
          400
        )
      }

      if (
        reservation.status === 'CANCELLED' ||
        reservation.status === 'COMPLETED'
      ) {
        throw createHttpError(
          'This reservation can no longer be modified.',
          400
        )
      }

      if (
        status === 'CONFIRMED' &&
        reservation.status !== 'PENDING'
      ) {
        throw createHttpError(
          'Only pending reservations can be confirmed.',
          400
        )
      }

      if (
        status === 'COMPLETED' &&
        reservation.status !== 'CONFIRMED'
      ) {
        throw createHttpError(
          'Only confirmed reservations can be completed.',
          400
        )
      }

      // Guard against simultaneous status changes.
      updatedReservation = await Reservation.findOneAndUpdate(
        {
          _id: reservationId,
          status: reservation.status,
        },
        {
          $set: { status },
        },
        {
          new: true,
          session,
        }
      )

      if (!updatedReservation) {
        throw createHttpError(
          'Reservation was already updated. Please refresh.',
          409
        )
      }

      // Restore stock in the same transaction as cancellation.
      if (status === 'CANCELLED') {
        await Listing.updateOne(
          { _id: listing._id },
          { $inc: { quantity: reservation.quantity } },
          { session }
        )
      }
    })

    return res.status(200).json({
      message:
        status === 'CANCELLED'
          ? 'Reservation cancelled and food quantity restored.'
          : `Reservation ${status.toLowerCase()} successfully.`,
      reservation: updatedReservation,
    })
  } catch (error) {
    console.error('Update reservation status error:', error.message)

    return res.status(error.statusCode || 500).json({
      message: error.message || 'Unable to update reservation status.',
    })
  } finally {
    await session.endSession()
  }
}


// Submit a review for a completed reservation
const createReview = async (req, res) => {
  try {
    const { reservationId } = req.params
    const { rating, comment } = req.body

    if (!mongoose.isValidObjectId(reservationId)) {
      return res.status(400).json({
        message: 'Invalid reservation ID.',
      })
    }

    const numericRating = Number(rating)

    if (
      !Number.isInteger(numericRating) ||
      numericRating < 1 ||
      numericRating > 5
    ) {
      return res.status(400).json({
        message: 'Rating must be between 1 and 5.',
      })
    }

    if (comment && comment.length > 500) {
      return res.status(400).json({
        message: 'Review cannot exceed 500 characters.',
      })
    }

    const reservation = await Reservation.findOne({
      _id: reservationId,
      buyer: req.user._id,
    }).populate('listing')

    if (!reservation) {
      return res.status(404).json({
        message: 'Reservation not found.',
      })
    }

    if (reservation.status !== 'COMPLETED') {
      return res.status(400).json({
        message: 'You can review only completed reservations.',
      })
    }

    const existingReview = await Review.findOne({
      reservation: reservation._id,
    })

    if (existingReview) {
      return res.status(409).json({
        message: 'You have already reviewed this reservation.',
      })
    }

    const review = await Review.create({
      reservation: reservation._id,
      listing: reservation.listing._id,
      buyer: req.user._id,
      donor: reservation.listing.donor,
      rating: numericRating,
      comment: comment || '',
    })

    return res.status(201).json({
      message: 'Review submitted successfully!',
      review,
    })
  } catch (error) {
    console.error('Create review error:', error.message)

    if (error.code === 11000) {
      return res.status(409).json({
        message: 'You have already reviewed this reservation.',
      })
    }

    return res.status(500).json({
      message: 'Unable to submit review.',
    })
  }
}

module.exports = {
  createListing,
  getListings,
  createReservation,
  getMyReservations,
  getDonorReservations,
  updateReservationStatus,
  createReview,
}
