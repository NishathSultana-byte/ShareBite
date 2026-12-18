
import { useEffect, useState } from 'react'
import {
  Package,
  MapPin,
  Clock,
  CalendarDays,
  ShoppingBag,
  Star,
  MessageSquare,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'

function MyReservations() {
  const { token, isAuthenticated } = useAuth()

  const [reservations, setReservations] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [reviewingReservation, setReviewingReservation] = useState(null)
  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState('')
  const [reviewLoading, setReviewLoading] = useState(false)
  const [reviewError, setReviewError] = useState('')

  useEffect(() => {
    const fetchReservations = async () => {
      if (!isAuthenticated || !token) {
        setError('Please log in to view your reservations.')
        setLoading(false)
        return
      }

      try {
        const response = await fetch(
          'http://localhost:5000/api/listings/my-reservations',
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        )

        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.message || 'Unable to load reservations.')
        }

        setReservations(data.reservations || [])
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    fetchReservations()
  }, [token, isAuthenticated])

  const formatDate = (date) => {
    return new Date(date).toLocaleString('en-IN', {
      dateStyle: 'medium',
      timeStyle: 'short',
    })
  }

  const getStatusClass = (status) => {
    return `reservation-status ${status.toLowerCase()}`
  }

  const openReviewForm = (reservationId) => {
    setReviewingReservation(reservationId)
    setRating(5)
    setComment('')
    setReviewError('')
  }

  const submitReview = async (reservationId) => {
    if (rating < 1 || rating > 5) {
      setReviewError('Please select a rating.')
      return
    }

    try {
      setReviewLoading(true)
      setReviewError('')

      const response = await fetch(
        `http://localhost:5000/api/listings/reservations/${reservationId}/review`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ rating, comment }),
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to submit review.')
      }

      setReservations((previousReservations) =>
        previousReservations.map((reservation) =>
          reservation._id === reservationId
            ? { ...reservation, review: data.review }
            : reservation
        )
      )

      setReviewingReservation(null)
      setRating(5)
      setComment('')
    } catch (err) {
      setReviewError(err.message)
    } finally {
      setReviewLoading(false)
    }
  }

  return (
    <div className="marketplace-page">
      <section className="marketplace-hero surplus-hero">
        <ShoppingBag size={35} />
        <h1>My Reservations</h1>
        <p>
          Keep track of the food you've reserved and your upcoming pickups.
        </p>
      </section>

      <section className="marketplace-content">
        <div className="section-heading">
          <div>
            <h2>Your Food Reservations</h2>
            <p>{reservations.length} reservation(s)</p>
          </div>
        </div>

        {loading && (
          <p className="donate-message">Loading your reservations...</p>
        )}

        {error && (
          <p className="donate-message error-message">{error}</p>
        )}

        {!loading && !error && reservations.length === 0 && (
          <div className="donate-empty">
            <Package size={42} />
            <h2>No reservations yet</h2>
            <p>Explore surplus food and reserve something you like!</p>
          </div>
        )}

        {!loading && !error && reservations.length > 0 && (
          <div className="food-grid">
            {reservations.map((reservation) => {
              const food = reservation.listing

              return (
                <article className="food-card" key={reservation._id}>
                  <div className="food-image-wrapper">
                    {food?.imageUrl ? (
                      <img src={food.imageUrl} alt={food.title} />
                    ) : (
                      <div className="donate-image-placeholder">
                        <Package size={42} />
                        <span>Reserved Food</span>
                      </div>
                    )}
                  </div>

                  <div className="food-card-content">
                    <h3>{food?.title || 'Food listing unavailable'}</h3>

                    <span className={getStatusClass(reservation.status)}>
                      {reservation.status}
                    </span>

                    <div className="food-detail">
                      <Package size={16} />
                      <span>
                        Reserved: {reservation.quantity} {food?.unit || ''}
                      </span>
                    </div>

                    {food?.location && (
                      <div className="food-detail">
                        <MapPin size={16} />
                        <span>
                          {food.location.city}, {food.location.state}
                        </span>
                      </div>
                    )}

                    {food?.pickupBy && (
                      <div className="food-detail">
                        <Clock size={16} />
                        <span>Pickup by: {formatDate(food.pickupBy)}</span>
                      </div>
                    )}

                    <div className="food-detail">
                      <CalendarDays size={16} />
                      <span>
                        Reserved on: {formatDate(reservation.createdAt)}
                      </span>
                    </div>

                    {food?.listingType === 'SALE' && (
                      <div className="price-row">
                        <strong>
                          ₹{food.price * reservation.quantity}
                        </strong>
                        <span>
                          {reservation.quantity} × ₹{food.price}
                        </span>
                      </div>
                    )}

                    {reservation.review ? (
                      <div style={reviewBoxStyle}>
                        <div style={reviewHeadingStyle}>
                          <MessageSquare size={17} />
                          <strong>Your Review</strong>
                        </div>

                        <div style={{ display: 'flex', gap: 3, margin: '10px 0' }}>
                          {[1, 2, 3, 4, 5].map((star) => (
                            <Star
                              key={star}
                              size={19}
                              fill={
                                star <= reservation.review.rating
                                  ? '#f5b942'
                                  : 'none'
                              }
                              color={
                                star <= reservation.review.rating
                                  ? '#f5b942'
                                  : '#b8b8b8'
                              }
                            />
                          ))}
                        </div>

                        {reservation.review.comment && (
                          <p style={{ margin: 0, color: '#555' }}>
                            {reservation.review.comment}
                          </p>
                        )}
                      </div>
                    ) : reservation.status === 'COMPLETED' ? (
                      <div style={reviewBoxStyle}>
                        {reviewingReservation === reservation._id ? (
                          <>
                            <strong>Rate your experience</strong>

                            <div style={starContainerStyle}>
                              {[1, 2, 3, 4, 5].map((star) => (
                                <button
                                  key={star}
                                  type="button"
                                  aria-label={`Rate ${star} out of 5 stars`}
                                  onClick={() => setRating(star)}
                                  style={{
                                    ...starButtonStyle,
                                    color: star <= rating ? '#f5b942' : '#b8b8b8',
                                  }}
                                >
                                  <Star
                                    size={27}
                                    fill={star <= rating ? '#f5b942' : 'none'}
                                  />
                                </button>
                              ))}
                            </div>

                            <textarea
                              value={comment}
                              onChange={(event) => setComment(event.target.value)}
                              placeholder="Share your experience (optional)"
                              maxLength={500}
                              rows={3}
                              style={reviewTextareaStyle}
                            />

                            <p style={characterCountStyle}>
                              {comment.length}/500 characters
                            </p>

                            {reviewError && (
                              <p style={{ color: '#d93025', fontSize: 13 }}>
                                {reviewError}
                              </p>
                            )}

                            <div style={reviewActionsStyle}>
                              <button
                                type="button"
                                onClick={() => {
                                  setReviewingReservation(null)
                                  setReviewError('')
                                }}
                                style={cancelReviewButtonStyle}
                                disabled={reviewLoading}
                              >
                                Cancel
                              </button>

                              <button
                                type="button"
                                onClick={() => submitReview(reservation._id)}
                                style={submitReviewButtonStyle}
                                disabled={reviewLoading}
                              >
                                {reviewLoading ? 'Submitting...' : 'Submit Review'}
                              </button>
                            </div>
                          </>
                        ) : (
                          <button
                            type="button"
                            onClick={() => openReviewForm(reservation._id)}
                            style={writeReviewButtonStyle}
                          >
                            <Star size={17} />
                            Write a Review
                          </button>
                        )}
                      </div>
                    ) : null}
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </section>
    </div>
  )
}

const reviewBoxStyle = {
  marginTop: 18,
  padding: 14,
  borderRadius: 10,
  background: '#f8faf8',
  border: '1px solid #e2e9e2',
}

const reviewHeadingStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: 8,
  color: '#285c3b',
}

const starContainerStyle = {
  display: 'flex',
  gap: 5,
  margin: '12px 0',
}

const starButtonStyle = {
  border: 'none',
  background: 'transparent',
  padding: 2,
  cursor: 'pointer',
}

const reviewTextareaStyle = {
  width: '100%',
  boxSizing: 'border-box',
  padding: 11,
  border: '1px solid #d5ddd5',
  borderRadius: 8,
  resize: 'vertical',
  font: 'inherit',
  fontSize: 14,
}

const characterCountStyle = {
  textAlign: 'right',
  fontSize: 12,
  color: '#777',
  margin: '5px 0 12px',
}

const reviewActionsStyle = {
  display: 'flex',
  justifyContent: 'flex-end',
  gap: 9,
  marginTop: 12,
}

const cancelReviewButtonStyle = {
  padding: '9px 14px',
  border: '1px solid #ccc',
  borderRadius: 7,
  background: 'white',
  cursor: 'pointer',
}

const submitReviewButtonStyle = {
  padding: '9px 14px',
  border: 'none',
  borderRadius: 7,
  background: '#285c3b',
  color: 'white',
  cursor: 'pointer',
}

const writeReviewButtonStyle = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 8,
  width: '100%',
  padding: 11,
  marginTop: 14,
  border: 'none',
  borderRadius: 8,
  background: '#285c3b',
  color: 'white',
  fontWeight: 600,
  cursor: 'pointer',
}

export default MyReservations
