
import { useEffect, useState } from 'react'
import {
  UserRound,
  Mail,
  ShieldCheck,
  Pencil,
  Check,
  X,
  BadgeCheck,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import {
  getProfile,
  updateProfile,
  changePassword,
} from '../services/profileService'

function Profile() {
  const { user, token, saveAuth } = useAuth()

  const [profile, setProfile] = useState(null)
  const [name, setName] = useState('')
  const [editing, setEditing] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [passwordData, setPasswordData] = useState({
  currentPassword: '',
  newPassword: '',
  confirmPassword: '',
})

const [passwordMessage, setPasswordMessage] = useState('')
const [passwordError, setPasswordError] = useState('')
const [passwordLoading, setPasswordLoading] = useState(false)

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const data = await getProfile(token)
        setProfile(data)
        setName(data.name)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    loadProfile()
  }, [token])

  const handleSave = async (e) => {
    e.preventDefault()
    setError('')
    setMessage('')
    setSaving(true)

    try {
      const updatedUser = await updateProfile(name, token)

      setProfile(updatedUser)
      setName(updatedUser.name)

      saveAuth({
        token,
        user: { ...user, ...updatedUser },
      })

      setEditing(false)
      setMessage('Your profile has been updated!')
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }
  const handlePasswordChange = async (e) => {
  e.preventDefault()
  setPasswordError('')
  setPasswordMessage('')
  setPasswordLoading(true)

  try {
    const result = await changePassword(passwordData, token)

    setPasswordMessage(result.message)

    setPasswordData({
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    })
  } catch (err) {
    setPasswordError(err.message)
  } finally {
    setPasswordLoading(false)
  }
}

  if (loading) {
    return <section className="profile-page">Loading your profile...</section>
  }

  if (!profile) {
    return (
      <section className="profile-page">
        <p className="error-message">{error || 'Unable to load profile.'}</p>
      </section>
    )
  }

  return (
    <section className="profile-page">
      <div className="profile-container">

        <div className="profile-heading">
          <span>YOUR ACCOUNT</span>
          <h1>My Profile</h1>
          <p>Manage your personal information and account settings.</p>
        </div>

        {message && <p className="profile-success">{message}</p>}
        {error && <p className="error-message">{error}</p>}

        <div className="profile-card">

          <div className="profile-banner">
            <div className="profile-avatar">
              <UserRound size={38} />
            </div>

            <div className="profile-identity">
              <h2>{profile.name}</h2>
              <p>{profile.email}</p>
              <span className="verified-badge">
                <BadgeCheck size={15} />
                {profile.isEmailVerified ? 'Email Verified' : 'Not Verified'}
              </span>
            </div>
          </div>

          <div className="profile-content">

            <div className="profile-section-heading">
              <h3>Personal Information</h3>
              <p>Your registered account details.</p>
            </div>

            <form onSubmit={handleSave}>
              <div className="profile-info-grid">

                <div className="profile-info-box">
                  <label><UserRound size={16} /> Full Name</label>
                  {editing ? (
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      maxLength={80}
                      required
                    />
                  ) : (
                    <p>{profile.name}</p>
                  )}
                </div>

                <div className="profile-info-box">
                  <label><Mail size={16} /> Email Address</label>
                  <p>{profile.email}</p>
                </div>

                <div className="profile-info-box">
                  <label><ShieldCheck size={16} /> Account Type</label>
                  <p>{profile.roles.join(', ')}</p>
                </div>

                <div className="profile-info-box">
                  <label><BadgeCheck size={16} /> NGO Verification</label>
                  <p>{profile.verificationStatus}</p>
                </div>

              </div>

              <div className="profile-actions">
                {editing ? (
                  <>
                    <button type="submit" disabled={saving || !name.trim()}>
                      <Check size={17} />
                      {saving ? 'Saving...' : 'Save Changes'}
                    </button>

                    <button
                      type="button"
                      className="profile-cancel"
                      onClick={() => {
                        setName(profile.name)
                        setEditing(false)
                        setError('')
                      }}
                    >
                      <X size={17} /> Cancel
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => setEditing(true)}
                  >
                    <Pencil size={17} /> Edit Profile
                  </button>
                )}
              </div>
            </form>

<div className="password-section">
  <div className="profile-section-heading">
    <h3>Change Password</h3>
    <p>Keep your account secure with a new password.</p>
  </div>

  <form onSubmit={handlePasswordChange}>
    <div className="password-fields">
      <div className="profile-info-box">
        <label>Current Password</label>
        <input
          type="password"
          value={passwordData.currentPassword}
          onChange={(e) =>
            setPasswordData({
              ...passwordData,
              currentPassword: e.target.value,
            })
          }
          required
        />
      </div>

      <div className="profile-info-box">
        <label>New Password</label>
        <input
          type="password"
          value={passwordData.newPassword}
          onChange={(e) =>
            setPasswordData({
              ...passwordData,
              newPassword: e.target.value,
            })
          }
          minLength={8}
          required
        />
      </div>

      <div className="profile-info-box">
        <label>Confirm New Password</label>
        <input
          type="password"
          value={passwordData.confirmPassword}
          onChange={(e) =>
            setPasswordData({
              ...passwordData,
              confirmPassword: e.target.value,
            })
          }
          minLength={8}
          required
        />
      </div>
    </div>

    {passwordError && (
      <p className="error-message">{passwordError}</p>
    )}

    {passwordMessage && (
      <p className="profile-success">{passwordMessage}</p>
    )}

    <div className="profile-actions">
      <button type="submit" disabled={passwordLoading}>
        {passwordLoading ? 'Updating...' : 'Update Password'}
      </button>
    </div>
  </form>
</div>

          </div>
        </div>

        <p className="profile-security-note">
          <ShieldCheck size={17} />
          Your account information is securely stored in ShareBite.
        </p>

      </div>
    </section>
  )
}

export default Profile
