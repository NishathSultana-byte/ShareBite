
import { createContext, useContext, useState } from 'react'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('sharebiteUser')
    return savedUser ? JSON.parse(savedUser) : null
  })

  const [token, setToken] = useState(() => {
    return localStorage.getItem('sharebiteToken')
  })

  const saveAuth = (data) => {
    localStorage.setItem('sharebiteToken', data.token)
    localStorage.setItem('sharebiteUser', JSON.stringify(data.user))

    setToken(data.token)
    setUser(data.user)
  }

  const logout = () => {
    localStorage.removeItem('sharebiteToken')
    localStorage.removeItem('sharebiteUser')

    setToken(null)
    setUser(null)
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: Boolean(token && user),
        saveAuth,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
