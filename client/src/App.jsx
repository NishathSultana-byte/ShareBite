
import { BrowserRouter, Routes, Route } from 'react-router-dom'

import MainLayout from './layouts/MainLayout'
import Home from './pages/Home'
import DonateFood from './pages/DonateFood'
import BuySurplus from './pages/BuySurplus'
import Login from './pages/Login'
import Register from './pages/Register'
import Profile from './pages/Profile'
import MyReservations from './pages/MyReservations'
import DonorDashboard from './pages/DonorDashboard'
import NGODashboard from './pages/NGODashboard'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<MainLayout />}>
          <Route index element={<Home />} />
          <Route path="donate" element={<DonateFood />} />
          <Route path="buy" element={<BuySurplus />} />
          <Route path="login" element={<Login />} />
          <Route path="register" element={<Register />} />
          <Route path="profile" element={<Profile />} />
          <Route path="reservations" element={<MyReservations />} />
          <Route path="donor-dashboard" element={<DonorDashboard />} />
          <Route path="/ngo-dashboard" element={<NGODashboard />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
