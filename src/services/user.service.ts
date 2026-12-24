import axios from "axios"

import { USE_MOCKS } from "@/lib/constants"
import { api } from "@/services/api"
import type { ApiErrorResponse } from "@/types/api"
import type { CreateUserInput, User } from "@/types/user"

const EMAIL_IN_USE_MESSAGE = "Já existe um usuário com este e-mail"

const mockUsers: User[] = []

export const userService = {
  async create({ name, email, password, role, unitId }: CreateUserInput) {
    if (USE_MOCKS) {
      if (mockUsers.some((user) => user.email === email)) {
        throw new Error(EMAIL_IN_USE_MESSAGE)
      }

      const createdUser: User = {
        id: String(Date.now()),
        name,
        email,
        role,
        unitId,
      }

      mockUsers.push(createdUser)

      return createdUser
    }

    try {
      const response = await api.post<User>("/users", {
        name,
        email,
        password,
        role,
        unitId,
      })
      return response.data
    } catch (error) {
      if (
        axios.isAxiosError<ApiErrorResponse>(error) &&
        error.response?.data?.error === "Email is already in use"
      ) {
        throw new Error(EMAIL_IN_USE_MESSAGE)
      }

      throw error
    }
  },
}
