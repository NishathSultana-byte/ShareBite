
const dns = require('node:dns')
dns.setServers(['8.8.8.8', '8.8.4.4'])

const mongoose = require('mongoose')

const connectDB = async () => {
  try {
    console.log('Checking MongoDB connection...')

    const mongoURI = process.env.MONGODB_URI

    await mongoose.connect(mongoURI, {
      family: 4,
      serverSelectionTimeoutMS: 15000,
    })

    console.log('MongoDB connected successfully!')
  } catch (error) {
    console.error('Connection error:', error.message)
    process.exit(1)
  }
}

module.exports = connectDB
