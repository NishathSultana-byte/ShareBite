
const API_URL = 'http://localhost:5000/api/auth/profile'

// Get logged-in user's profile
export const getProfile = async (token) => {
  const response = await fetch(API_URL, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })

  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.message || 'Unable to load profile')
  }

  return data.user
}

// Update logged-in user's profile
export const updateProfile = async (name, token) => {
  const response = await fetch(API_URL, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ name }),
  })

  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.message || 'Unable to update profile')
  }

  return data.user
}

// Change account password
export const changePassword = async (passwordData, token) => {
  const response = await fetch(
    'http://localhost:5000/api/auth/change-password',
    {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(passwordData),
    }
  )

  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.message || 'Unable to change password')
  }

  return data
}
