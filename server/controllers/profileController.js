
const User = require('../models/User')

// Get logged-in user's profile
const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password')

    if (!user) {
      return res.status(404).json({
        message: 'User not found.',
      })
    }

    res.status(200).json({
      message: 'Profile retrieved successfully.',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        roles: user.roles,
        isEmailVerified: user.isEmailVerified,
        verificationStatus: user.verificationStatus,
        createdAt: user.createdAt,
      },
    })
  } catch (error) {
    console.error('Get profile error:', error.message)

    res.status(500).json({
      message: 'Unable to retrieve profile.',
    })
  }
}

// Update logged-in user's profile name
const updateProfile = async (req, res) => {
  try {
    const { name } = req.body

    if (typeof name !== 'string' || !name.trim()) {
      return res.status(400).json({
        message: 'Please provide a valid name.',
      })
    }

    if (name.trim().length > 80) {
      return res.status(400).json({
        message: 'Name cannot exceed 80 characters.',
      })
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { $set: { name: name.trim() } },
      { new: true, runValidators: true }
    ).select('-password')

    if (!user) {
      return res.status(404).json({
        message: 'User not found.',
      })
    }

    res.status(200).json({
      message: 'Profile updated successfully.',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        roles: user.roles,
        isEmailVerified: user.isEmailVerified,
        verificationStatus: user.verificationStatus,
      },
    })
  } catch (error) {
    console.error('Update profile error:', error.message)

    res.status(500).json({
      message: 'Unable to update profile.',
    })
  }
}


// Change logged-in user's password
const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword, confirmPassword } = req.body

    if (!currentPassword || !newPassword || !confirmPassword) {
      return res.status(400).json({
        message: 'Please fill in all password fields.',
      })
    }

    if (newPassword.length < 8) {
      return res.status(400).json({
        message: 'New password must contain at least 8 characters.',
      })
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        message: 'New passwords do not match.',
      })
    }

    if (currentPassword === newPassword) {
      return res.status(400).json({
        message: 'New password must differ from your current password.',
      })
    }

    // Retrieve password hash for comparison
    const user = await User.findById(req.user._id).select('+password')

    if (!user) {
      return res.status(404).json({
        message: 'User not found.',
      })
    }

    const isMatch = await user.comparePassword(currentPassword)

    if (!isMatch) {
      return res.status(401).json({
        message: 'Your current password is incorrect.',
      })
    }

    // Save triggers the existing bcrypt password hashing middleware
    user.password = newPassword
    await user.save()

    res.status(200).json({
      message: 'Password changed successfully!',
    })
  } catch (error) {
    console.error('Change password error:', error.message)

    res.status(500).json({
      message: 'Unable to change password.',
    })
  }
}


module.exports = {
  getProfile,
  updateProfile,
  changePassword,
}