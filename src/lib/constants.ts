export const APP_NAME = "SINAN"

export const AUTH_TOKEN_KEY = "sinan.token"
export const AUTH_REFRESH_TOKEN_KEY = "sinan.refresh_token"
export const AUTH_USER_KEY = "sinan.user"

export const ROUTES = {
  home: "/",
  login: "/login",
  register: "/cadastro",
  dashboard: "/dashboard",
  notifications: "/notifications",
  patients: "/patients",
  units: "/units",
  reports: "/reports",
  settings: "/settings",
} as const

// Mesma origem do frontend: o next.config.ts repassa as chamadas ao backend.
export const API_BASE_URL = "/api/v1"

export const USE_MOCKS = process.env.NEXT_PUBLIC_USE_MOCKS !== "false"
