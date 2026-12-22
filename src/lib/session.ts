import {
  AUTH_REFRESH_TOKEN_KEY,
  AUTH_TOKEN_KEY,
  AUTH_USER_KEY,
} from "@/lib/constants"
import type { AuthResponse } from "@/types/auth"
import type { User } from "@/types/user"

export function getAccessToken() {
  return window.localStorage.getItem(AUTH_TOKEN_KEY)
}

export function getRefreshToken() {
  return window.localStorage.getItem(AUTH_REFRESH_TOKEN_KEY)
}

export function getStoredUser(): User | null {
  const storedUser = window.localStorage.getItem(AUTH_USER_KEY)

  if (!storedUser || !getAccessToken()) {
    return null
  }

  try {
    return JSON.parse(storedUser) as User
  } catch {
    clearSession()
    return null
  }
}

export function saveSession({ token, refreshToken, user }: AuthResponse) {
  window.localStorage.setItem(AUTH_TOKEN_KEY, token)
  window.localStorage.setItem(AUTH_REFRESH_TOKEN_KEY, refreshToken)
  window.localStorage.setItem(AUTH_USER_KEY, JSON.stringify(user))
  // O proxy.ts só enxerga cookies; o Axios lê o token do localStorage.
  document.cookie = `${AUTH_TOKEN_KEY}=${token}; path=/; max-age=86400; SameSite=Lax`
}

export function clearSession() {
  window.localStorage.removeItem(AUTH_TOKEN_KEY)
  window.localStorage.removeItem(AUTH_REFRESH_TOKEN_KEY)
  window.localStorage.removeItem(AUTH_USER_KEY)
  document.cookie = `${AUTH_TOKEN_KEY}=; path=/; max-age=0; SameSite=Lax`
}
