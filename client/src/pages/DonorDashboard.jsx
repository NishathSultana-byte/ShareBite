
import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import {
  Package,
  PackageCheck,
  ClipboardList,
  Clock,
  CheckCircle,
  XCircle,
  RefreshCw,
} from 'lucide-react'

const API_URL = 'http://localhost:5000/api/listings'

function DonorDashboard() {
  const { token } = useAuth()

  const [listings, setListings] = useState([])
  const [reservations, setReservations] = useState([])
  const [loading, setLoading] = useState(true)
  const [updatingId, setUpdatingId] = useState(null)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const fetchDashboard = async () => {
    try {
      setLoading(true)
      setError('')

      const response = await fetch(`${API_URL}/donor-reservations`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to load donor dashboard.')
      }

      setListings(data.listings || [])
      setReservations(data.reservations || [])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (token) fetchDashboard()
  }, [token])

  const updateStatus = async (reservationId, status) => {
    const actionLabels = {
      CONFIRMED: 'confirm',
      CANCELLED: 'cancel',
      COMPLETED: 'mark as completed',
    }

    const confirmed = window.confirm(
      `Are you sure you want to ${actionLabels[status]} this reservation?`
    )

    if (!confirmed) return

    try {
      setUpdatingId(reservationId)
      setError('')
      setSuccess('')

      const response = await fetch(
        `${API_URL}/reservations/${reservationId}/status`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ status }),
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to update reservation.')
      }

      setSuccess(data.message || 'Reservation updated successfully.')
      await fetchDashboard()
    } catch (err) {
      setError(err.message)
    } finally {
      setUpdatingId(null)
    }
  }

  const now = new Date()

  const availableListings = listings.filter((listing) => {
    return (
      listing.status === 'ACTIVE' &&
      Number(listing.quantity) > 0 &&
      new Date(listing.safeUntil) > now &&
      new Date(listing.pickupBy) > now
    )
  })

  const pending = reservations.filter(
    (item) => item.status === 'PENDING'
  ).length

  const confirmed = reservations.filter(
    (item) => item.status === 'CONFIRMED'
  ).length

  const completed = reservations.filter(
    (item) => item.status === 'COMPLETED'
  ).length

  const cancelled = reservations.filter(
    (item) => item.status === 'CANCELLED'
  ).length

  const formatDate = (date) =>
    !date ? 'Not available' : new Date(date).toLocaleString()

  if (loading) {
    return (
      <section className="dashboard-page">
        <p>Loading your donor dashboard...</p>
      </section>
    )
  }

  return (
    <section className="dashboard-page">
      <div className="dashboard-heading">
        <div>
          <span className="section-tag">DONOR MANAGEMENT</span>
          <h1>Reservation Dashboard</h1>
          <p>Manage your food listings and incoming reservations.</p>
        </div>

        <button
          className="dashboard-refresh"
          onClick={fetchDashboard}
          type="button"
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      {error && <p className="dashboard-error">{error}</p>}
      {success && <p className="dashboard-success">{success}</p>}

      <div className="dashboard-stats">
        <div className="dashboard-stat">
          <Package />
          <span>Total Listings</span>
          <strong>{listings.length}</strong>
        </div>

        <div className="dashboard-stat">
          <PackageCheck />
          <span>Available Listings</span>
          <strong>{availableListings.length}</strong>
        </div>

        <div className="dashboard-stat">
          <ClipboardList />
          <span>Total Reservations</span>
          <strong>{reservations.length}</strong>
        </div>

        <div className="dashboard-stat">
          <Clock />
          <span>Pending</span>
          <strong>{pending}</strong>
        </div>

        <div className="dashboard-stat">
          <CheckCircle />
          <span>Confirmed</span>
          <strong>{confirmed}</strong>
        </div>

        <div className="dashboard-stat">
          <CheckCircle />
          <span>Completed</span>
          <strong>{completed}</strong>
        </div>

        <div className="dashboard-stat">
          <XCircle />
          <span>Cancelled</span>
          <strong>{cancelled}</strong>
        </div>
      </div>

      <div className="dashboard-section">
        <h2>Incoming Reservations</h2>
        <p>All reservations made against your food listings.</p>

        {reservations.length === 0 ? (
          <div className="dashboard-empty">
            <ClipboardList size={35} />
            <h3>No reservations yet</h3>
            <p>Your incoming reservations will appear here.</p>
          </div>
        ) : (
          <div className="reservation-table-wrapper">
            <table className="reservation-table">
              <thead>
                <tr>
                  <th>Food Listing</th>
                  <th>Reserved By</th>
                  <th>Quantity</th>
                  <th>Type</th>
                  <th>Reserved On</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {reservations.map((reservation) => (
                  <tr key={reservation._id}>
                    <td>
                      <strong>
                        {reservation.listing?.title || 'Listing unavailable'}
                      </strong>
                    </td>

                    <td>
                      {reservation.buyer?.name || 'Unknown'}
                      <small>{reservation.buyer?.email || ''}</small>
                    </td>

                    <td>
                      {reservation.quantity}{' '}
                      {reservation.listing?.unit || ''}
                    </td>

                    <td>{reservation.listing?.listingType || '-'}</td>

                    <td>{formatDate(reservation.createdAt)}</td>

                    <td>
                      <span
                        className={`reservation-status ${reservation.status.toLowerCase()}`}
                      >
                        {reservation.status}
                      </span>
                    </td>

                    <td>
                      <div className="reservation-actions">
                        {reservation.status === 'PENDING' && (
                          <>
                            <button
                              className="action-confirm"
                              disabled={updatingId === reservation._id}
                              onClick={() =>
                                updateStatus(reservation._id, 'CONFIRMED')
                              }
                            >
                              Confirm
                            </button>

                            <button
                              className="action-cancel"
                              disabled={updatingId === reservation._id}
                              onClick={() =>
                                updateStatus(reservation._id, 'CANCELLED')
                              }
                            >
                              Cancel
                            </button>
                          </>
                        )}

                        {reservation.status === 'CONFIRMED' && (
                          <>
                            <button
                              className="action-complete"
                              disabled={updatingId === reservation._id}
                              onClick={() =>
                                updateStatus(reservation._id, 'COMPLETED')
                              }
                            >
                              Complete
                            </button>

                            <button
                              className="action-cancel"
                              disabled={updatingId === reservation._id}
                              onClick={() =>
                                updateStatus(reservation._id, 'CANCELLED')
                              }
                            >
                              Cancel
                            </button>
                          </>
                        )}

                        {updatingId === reservation._id && (
                          <small>Updating...</small>
                        )}

                        {['COMPLETED', 'CANCELLED'].includes(
                          reservation.status
                        ) && (
                          <span className="action-finished">
                            No actions
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  )
}

export default DonorDashboard
