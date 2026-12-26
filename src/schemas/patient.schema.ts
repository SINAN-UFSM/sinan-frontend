import { z } from "zod"

import { educationLevels, genders, raceColors } from "@/types/patient"

// Aceita o número com ou sem pontuação e envia só os dígitos.
function digitsSchema(label: string, length: number) {
  return z
    .string()
    .transform((value) => value.replace(/\D/g, ""))
    .pipe(
      z
        .string()
        .min(1, `${label} obrigatório`)
        .length(length, `${label} deve ter ${length} dígitos`)
    )
}

export const patientSchema = z.object({
  name: z.string().trim().min(3, "Nome obrigatório"),
  cpf: digitsSchema("CPF", 11),
  susCard: digitsSchema("Cartão SUS", 15),
  birthDate: z
    .string()
    .min(1, "Data de nascimento obrigatória")
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Data inválida"),
  birthCity: z.string().trim().min(1, "Cidade de nascimento obrigatória"),
  phone: z
    .string()
    .trim()
    .min(1, "Telefone obrigatório")
    // Mesma regra da API (value object Phone).
    .regex(
      /^\(?\d{2}\)?[\s-]?9?\d{4}-?\d{4}$/,
      "Telefone inválido: informe o DDD e o número"
    ),
  gender: z.enum(genders, "Gênero obrigatório"),
  raceColor: z.enum(raceColors, "Raça/cor obrigatória"),
  educationLevel: z.enum(educationLevels, "Escolaridade obrigatória"),
  currentAddress: z
    .string()
    .trim()
    .min(1, "Endereço obrigatório")
    .min(5, "Endereço deve ter ao menos 5 caracteres"),
})

export type PatientSchema = z.infer<typeof patientSchema>
