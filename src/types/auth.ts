import type { User } from "@/types/user"

export type LoginCredentials = {
  email: string
  password: string
}

export type RegisterCredentials = {
  name: string
  email: string
  password: string
  password_confirmation: string
}

export type AuthTokens = {
  token: string
  refreshToken: string
}

export type AuthResponse = AuthTokens & {
  user: User
}
