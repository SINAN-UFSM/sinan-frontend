import axios, { AxiosError } from "axios"

import { API_BASE_URL, ROUTES } from "@/lib/constants"
import { getLoginPath } from "@/lib/routes"
import {
  clearSession,
  getAccessToken,
  getRefreshToken,
  getStoredUser,
  saveTokens,
} from "@/lib/session"
import {
  discardRefreshToken,
  revokeRefreshToken,
  waitForRevocations,
} from "@/services/session-revocation"
import type { ApiErrorResponse } from "@/types/api"
import type { AuthTokens } from "@/types/auth"

declare module "axios" {
  export interface AxiosRequestConfig {
    /** Um 401 nesta requisição não renova nem encerra a sessão. */
    skipAuthRefresh?: boolean
    /** Marca a requisição já repetida após uma renovação. */
    isAuthRetry?: boolean
    /** Conta que fez a requisição. */
    userId?: string
  }
}

/** Resposta da API para qualquer erro interno (status 500). */
const INTERNAL_ERROR = "Internal server error"
const REFRESH_LOCK = "sinan.refresh"
const REFRESH_TIMEOUT_MS = 15_000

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
    config.userId = getStoredUser()?.id
  }

  return config
})

function redirectToLogin() {
  if (window.location.pathname !== ROUTES.login) {
    window.location.assign(getLoginPath(window.location.pathname))
  }
}

/** O redirecionamento recarrega a página e perderia as revogações em andamento. */
function redirectAfterRevocations() {
  void waitForRevocations().then(() => {
    // Com um novo login em andamento ou concluído, não há o que redirecionar.
    if (!getAccessToken()) {
      redirectToLogin()
    }
  })
}

function isUnauthorized(error: unknown) {
  return axios.isAxiosError(error) && error.response?.status === 401
}

/**
 * Troca o par de tokens e devolve o novo token de acesso, ou `null` se a
 * sessão acabou. Falhas de rede ou do servidor são lançadas e não encerram a
 * sessão: o refresh token ainda pode ser válido.
 */
async function refreshTokens(rejectedToken: string | null) {
  const currentToken = getAccessToken()

  // Outra requisição ou outra aba já renovou.
  if (currentToken && currentToken !== rejectedToken) {
    return currentToken
  }

  const refreshToken = getRefreshToken()

  if (!refreshToken) {
    clearSession()
    return null
  }

  // Um logout ou novo login durante a espera troca o refresh token guardado.
  const isSameSession = () => getRefreshToken() === refreshToken

  try {
    const { data } = await api.post<AuthTokens>(
      "/auth/refresh",
      { refresh: refreshToken },
      { skipAuthRefresh: true, timeout: REFRESH_TIMEOUT_MS }
    )

    if (isSameSession()) {
      saveTokens(data)
      return data.token
    }

    // O logout revogou só o token antigo; o novo precisa ser revogado aqui.
    void revokeRefreshToken(data.refreshToken)
  } catch (error) {
    if (!isUnauthorized(error)) {
      throw error
    }

    if (isSameSession()) {
      clearSession()
    }
  }

  return null
}

let pendingRefresh: Promise<string | null> | null = null

/**
 * O refresh token é de uso único, então só pode haver uma renovação por vez:
 * a promise é compartilhada na aba e a trava coordena as abas entre si.
 */
function renewAccessToken(rejectedToken: string | null) {
  if (!pendingRefresh) {
    const refresh = () => refreshTokens(rejectedToken)

    const renew = async () => {
      try {
        // Web Locks só existe em contexto seguro (HTTPS ou localhost).
        return "locks" in navigator
          ? await navigator.locks.request(REFRESH_LOCK, refresh)
          : await refresh()
      } finally {
        pendingRefresh = null
      }
    }

    pendingRefresh = renew()
  }

  return pendingRefresh
}

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<ApiErrorResponse>) => {
    const { config } = error

    if (
      !isUnauthorized(error) ||
      !config ||
      config.skipAuthRefresh ||
      typeof window === "undefined"
    ) {
      return Promise.reject(error)
    }

    const authorization = config.headers.get("Authorization")
    const rejectedToken =
      typeof authorization === "string"
        ? authorization.replace(/^Bearer /, "")
        : null

    // O token recém-renovado também foi recusado: não adianta insistir.
    if (config.isAuthRetry) {
      // Um login feito durante a espera, nesta ou em outra aba, não é afetado.
      if (getAccessToken() === rejectedToken) {
        const refreshToken = getRefreshToken()

        clearSession()

        if (refreshToken) {
          discardRefreshToken(refreshToken)
        }

        redirectAfterRevocations()
      }

      return Promise.reject(error)
    }

    const token = await renewAccessToken(rejectedToken)

    if (!token) {
      redirectAfterRevocations()
      return Promise.reject(error)
    }

    // Outra aba pode ter entrado com outra conta: não repete em nome dela.
    if (config.userId !== getStoredUser()?.id) {
      return Promise.reject(error)
    }

    config.headers.set("Authorization", `Bearer ${token}`)

    return api.request({ ...config, isAuthRetry: true })
  }
)

export function getApiErrorMessage(error: unknown) {
  if (axios.isAxiosError<ApiErrorResponse>(error)) {
    // Só a resposta da própria API: em um timeout do proxy, a operação pode ter
    // sido concluída, e repetir duplicaria o registro.
    if (error.response?.data?.error === INTERNAL_ERROR) {
      return "Não foi possível concluir a operação. Tente novamente."
    }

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
