
const API_URL = 'http://localhost:5000/api/listings'

// Fetch food listings
export const getListings = async (type, city = '') => {
  const params = new URLSearchParams()

  if (type) {
    params.append('type', type)
  }

  if (city) {
    params.append('city', city)
  }

  const response = await fetch(`${API_URL}?${params.toString()}`)
  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.message || 'Unable to fetch food listings')
  }

  return data.listings
}

// Create a new food listing
export const createListing = async (listingData, token) => {
  const response = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(listingData),
  })

  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.message || 'Unable to create food listing')
  }

  return data.listing
}
