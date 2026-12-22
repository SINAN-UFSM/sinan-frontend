"use client"

import * as React from "react"
import { useQueryClient } from "@tanstack/react-query"

import { ROUTES } from "@/lib/constants"
import {
  clearSession,
  getRefreshToken,
  getStoredUser,
  saveSession,
} from "@/lib/session"
import { authService } from "@/services/auth.service"
import type {
  AuthResponse,
  LoginCredentials,
  RegisterCredentials,
} from "@/types/auth"
import type { User } from "@/types/user"

type AuthContextValue = {
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (credentials: LoginCredentials) => Promise<void>
  register: (credentials: RegisterCredentials) => Promise<void>
  logout: () => Promise<void>
}

const AuthContext = React.createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const queryClient = useQueryClient()
  const [user, setUser] = React.useState<User | null>(null)
  const [isLoading, setIsLoading] = React.useState(true)

  React.useEffect(() => {
    setUser(getStoredUser())
    setIsLoading(false)
  }, [])

  const persistSession = React.useCallback((response: AuthResponse) => {
    // Descarta dados em cache do usuário anterior.
    queryClient.clear()
    saveSession(response)
    setUser(response.user)
  }, [queryClient])

  const login = React.useCallback(async (credentials: LoginCredentials) => {
    setIsLoading(true)

    try {
      const response = await authService.login(credentials)
      persistSession(response)
    } finally {
      setIsLoading(false)
    }
  }, [persistSession])

  const register = React.useCallback(
    async (credentials: RegisterCredentials) => {
      setIsLoading(true)

      try {
        const response = await authService.register(credentials)
        persistSession(response)
      } finally {
        setIsLoading(false)
      }
    },
    [persistSession]
  )

  const logout = React.useCallback(async () => {
    setIsLoading(true)

    try {
      await authService.logout(getRefreshToken())
    } catch {
      // A sessão local é encerrada mesmo se a API não responder.
    } finally {
      clearSession()
      setUser(null)
      setIsLoading(false)
    }
  }, [])

  const value = React.useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: !!user,
      isLoading,
      login,
      register,
      logout,
    }),
    [isLoading, login, logout, register, user]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = React.useContext(AuthContext)

  if (!context) {
    throw new Error("useAuth must be used within <AuthProvider>")
  }

  return context
}

export function redirectToLogin() {
  window.location.assign(ROUTES.login)
}
