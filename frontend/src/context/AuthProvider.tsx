import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'

import { login as loginRequest, getProfile } from '../api/auth'
import { TOKEN_KEY } from '../api/client'
import type { AuthCredentials, User } from '../types'
import { AuthContext } from './auth-context'

interface AuthProviderProps {
  children: ReactNode
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    let active = true

    async function restoreSession() {
      try {
        const token = localStorage.getItem(TOKEN_KEY)

        if (token) {
          const profile = await getProfile()

          if (active) {
            setUser(profile)
          }
        }
      } catch {
        if (active) {
          localStorage.removeItem(TOKEN_KEY)
          setUser(null)
        }
      } finally {
        if (active) {
          setIsLoading(false)
        }
      }
    }

    void restoreSession()

    return () => {
      active = false
    }
  }, [])

  async function login(credentials: AuthCredentials) {
    const response = await loginRequest(credentials)

    localStorage.setItem(TOKEN_KEY, response.access_token)

    try {
      const profile = await getProfile()
      setUser(profile)
    } catch (error) {
      localStorage.removeItem(TOKEN_KEY)
      setUser(null)
      throw error
    }
  }

  function logout() {
    localStorage.removeItem(TOKEN_KEY)
    setUser(null)
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: user !== null,
        isAdmin: user?.role === 'admin',
        isLoading,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}