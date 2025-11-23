// src/authContext.tsx
import React, { createContext, useContext, useState, useEffect, type ReactNode } from 'react'
import { authApi, usersApi, type LoginResponse } from './api'

interface AuthContextValue {
  user: LoginResponse | null
  login: (email: string, password: string) => Promise<void>
  logout: () => void
  refreshUser: () => Promise<void>
  isAuthenticated: boolean
  loading: boolean
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<LoginResponse | null>(null)
  const [loading, setLoading] = useState(true)

  // Check for stored user on mount
  useEffect(() => {
    const storedUser = localStorage.getItem('hiveshare_user')
    if (storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser)
        // Check if user has 'id' field (new format) or 'userId' (old format)
        if (parsedUser.userId && !parsedUser.id) {
          // Migrate old format to new format
          parsedUser.id = parsedUser.userId
          delete parsedUser.userId
          localStorage.setItem('hiveshare_user', JSON.stringify(parsedUser))
        }
        // Only set user if it has an id field
        if (parsedUser.id) {
          setUser(parsedUser)
        } else {
          // Invalid user format, clear it
          localStorage.removeItem('hiveshare_user')
        }
      } catch (e) {
        console.error('Failed to parse stored user', e)
        localStorage.removeItem('hiveshare_user')
      }
    }
    setLoading(false)
  }, [])

  const login = async (email: string, password: string) => {
    try {
      const response = await authApi.login({ schoolEmail: email, password })
      setUser(response)
      localStorage.setItem('hiveshare_user', JSON.stringify(response))
    } catch (error) {
      console.error('Login failed:', error)
      throw error
    }
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem('hiveshare_user')
  }

  const refreshUser = async () => {
    if (!user) {
      return
    }
    try {
      const updatedUser = await usersApi.getById(user.id)
      const loginResponse: LoginResponse = {
        id: updatedUser.id,
        name: updatedUser.name,
        creditScore: updatedUser.creditScore,
      }
      setUser(loginResponse)
      localStorage.setItem('hiveshare_user', JSON.stringify(loginResponse))
    } catch (error) {
      console.error('Failed to refresh user info:', error)
    }
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        logout,
        refreshUser,
        isAuthenticated: !!user,
        loading,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}

