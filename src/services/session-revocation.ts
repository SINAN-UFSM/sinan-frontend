import axios from "axios"

import { API_BASE_URL } from "@/lib/constants"
import { getAccessToken } from "@/lib/session"

const UNCONFIRMED_LOGOUT_KEY = "sinan.unconfirmed_logout"
const REQUEST_TIMEOUT_MS = 5_000
const RETRY_DELAYS_MS = [1_000, 3_000]

const listeners = new Set<() => void>()

// Revogações do último logout desta aba. Um novo login troca o conjunto, e o
// resultado das anteriores deixa de afetar o aviso.
let pending = new Set<Promise<void>>()
let hasFailed = false
// Revogações sem aviso, também aguardadas antes de recarregar a página.
const silentRevocations = new Set<Promise<unknown>>()

function notifyListeners() {
  listeners.forEach((listener) => listener())
}

export function subscribeToLogoutWarning(listener: () => void) {
  listeners.add(listener)

  return () => {
    listeners.delete(listener)
  }
}

export function hasLogoutWarning() {
  return (
    pending.size === 0 &&
    window.sessionStorage.getItem(UNCONFIRMED_LOGOUT_KEY) !== null
  )
}

export function dismissLogoutWarning() {
  pending = new Set()
  hasFailed = false
  window.sessionStorage.removeItem(UNCONFIRMED_LOGOUT_KEY)
  notifyListeners()
}

/** Aguarda as revogações em andamento, que uma recarga da página perderia. */
export async function waitForRevocations() {
  await Promise.all([...pending, ...silentRevocations])
}

function isTransientFailure(error: unknown) {
  if (!axios.isAxiosError(error)) {
    return false
  }

  const status = error.response?.status

  return !status || status >= 500 || status === 408 || status === 429
}

async function requestRevocation(refreshToken: string) {
  for (let attempt = 0; ; attempt++) {
    try {
      // Sem a instância `api`: um 401 não pode acionar a renovação, nem o token
      // de uma sessão iniciada depois pode ir junto nas novas tentativas.
      await axios.post(
        `${API_BASE_URL}/auth/logout`,
        { refresh: refreshToken },
        {
          timeout: REQUEST_TIMEOUT_MS,
          // Com keepalive, o pedido já enviado sobrevive ao fechamento da aba.
          adapter: "fetch",
          fetchOptions: { keepalive: true },
        }
      )

      return true
    } catch (error) {
      if (!isTransientFailure(error) || attempt >= RETRY_DELAYS_MS.length) {
        return false
      }
    }

    const delay = RETRY_DELAYS_MS[attempt]
    await new Promise((resolve) => setTimeout(resolve, delay))
  }
}

/**
 * Revoga um refresh token que a pessoa não chegou a usar ou que a API deixou de
 * aceitar. Ela não clicou em "Sair", então uma falha não vira aviso.
 */
export function discardRefreshToken(refreshToken: string) {
  const revocation = requestRevocation(refreshToken).finally(() =>
    silentRevocations.delete(revocation)
  )

  silentRevocations.add(revocation)
}

/**
 * Revoga no servidor o refresh token de uma sessão já encerrada neste
 * navegador. Nunca rejeita: a falha vira o aviso da tela de login.
 *
 * O token fica só em memória. O `sessionStorage` guarda apenas que falta a
 * confirmação, para o aviso aparecer se a página for recarregada no meio.
 */
export function revokeRefreshToken(refreshToken: string): Promise<void> {
  // Com outra sessão ativa, um aviso sobre a anterior só confundiria.
  if (getAccessToken()) {
    return requestRevocation(refreshToken).then(() => undefined)
  }

  const group = pending

  const revocation = requestRevocation(refreshToken).then((isConfirmed) => {
    group.delete(revocation)

    if (group !== pending) {
      return
    }

    // Outra aba pode ter iniciado uma sessão durante as tentativas.
    if (!isConfirmed && !getAccessToken()) {
      hasFailed = true
    }

    if (group.size === 0 && !hasFailed) {
      window.sessionStorage.removeItem(UNCONFIRMED_LOGOUT_KEY)
    }

    notifyListeners()
  })

  group.add(revocation)
  window.sessionStorage.setItem(UNCONFIRMED_LOGOUT_KEY, "1")
  notifyListeners()

  return revocation
}
