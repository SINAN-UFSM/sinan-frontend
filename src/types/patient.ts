// Mesmos valores de src/shared/domain/enums/PatientEnums.ts, no sinan-backend.
export const genders = ["FEMALE", "MALE", "OTHER"] as const

export const raceColors = [
  "WHITE",
  "BLACK",
  "MIXED",
  "ASIAN",
  "INDIGENOUS",
  "IGNORED",
] as const

export const educationLevels = [
  "ILLITERATE",
  "INCOMPLETE_PRIMARY",
  "COMPLETE_PRIMARY",
  "INCOMPLETE_SECONDARY",
  "COMPLETE_SECONDARY",
  "INCOMPLETE_HIGHER_EDUCATION",
  "COMPLETE_HIGHER_EDUCATION",
  "NOT_APPLICABLE",
  "IGNORED",
] as const

export type Gender = (typeof genders)[number]
export type RaceColor = (typeof raceColors)[number]
export type EducationLevel = (typeof educationLevels)[number]

export type Patient = {
  id: string
  name: string
  cpf: string
  susCard: string
  /** Formato YYYY-MM-DD. */
  birthDate: string
  birthCity: string
  phone: string
  gender: Gender
  raceColor: RaceColor
  educationLevel: EducationLevel
  currentAddress: string
}
