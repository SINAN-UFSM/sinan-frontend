import axios from "axios"

import { USE_MOCKS } from "@/lib/constants"
import { api } from "@/services/api"
import type {
  AuthResponse,
  AuthTokens,
  LoginCredentials,
} from "@/types/auth"
import type { User } from "@/types/user"

const mockUser: User = {
  id: "00000000-0000-4000-8000-000000000001",
  name: "Administrador",
  email: "admin@sinan.local",
  role: "admin",
  unitId: "00000000-0000-4000-8000-000000000001",
}

export const authService = {
  async login(credentials: LoginCredentials) {
    if (USE_MOCKS) {
      return {
        token: "mock-token",
        refreshToken: "mock-refresh-token",
        user: {
          ...mockUser,
          email: credentials.email,
        },
      } satisfies AuthResponse
    }

    let tokens: AuthTokens

    try {
      const response = await api.post<AuthTokens>(
        "/auth/login",
        credentials,
        { skipAuthRefresh: true }
      )
      tokens = response.data
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 401) {
        throw new Error("E-mail ou senha inválidos")
      }

      throw error
    }

    try {
      // A sessão só é salva depois, então o token vai explícito aqui.
      const { data: user } = await api.get<User>("/auth/me", {
        headers: { Authorization: `Bearer ${tokens.token}` },
        skipAuthRefresh: true,
      })

      return { ...tokens, user } satisfies AuthResponse
    } catch {
      throw new Error(
        "Não foi possível carregar os dados do usuário. Tente novamente."
      )
    }
  },

  async logout(refreshToken: string | null) {
    if (USE_MOCKS || !refreshToken) {
      return
    }

    await api.post(
      "/auth/logout",
      { refresh: refreshToken },
      // Um 401 aqui não pode acionar o interceptor, que apagaria uma sessão
      // iniciada enquanto a revogação ainda estava pendente.
      { validateStatus: () => true }
    )
  },
}
