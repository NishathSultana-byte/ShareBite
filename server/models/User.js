
const mongoose = require('mongoose')
const bcrypt = require('bcryptjs')

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    password: {
      type: String,
      required: true,
      minlength: 8,
    },

    roles: {
      type: [{
        type: String,
        enum: ['DONOR_SELLER', 'NGO', 'BUYER', 'ADMIN'],
      }],
      required: true,
      validate: {
        validator: roles => roles.length > 0,
        message: 'At least one account role is required.',
      },
    },

    verificationStatus: {
      type: String,
      enum: ['NOT_REQUIRED', 'PENDING', 'VERIFIED', 'REJECTED'],
      default: 'NOT_REQUIRED',
    },

    isEmailVerified: {
      type: Boolean,
      default: false,
    },

    emailVerificationOTP: {
      type: String,
      default: undefined,
      select: false,
    },

    emailVerificationExpires: {
      type: Date,
      default: undefined,
      select: false,
    },

    emailVerificationAttempts: {
      type: Number,
      default: 0,
    },
    emailVerificationLastSentAt: {
  type: Date,
  default: undefined,
  select: false,
},
  },
  {
    timestamps: true,
  }
)

// Hash the password before saving it
userSchema.pre('save', async function () {
  if (!this.isModified('password')) return

  this.password = await bcrypt.hash(this.password, 12)
})

// Compare entered password with stored hash
userSchema.methods.comparePassword = async function (enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password)
}

const User = mongoose.model('User', userSchema)

module.exports = User
