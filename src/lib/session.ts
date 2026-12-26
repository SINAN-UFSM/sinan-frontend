import {
  AUTH_REFRESH_TOKEN_KEY,
  AUTH_TOKEN_KEY,
  AUTH_USER_KEY,
} from "@/lib/constants"
import type { AuthResponse, AuthTokens } from "@/types/auth"
import type { User } from "@/types/user"

function writeTokenCookie(value: string, maxAge: number) {
  const secure = window.location.protocol === "https:" ? "; Secure" : ""

  document.cookie = `${AUTH_TOKEN_KEY}=${value}; path=/; max-age=${maxAge}; SameSite=Lax${secure}`
}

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

export function saveTokens({ token, refreshToken }: AuthTokens) {
  window.localStorage.setItem(AUTH_TOKEN_KEY, token)
  window.localStorage.setItem(AUTH_REFRESH_TOKEN_KEY, refreshToken)
  // O proxy.ts só enxerga cookies; o Axios lê o token do localStorage.
  writeTokenCookie(token, 86400)
}

export function saveSession({ user, ...tokens }: AuthResponse) {
  saveTokens(tokens)
  window.localStorage.setItem(AUTH_USER_KEY, JSON.stringify(user))
}

export function clearSession() {
  window.localStorage.removeItem(AUTH_TOKEN_KEY)
  window.localStorage.removeItem(AUTH_REFRESH_TOKEN_KEY)
  window.localStorage.removeItem(AUTH_USER_KEY)
  writeTokenCookie("", 0)
}
