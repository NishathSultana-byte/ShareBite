
import { useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  Utensils,
  LogIn,
  UserPlus,
  UserRound,
  LogOut,
  ChevronDown,
  ClipboardList,
  Package,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'

function MainLayout() {
  const { user, isAuthenticated, logout } = useAuth()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)

  const userRoles = Array.isArray(user?.roles)
    ? user.roles
    : [user?.role || user?.roles].filter(Boolean)

  const isBuyer = userRoles.includes('BUYER')
  const isNGO = userRoles.includes('NGO')
  const isDonor = userRoles.includes('DONOR_SELLER')

  const handleLogout = () => {
    logout()
    setMenuOpen(false)
    navigate('/')
  }

  return (
    <>
      <header className="navbar">
        <Link to="/" className="brand">
          <Utensils size={25} />
          <span>ShareBite</span>
        </Link>

        <nav className="nav-links">
          <NavLink to="/">Home</NavLink>
          <NavLink to="/donate">Donate Food</NavLink>
          <NavLink to="/buy">Buy Surplus</NavLink>
        </nav>

        <div className="nav-actions">
          {isAuthenticated ? (
            <div className="profile-menu">
              <button
                type="button"
                className="profile-button"
                onClick={() => setMenuOpen(!menuOpen)}
              >
                <UserRound size={19} />
                <span>{user.name}</span>
                <ChevronDown size={16} />
              </button>

              {menuOpen && (
                <div className="profile-dropdown">
                  <div className="profile-info">
                    <strong>{user.name}</strong>
                    <span>{user.email}</span>
                  </div>

                  <Link
                    to="/profile"
                    className="profile-dropdown-link"
                    onClick={() => setMenuOpen(false)}
                  >
                    <UserRound size={16} />
                    My Profile
                  </Link>

                  {(isBuyer || isNGO) && (
                    <Link
                      to="/reservations"
                      className="profile-dropdown-link"
                      onClick={() => setMenuOpen(false)}
                    >
                      <ClipboardList size={16} />
                      My Reservations
                    </Link>
                  )}

                  {isDonor && (
                    <Link
                      to="/donor-dashboard"
                      className="profile-dropdown-link"
                      onClick={() => setMenuOpen(false)}
                    >
                      <Package size={16} />
                      Donor Reservation Management
                    </Link>
                  )}

                  <button type="button" onClick={handleLogout}>
                    <LogOut size={16} />
                    Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="auth-buttons">
              <Link to="/register" className="register-button">
                <UserPlus size={17} />
                Register
              </Link>

              <Link to="/login" className="login-button">
                <LogIn size={17} />
                Login
              </Link>
            </div>
          )}
        </div>
      </header>

      <main>
        <Outlet />
      </main>

      <footer className="footer">
        <p>ShareBite © 2026. Rescue Food. Reduce Waste.</p>
        <p>Making surplus food accessible to everyone.</p>
      </footer>
    </>
  )
}

export default MainLayout
