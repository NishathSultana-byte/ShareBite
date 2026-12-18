
import { useEffect, useState } from 'react'
import {
  Heart,
  MapPin,
  Clock,
  Package,
  Utensils,
  Star,
} from 'lucide-react'
import { getListings } from '../services/listingService'
import { useAuth } from '../context/AuthContext'

function NGODashboard() {
  const { token, isAuthenticated } = useAuth()

  const [donations, setDonations] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [reservingId, setReservingId] = useState(null)

  const fetchDonations = async () => {
    try {
      const data = await getListings('DONATION')
      setDonations(data)
      setError('')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchDonations()
  }, [])

  const handleReserve = async (food) => {
    if (!isAuthenticated || !token) {
      setError('Please log in to reserve donations.')
      return
    }

    const quantity = Number(
      window.prompt(
        `How many ${food.unit} would you like to reserve? (Available: ${food.quantity})`,
        '1'
      )
    )

    if (!Number.isInteger(quantity) || quantity <= 0) {
      return
    }

    if (quantity > food.quantity) {
      setError('Requested quantity exceeds available food.')
      return
    }

    try {
      setReservingId(food._id)
      setError('')
      setMessage('')

      const response = await fetch(
        'http://localhost:5000/api/listings/reserve',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            listingId: food._id,
            quantity,
          }),
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to reserve donation.')
      }

      setMessage(data.message || 'Donation reserved successfully!')
      await fetchDonations()
    } catch (err) {
      setError(err.message)
    } finally {
      setReservingId(null)
    }
  }

  return (
    <section className="donate-page">
      <div className="donate-heading">
        <span className="donate-eyebrow">
          <Heart size={16} /> Together, we can fight hunger
        </span>

        <h1>NGO Dashboard</h1>

        <p>
          Discover free food donations from local donors
          and reserve meals for the communities you support.
        </p>
      </div>

      <div className="donate-content">
        <div className="donate-results-heading">
          <h2>Available Food Donations</h2>
          <span>{donations.length} listing(s) found</span>
        </div>

        {message && (
          <p className="donate-message success-message">{message}</p>
        )}

        {error && (
          <p className="donate-message error-message">{error}</p>
        )}

        {loading && (
          <p className="donate-message">Loading donations...</p>
        )}

        {!loading && !error && donations.length === 0 && (
          <div className="donate-empty">
            <Utensils size={38} />
            <h2>No donations available right now</h2>
            <p>Please check again later.</p>
          </div>
        )}

        {!loading && donations.length > 0 && (
          <div className="donate-grid">
            {donations.map((food) => (
              <article className="donate-card" key={food._id}>
                <div className="donate-image">
                  {food.imageUrl ? (
                    <img src={food.imageUrl} alt={food.title} />
                  ) : (
                    <div className="donate-image-placeholder">
                      <Utensils size={42} />
                      <span>Food Donation</span>
                    </div>
                  )}

                  <span className="free-badge">FREE</span>
                </div>

                <div className="donate-card-body">
                  <span className="donate-category">
                    {food.category}
                  </span>

                  <h3>{food.title}</h3>

                  <p className="donate-description">
                    {food.description}
                  </p>

                  <div className="donate-detail">
                    <Package size={17} />
                    <span>
                      {food.quantity} {food.unit} available
                    </span>
                  </div>

                  <div className="donate-detail">
                    <MapPin size={17} />
                    <span>
                      {food.location?.city}, {food.location?.state}
                    </span>
                  </div>

                  <div className="donate-detail">
                    <Clock size={17} />
                    <span>
                      Pickup by: {new Date(food.pickupBy).toLocaleString()}
                    </span>
                  </div>

                  <div className="donate-detail">
                    <Star size={17} color="#f5b50a" />
                    <span>
                      {food.donor?.reviewCount > 0
                        ? `${food.donor.averageRating.toFixed(1)} / 5 (${food.donor.reviewCount} reviews)`
                        : 'New donor'}
                    </span>
                  </div>

                  <div className="donate-card-footer">
                    <span>
                      Donated by {food.donor?.name || 'Food donor'}
                    </span>
                  </div>

                  <button
                    className="add-food-button"
                    onClick={() => handleReserve(food)}
                    disabled={reservingId === food._id}
                  >
                    {reservingId === food._id
                      ? 'Reserving...'
                      : 'Reserve Donation'}
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

export default NGODashboard
