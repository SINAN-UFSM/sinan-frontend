import { z } from "zod"

import { userRoles } from "@/types/user"

// Mesmas regras de senha do backend, inclusive a lista de símbolos aceitos.
export const userSchema = z
  .object({
    name: z.string().trim().min(3, "Informe o nome completo"),
    email: z.string().email("E-mail inválido"),
    password: z
      .string()
      .min(8, "A senha deve ter pelo menos 8 caracteres")
      .regex(/[A-Z]/, "A senha deve ter uma letra maiúscula")
      .regex(/[a-z]/, "A senha deve ter uma letra minúscula")
      .regex(/[0-9]/, "A senha deve ter um número")
      .regex(
        /[!@#$%^&*(),.?":{}|<>]/,
        "A senha deve ter um símbolo, como ! @ # $ % & *"
      ),
    passwordConfirmation: z.string().min(1, "Confirme a senha"),
    role: z.enum(userRoles),
    unitId: z.string().min(1, "Selecione a unidade"),
  })
  .refine((values) => values.password === values.passwordConfirmation, {
    message: "As senhas não conferem",
    path: ["passwordConfirmation"],
  })

export type UserSchema = z.infer<typeof userSchema>
