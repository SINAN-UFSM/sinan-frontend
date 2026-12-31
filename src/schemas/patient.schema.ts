import { z } from "zod"

import { toLocalDateString } from "@/lib/date"
import { isValidCpf, isValidSusCard } from "@/lib/patient-documents"
import { educationLevels, genders, raceColors } from "@/types/patient"

const MAX_AGE_YEARS = 120

// Aceita o número com ou sem pontuação e envia só os dígitos.
function digitsSchema(
  label: string,
  length: number,
  isValid: (digits: string) => boolean
) {
  return z
    .string()
    .transform((value) => value.replace(/\D/g, ""))
    .superRefine((digits, ctx) => {
      if (!digits) {
        ctx.addIssue({ code: "custom", message: `${label} obrigatório` })
      } else if (digits.length !== length) {
        ctx.addIssue({
          code: "custom",
          message: `${label} deve ter ${length} dígitos`,
        })
      } else if (!isValid(digits)) {
        ctx.addIssue({ code: "custom", message: `${label} inválido` })
      }
    })
}

// Mesma regra da API (value object BirthDate): o limite de idade considera só o ano.
function getBirthDateError(value: string) {
  if (!value) {
    return "Data de nascimento obrigatória"
  }

  const [year, month, day] = value.split("-").map(Number)

  // Datas inexistentes, como 30/02, viram outro dia ao criar o Date.
  if (toLocalDateString(new Date(year, month - 1, day)) !== value) {
    return "Data inválida"
  }

  const today = new Date()
  const minYear = today.getFullYear() - MAX_AGE_YEARS

  if (value > toLocalDateString(today)) {
    return "Data de nascimento não pode ser futura"
  }

  if (year < minYear) {
    return `Ano de nascimento deve ser ${minYear} ou posterior`
  }

  return null
}

export const patientSchema = z.object({
  name: z.string().trim().min(3, "Nome obrigatório"),
  cpf: digitsSchema("CPF", 11, isValidCpf),
  susCard: digitsSchema("Cartão SUS", 15, isValidSusCard),
  birthDate: z.string().superRefine((value, ctx) => {
    const message = getBirthDateError(value)

    if (message) {
      ctx.addIssue({ code: "custom", message })
    }
  }),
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
