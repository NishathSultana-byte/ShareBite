
const express = require('express')
const cors = require('cors')
require('dotenv').config()

const connectDB = require('./config/db')
const authRoutes = require('./routes/authRoutes')
const listingRoutes = require('./routes/listingRoutes')

const app = express()

// Middleware
app.use(cors())
app.use(express.json())

// Authentication routes
app.use('/api/auth', authRoutes)
app.use('/api/listings', listingRoutes)

// Test route
app.get('/', (req, res) => {
  res.json({
    message: 'Welcome to ShareBite API!',
    status: 'Server is running successfully',
  })
})

// Start server after connecting to database
const startServer = async () => {
  await connectDB()

  const PORT = process.env.PORT || 5000

  app.listen(PORT, () => {
    console.log(`ShareBite server running on port ${PORT}`)
  })
}

startServer()
