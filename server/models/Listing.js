
const mongoose = require('mongoose')

const listingSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      required: true,
    },

    listingType: {
      type: String,
      enum: ['DONATION', 'SALE'],
      required: true,
    },

    category: {
      type: String,
      required: true,
    },

    quantity: {
      type: Number,
      required: true,
      min: 1,
    },

    unit: {
      type: String,
      enum: ['MEALS', 'KG', 'PACKETS', 'ITEMS'],
      required: true,
    },

    preparedAt: {
      type: Date,
      required: true,
    },

    safeUntil: {
      type: Date,
      required: true,
    },

    pickupBy: {
      type: Date,
      required: true,
    },

    storageInstructions: {
      type: String,
      default: '',
    },

    allergens: {
      type: [String],
      default: [],
    },

    originalPrice: {
      type: Number,
      default: 0,
      min: 0,
    },

    price: {
      type: Number,
      default: 0,
      min: 0,
    },

    location: {
      address: { type: String, required: true },
      city: { type: String, required: true },
      state: { type: String, required: true },
      pincode: { type: String, required: true },
    },

    imageUrl: {
      type: String,
      default: '',
    },

    donor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },

    status: {
      type: String,
      enum: ['ACTIVE', 'RESERVED', 'COMPLETED', 'EXPIRED', 'CANCELLED'],
      default: 'ACTIVE',
    },
  },
  { timestamps: true }
)

const Listing = mongoose.model('Listing', listingSchema)

module.exports = Listing
