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
import { dismissLogoutWarning } from "@/services/session-revocation"
import type { AuthResponse, LoginCredentials } from "@/types/auth"
import type { User } from "@/types/user"

type AuthContextValue = {
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (credentials: LoginCredentials) => Promise<void>
  logout: () => void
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

  // O evento "storage" só chega às outras abas, não à que mudou a sessão.
  React.useEffect(() => {
    if (!user) {
      return
    }

    function handleSessionChange() {
      // Recarregar descarta o cache e os pedidos em andamento da conta anterior.
      // Sem sessão, o proxy leva para o login.
      if (getStoredUser()?.id !== user?.id) {
        window.location.reload()
      }
    }

    window.addEventListener("storage", handleSessionChange)
    // A sessão pode ter mudado antes de o evento ser ouvido.
    handleSessionChange()

    return () => window.removeEventListener("storage", handleSessionChange)
  }, [user])

  const persistSession = React.useCallback((response: AuthResponse) => {
    // Descarta dados em cache e o aviso de logout do usuário anterior.
    queryClient.clear()
    dismissLogoutWarning()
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

  const logout = React.useCallback(() => {
    const refreshToken = getRefreshToken()

    clearSession()
    queryClient.clear()
    setUser(null)

    // A sessão local já foi encerrada: não espera a API nem depende dela.
    void authService.logout(refreshToken)
  }, [queryClient])

  const value = React.useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: !!user,
      isLoading,
      login,
      logout,
    }),
    [isLoading, login, logout, user]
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
