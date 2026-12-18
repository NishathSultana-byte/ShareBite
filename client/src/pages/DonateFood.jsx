
import { useEffect, useState } from 'react'
import {
  MapPin,
  Clock,
  Package,
  Utensils,
  Heart,
  Plus,
  X,
  Tag,
} from 'lucide-react'

import {
  getListings,
  createListing,
} from '../services/listingService'

import { useAuth } from '../context/AuthContext'

function DonateFood() {
  const { user, token, isAuthenticated } = useAuth()
  const isDonor = user?.roles?.includes('DONOR_SELLER')

  const initialFormData = {
    listingType: 'DONATION',
    title: '',
    description: '',
    category: '',
    quantity: '',
    unit: 'MEALS',
    preparedAt: '',
    safeUntil: '',
    pickupBy: '',
    storageInstructions: '',
    allergens: '',
    originalPrice: '',
    price: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
    imageUrl: '',
  }

  const [listings, setListings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [showForm, setShowForm] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [formMessage, setFormMessage] = useState('')
  const [formError, setFormError] = useState('')
  const [formData, setFormData] = useState(initialFormData)

  // Fetch available donations
  const fetchDonations = async () => {
    try {
      const data = await getListings('DONATION')
      setListings(data)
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

  // Handle form inputs
  const handleInputChange = (e) => {
    const { name, value } = e.target

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  // Submit donation or sale listing
  const handleSubmit = async (e) => {
    e.preventDefault()

    setFormError('')
    setFormMessage('')

    const preparedDate = new Date(formData.preparedAt)
    const safeDate = new Date(formData.safeUntil)
    const pickupDate = new Date(formData.pickupBy)
    const now = new Date()

    if (
      Number.isNaN(preparedDate.getTime()) ||
      Number.isNaN(safeDate.getTime()) ||
      Number.isNaN(pickupDate.getTime())
    ) {
      setFormError('Please enter valid dates and times.')
      return
    }

    if (
      preparedDate > now ||
      safeDate <= preparedDate ||
      pickupDate <= now ||
      pickupDate > safeDate
    ) {
      setFormError(
        'Check the dates: preparation cannot be in the future, and pickup must be before the food safety deadline.'
      )
      return
    }

    if (Number(formData.quantity) <= 0) {
      setFormError('Quantity must be greater than zero.')
      return
    }

    const originalPrice =
      formData.listingType === 'SALE'
        ? Number(formData.originalPrice)
        : 0

    const sellingPrice =
      formData.listingType === 'SALE'
        ? Number(formData.price)
        : 0

    if (
      formData.listingType === 'SALE' &&
      (
        !Number.isFinite(originalPrice) ||
        !Number.isFinite(sellingPrice) ||
        originalPrice <= 0 ||
        sellingPrice <= 0 ||
        sellingPrice >= originalPrice
      )
    ) {
      setFormError(
        'Enter a valid original price and a discounted price lower than the original price.'
      )
      return
    }

    setSubmitting(true)

    try {
      const listingData = {
        title: formData.title.trim(),
        description: formData.description.trim(),
        listingType: formData.listingType,
        category: formData.category,
        quantity: Number(formData.quantity),
        unit: formData.unit,
        preparedAt: preparedDate.toISOString(),
        safeUntil: safeDate.toISOString(),
        pickupBy: pickupDate.toISOString(),
        storageInstructions: formData.storageInstructions.trim(),
        allergens: formData.allergens
          .split(',')
          .map((item) => item.trim())
          .filter(Boolean),
        originalPrice,
        price: sellingPrice,
        location: {
          address: formData.address.trim(),
          city: formData.city.trim(),
          state: formData.state.trim(),
          pincode: formData.pincode.trim(),
        },
        imageUrl: formData.imageUrl.trim(),
      }

      await createListing(listingData, token)

      setFormMessage(
        formData.listingType === 'DONATION'
          ? 'Your food donation has been published successfully!'
          : 'Your discounted food listing has been published successfully!'
      )

      setFormData({ ...initialFormData })
      setShowForm(false)

      await fetchDonations()
    } catch (err) {
      setFormError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  const discountPercentage =
    Number(formData.originalPrice) > 0 &&
    Number(formData.price) > 0 &&
    Number(formData.price) < Number(formData.originalPrice)
      ? Math.round(
          ((Number(formData.originalPrice) - Number(formData.price)) /
            Number(formData.originalPrice)) * 100
        )
      : 0

  return (
    <section className="donate-page">

      <div className="donate-heading">
        <span className="donate-eyebrow">
          <Heart size={16} /> Share a meal, spread happiness
        </span>

        <h1>Donate Food</h1>

        <p>
          Your surplus food can make someone's day.
          Discover available donations and help reduce food waste.
        </p>
      </div>

      <div className="donate-content">

        {isAuthenticated && isDonor && (
          <div className="donate-action">
            <button
              type="button"
              className="add-food-button"
              onClick={() => {
                setShowForm(!showForm)
                setFormError('')
                setFormMessage('')
              }}
            >
              {showForm ? <X size={18} /> : <Plus size={18} />}
              {showForm ? 'Close Form' : 'List Your Food'}
            </button>
          </div>
        )}

        {!isAuthenticated && (
          <p className="donate-message">
            Log in with a donor or seller account to publish food listings.
          </p>
        )}

        {isAuthenticated && !isDonor && (
          <p className="donate-message">
            Food listings can only be published by donor and seller accounts.
          </p>
        )}

        {formMessage && (
          <p className="donate-message success-message">
            {formMessage}
          </p>
        )}

        {showForm && isDonor && (
          <form className="food-listing-form" onSubmit={handleSubmit}>

            <div className="form-heading">
              <h2>Food Listing Details</h2>
              <p>Choose whether you want to donate or sell surplus food.</p>
            </div>

            {formError && (
              <p className="donate-message error-message">
                {formError}
              </p>
            )}

            <div className="food-form-grid">

              <div className="form-field full-width">
                <label>Listing Type *</label>
                <select
                  name="listingType"
                  value={formData.listingType}
                  onChange={handleInputChange}
                  required
                >
                  <option value="DONATION">Donate Food — Free</option>
                  <option value="SALE">Sell Surplus — Discounted Price</option>
                </select>
              </div>

              <div className="form-field">
                <label>Food Name *</label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  placeholder="e.g. Vegetable Biryani"
                  required
                  maxLength={100}
                />
              </div>

              <div className="form-field">
                <label>Food Category *</label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleInputChange}
                  required
                >
                  <option value="">Select category</option>
                  <option value="Cooked Food">Cooked Food</option>
                  <option value="Fruits">Fruits</option>
                  <option value="Vegetables">Vegetables</option>
                  <option value="Bakery">Bakery</option>
                  <option value="Dairy">Dairy Products</option>
                  <option value="Packaged Food">Packaged Food</option>
                  <option value="Grains">Grains</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div className="form-field full-width">
                <label>Description *</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  placeholder="Describe the food and its condition..."
                  rows="3"
                  required
                  maxLength={1000}
                />
              </div>

              <div className="form-field">
                <label>Quantity *</label>
                <input
                  type="number"
                  name="quantity"
                  value={formData.quantity}
                  onChange={handleInputChange}
                  placeholder="Enter quantity"
                  min="1"
                  required
                />
              </div>

              <div className="form-field">
                <label>Unit *</label>
                <select
                  name="unit"
                  value={formData.unit}
                  onChange={handleInputChange}
                  required
                >
                  <option value="MEALS">Meals</option>
                  <option value="KG">Kilograms (KG)</option>
                  <option value="PACKETS">Packets</option>
                  <option value="ITEMS">Items</option>
                </select>
              </div>

              {formData.listingType === 'SALE' && (
                <>
                  <div className="form-field">
                    <label>Original Price (₹) *</label>
                    <input
                      type="number"
                      name="originalPrice"
                      value={formData.originalPrice}
                      onChange={handleInputChange}
                      placeholder="e.g. 200"
                      min="0.01"
                      step="0.01"
                      required
                    />
                  </div>

                  <div className="form-field">
                    <label>Discounted Selling Price (₹) *</label>
                    <input
                      type="number"
                      name="price"
                      value={formData.price}
                      onChange={handleInputChange}
                      placeholder="e.g. 100"
                      min="0.01"
                      step="0.01"
                      required
                    />
                  </div>

                  {discountPercentage > 0 && (
                    <div className="form-field full-width">
                      <p className="donate-message success-message">
                        <Tag size={16} /> Your discount: {discountPercentage}% OFF
                        (Save ₹{(Number(formData.originalPrice) - Number(formData.price)).toFixed(2)})
                      </p>
                    </div>
                  )}
                </>
              )}

              <div className="form-field">
                <label>Prepared Date & Time *</label>
                <input
                  type="datetime-local"
                  name="preparedAt"
                  value={formData.preparedAt}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="form-field">
                <label>Safe Until *</label>
                <input
                  type="datetime-local"
                  name="safeUntil"
                  value={formData.safeUntil}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="form-field">
                <label>Pickup Deadline *</label>
                <input
                  type="datetime-local"
                  name="pickupBy"
                  value={formData.pickupBy}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="form-field">
                <label>Storage Instructions</label>
                <input
                  type="text"
                  name="storageInstructions"
                  value={formData.storageInstructions}
                  onChange={handleInputChange}
                  placeholder="e.g. Keep refrigerated"
                />
              </div>

              <div className="form-field full-width">
                <label>Allergens</label>
                <input
                  type="text"
                  name="allergens"
                  value={formData.allergens}
                  onChange={handleInputChange}
                  placeholder="e.g. Peanuts, dairy, gluten (comma separated)"
                />
              </div>

              <div className="form-field full-width">
                <label>Pickup Address *</label>
                <input
                  type="text"
                  name="address"
                  value={formData.address}
                  onChange={handleInputChange}
                  placeholder="Enter complete pickup address"
                  required
                />
              </div>

              <div className="form-field">
                <label>City *</label>
                <input
                  type="text"
                  name="city"
                  value={formData.city}
                  onChange={handleInputChange}
                  placeholder="City"
                  required
                />
              </div>

              <div className="form-field">
                <label>State *</label>
                <input
                  type="text"
                  name="state"
                  value={formData.state}
                  onChange={handleInputChange}
                  placeholder="State"
                  required
                />
              </div>

              <div className="form-field">
                <label>PIN Code *</label>
                <input
                  type="text"
                  name="pincode"
                  value={formData.pincode}
                  onChange={handleInputChange}
                  placeholder="6-digit PIN code"
                  pattern="[0-9]{6}"
                  maxLength="6"
                  required
                />
              </div>

              <div className="form-field full-width">
                <label>Food Image URL</label>
                <input
                  type="url"
                  name="imageUrl"
                  value={formData.imageUrl}
                  onChange={handleInputChange}
                  placeholder="https://example.com/food-image.jpg"
                />
              </div>

            </div>

            <div className="food-form-actions">
              <button
                type="submit"
                className="add-food-button"
                disabled={submitting}
              >
                {submitting
                  ? 'Publishing...'
                  : formData.listingType === 'DONATION'
                    ? 'Publish Donation'
                    : 'Publish Sale Listing'}
              </button>

              <button
                type="button"
                className="cancel-food-button"
                onClick={() => {
                  setShowForm(false)
                  setFormError('')
                }}
                disabled={submitting}
              >
                Cancel
              </button>
            </div>

          </form>
        )}

        {loading && (
          <p className="donate-message">
            Loading available donations...
          </p>
        )}

        {error && (
          <p className="donate-message error-message">
            {error}
          </p>
        )}

        {!loading && !error && listings.length === 0 && (
          <div className="donate-empty">
            <Utensils size={38} />
            <h2>No donations available right now</h2>
            <p>Please check again later for available food donations.</p>
          </div>
        )}

        {!loading && !error && listings.length > 0 && (
          <>
            <div className="donate-results-heading">
              <h2>Available Donations</h2>
              <span>{listings.length} listing(s) found</span>
            </div>

            <div className="donate-grid">
              {listings.map((food) => (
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
                        {food.location.city}, {food.location.state}
                      </span>
                    </div>

                    <div className="donate-detail">
                      <Clock size={17} />
                      <span>
                        Pickup by: {new Date(food.pickupBy).toLocaleString()}
                      </span>
                    </div>

                    <div className="donate-card-footer">
                      <span>
                        Donated by {food.donor?.name || 'Food donor'}
                      </span>
                    </div>
                  </div>

                </article>
              ))}
            </div>
          </>
        )}

      </div>
    </section>
  )
}

export default DonateFood
