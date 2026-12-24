import { useMutation } from "@tanstack/react-query"

import { userService } from "@/services/user.service"
import type { CreateUserInput } from "@/types/user"

export function useCreateUser() {
  return useMutation({
    mutationFn: (payload: CreateUserInput) => userService.create(payload),
  })
}
