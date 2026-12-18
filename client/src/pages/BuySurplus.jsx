
import { useEffect, useState } from 'react'
import {
  ShoppingBag,
  MapPin,
  Clock,
  Search,
  Tag,
  Package,
  Utensils,
  X,
  Star,
} from 'lucide-react'
import { getListings } from '../services/listingService'
import { useAuth } from '../context/AuthContext'

function BuySurplus() {
  const { token, isAuthenticated } = useAuth()

  const [search, setSearch] = useState('')
  const [listings, setListings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selectedListing, setSelectedListing] = useState(null)
  const [reserveQuantity, setReserveQuantity] = useState(1)
  const [reserving, setReserving] = useState(false)
  const [message, setMessage] = useState('')
  const [reserveError, setReserveError] = useState('')

  const fetchSurplusListings = async () => {
    try {
      const data = await getListings('SALE')
      setListings(data)
      setError('')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchSurplusListings()
  }, [])

  const filteredListings = listings.filter((food) => {
    const searchText = `${food.title} ${food.donor?.name || ''} ${food.location?.city || ''} ${food.location?.state || ''}`

    return searchText.toLowerCase().includes(search.toLowerCase())
  })

  const handleReserve = async () => {
    if (!isAuthenticated || !token) {
      setReserveError('Please log in to reserve food.')
      return
    }

    if (!reserveQuantity || reserveQuantity < 1) {
      setReserveError('Please enter a valid quantity.')
      return
    }

    if (reserveQuantity > selectedListing.quantity) {
      setReserveError('Requested quantity exceeds available food.')
      return
    }

    try {
      setReserving(true)
      setReserveError('')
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
            listingId: selectedListing._id,
            quantity: Number(reserveQuantity),
          }),
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to reserve food.')
      }

      setMessage(data.message || 'Food reserved successfully!')
      setSelectedListing(null)
      setReserveQuantity(1)

      await fetchSurplusListings()
    } catch (err) {
      setReserveError(err.message)
    } finally {
      setReserving(false)
    }
  }

  return (
    <div className="marketplace-page">
      <section className="marketplace-hero surplus-hero">
        <ShoppingBag size={35} />
        <h1>Great Food. Better Prices.</h1>
        <p>
          Discover quality surplus food from local businesses
          at affordable discounted prices.
        </p>
        <span className="discount-label">
          Save Money. Reduce Food Waste.
        </span>
      </section>

      <section className="marketplace-content">
        <div className="section-heading">
          <div>
            <h2>Explore Surplus Deals</h2>
            <p>Quality food at prices you'll love.</p>
          </div>
        </div>

        <div className="search-box">
          <Search size={20} />
          <input
            type="text"
            placeholder="Search food, seller or location..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {message && (
          <p className="donate-message">{message}</p>
        )}

        {loading && (
          <p className="donate-message">
            Loading available surplus food...
          </p>
        )}

        {error && (
          <p className="donate-message error-message">{error}</p>
        )}

        {!loading && !error && listings.length === 0 && (
          <div className="donate-empty">
            <ShoppingBag size={38} />
            <h2>No surplus food available right now</h2>
            <p>Please check again later for discounted food listings.</p>
          </div>
        )}

        {!loading && !error && listings.length > 0 && (
          <>
            <div className="section-heading">
              <div>
                <h2>Available Surplus Deals</h2>
                <p>{filteredListings.length} listing(s) found</p>
              </div>
            </div>

            <div className="food-grid">
              {filteredListings.length > 0 ? (
                filteredListings.map((food) => {
                  const discount =
                    food.originalPrice > 0
                      ? Math.round(
                          ((food.originalPrice - food.price) /
                            food.originalPrice) * 100
                        )
                      : 0

                  const averageRating =
                    food.donor?.averageRating || 0

                  const reviewCount =
                    food.donor?.reviewCount || 0

                  return (
                    <article className="food-card" key={food._id}>
                      <div className="food-image-wrapper">
                        {food.imageUrl ? (
                          <img src={food.imageUrl} alt={food.title} />
                        ) : (
                          <div className="donate-image-placeholder">
                            <Utensils size={42} />
                            <span>Surplus Food</span>
                          </div>
                        )}

                        {discount > 0 && (
                          <span className="discount-badge">
                            {discount}% OFF
                          </span>
                        )}
                      </div>

                      <div className="food-card-content">
                        <h3>{food.title}</h3>

                        <p>
                          Sold by {food.donor?.name || 'Food seller'}
                        </p>

                        <div className="food-detail">
                          <Star
                            size={16}
                            fill={reviewCount > 0 ? '#f5b50a' : 'none'}
                            color="#f5b50a"
                          />
                          <span>
                            {reviewCount > 0
                              ? `${averageRating.toFixed(1)} / 5 (${reviewCount} ${reviewCount === 1 ? 'review' : 'reviews'})`
                              : 'New seller'}
                          </span>
                        </div>

                        <div className="food-detail">
                          <MapPin size={16} />
                          <span>
                            {food.location?.city}, {food.location?.state}
                          </span>
                        </div>

                        <div className="food-detail">
                          <Package size={16} />
                          <span>
                            {food.quantity} {food.unit} available
                          </span>
                        </div>

                        <div className="food-detail">
                          <Clock size={16} />
                          <span>
                            Pickup by: {new Date(food.pickupBy).toLocaleString()}
                          </span>
                        </div>

                        <div className="price-row">
                          <strong>₹{food.price}</strong>
                          <del>₹{food.originalPrice}</del>
                          <span className="discount-text">
                            <Tag size={14} />
                            Save ₹{food.originalPrice - food.price}
                          </span>
                        </div>

                        <button
                          className="buy-button"
                          onClick={() => {
                            setSelectedListing(food)
                            setReserveQuantity(1)
                            setReserveError('')
                          }}
                        >
                          Reserve Food
                        </button>
                      </div>
                    </article>
                  )
                })
              ) : (
                <p>No matching surplus food found.</p>
              )}
            </div>
          </>
        )}
      </section>

      {selectedListing && (
        <div className="reservation-overlay">
          <div className="reservation-modal">
            <button
              className="reservation-close"
              onClick={() => setSelectedListing(null)}
              aria-label="Close reservation"
            >
              <X size={20} />
            </button>

            <h2>Reserve Food</h2>
            <p>{selectedListing.title}</p>

            <div className="food-detail">
              <Package size={16} />
              <span>
                {selectedListing.quantity} {selectedListing.unit} available
              </span>
            </div>

            <label htmlFor="reserveQuantity">
              Quantity to reserve
            </label>

            <input
              id="reserveQuantity"
              type="number"
              min="1"
              max={selectedListing.quantity}
              value={reserveQuantity}
              onChange={(e) => setReserveQuantity(e.target.value)}
            />

            <p>
              Estimated total: ₹
              {selectedListing.price * Number(reserveQuantity || 0)}
            </p>

            {reserveError && (
              <p className="error-message">{reserveError}</p>
            )}

            {!isAuthenticated && (
              <p className="error-message">
                Please log in before reserving food.
              </p>
            )}

            <button
              className="buy-button"
              onClick={handleReserve}
              disabled={reserving || !isAuthenticated}
            >
              {reserving ? 'Reserving...' : 'Confirm Reservation'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default BuySurplus
