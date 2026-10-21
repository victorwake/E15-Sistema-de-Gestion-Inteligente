"use client"

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from "react"
import { adminLogin as apiAdminLogin } from "@/lib/api"
import type { User, AuthState } from "@/types"

type AuthContextType = AuthState & {
  ready: boolean
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>
  logout: () => void
  getAuthHeaders: () => Record<string, string>
  getAdminHeaders: () => Record<string, string>
  loginJustCompleted: boolean
  consumeLoginEvent: () => void
}

const AuthContext = createContext<AuthContextType | null>(null)

const STORAGE_KEY = "tecba_auth"
const ADMIN_ROLE_ID = 99

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [token, setToken] = useState<string | null>(null)
  const [ready, setReady] = useState(false)
  const [loginJustCompleted, setLoginJustCompleted] = useState(false)

  const isAuthenticated = !!token && !!user
  const isAdmin = isAuthenticated && (user?.role_id === ADMIN_ROLE_ID || user?.hash === "admin")

  const getAuthHeaders = useCallback((): Record<string, string> => {
    if (!token) return {}
    return { Authorization: `Bearer ${token}` }
  }, [token])

  const getAdminHeaders = useCallback((): Record<string, string> => {
    if (!token) return {}
    return { "X-Admin-Key": token }
  }, [token])

  const logout = useCallback(() => {
    setUser(null)
    setToken(null)
    localStorage.removeItem(STORAGE_KEY)
  }, [])

  const login = useCallback(async (email: string, password: string) => {
    const result = await apiAdminLogin({ email, password })
    if (!result) {
      return { success: false, error: "Credenciales inválidas o API no disponible" }
    }

    const { token: newToken, user: fullUser } = result
    setToken(newToken)
    setUser(fullUser)
    setLoginJustCompleted(true)
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        token: newToken,
        user: fullUser,
      }),
    )

    return { success: true }
  }, [])

  const consumeLoginEvent = useCallback(() => {
    setLoginJustCompleted(false)
  }, [])

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      if (stored) {
        const parsed = JSON.parse(stored)
        if (parsed.token && parsed.user) {
          setToken(parsed.token)
          setUser(parsed.user)
        }
      }
    } catch {
      localStorage.removeItem(STORAGE_KEY)
    } finally {
      setReady(true)
    }
  }, [])

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated,
        isAdmin,
        ready,
        login,
        logout,
        getAuthHeaders,
        getAdminHeaders,
        loginJustCompleted,
        consumeLoginEvent,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error("useAuth must be used within AuthProvider")
  return ctx
}
