import axios, { AxiosError } from "axios"

import { API_BASE_URL, ROUTES } from "@/lib/constants"
import { getLoginPath } from "@/lib/routes"
import { clearSession, getAccessToken } from "@/lib/session"
import type { ApiErrorResponse } from "@/types/api"

export const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    Accept: "application/json",
    "Content-Type": "application/json",
  },
})

api.interceptors.request.use((config) => {
  if (typeof window === "undefined") {
    return config
  }

  const token = getAccessToken()

  if (token && !config.headers.has("Authorization")) {
    config.headers.Authorization = `Bearer ${token}`
  }

  return config
})

api.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ApiErrorResponse>) => {
    if (error.response?.status === 401 && typeof window !== "undefined") {
      clearSession()

      if (window.location.pathname !== ROUTES.login) {
        window.location.assign(getLoginPath(window.location.pathname))
      }
    }

    return Promise.reject(error)
  }
)

export function getApiErrorMessage(error: unknown) {
  if (axios.isAxiosError<ApiErrorResponse>(error)) {
    return (
      error.response?.data?.error ??
      error.response?.data?.message ??
      "Erro ao comunicar com a API"
    )
  }

  if (error instanceof Error) {
    return error.message
  }

  return "Erro inesperado"
}
