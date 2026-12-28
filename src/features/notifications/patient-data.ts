import { isFieldEmpty } from "@/features/notifications/definitions/shared"
import type { Patient } from "@/types/patient"

type PatientSource = Pick<Patient, "name" | "cpf" | "susCard" | "birthDate">

const patientFieldNames = [
  "patient_name",
  "patient_cpf",
  "patient_birth_date",
  "sus_card_number",
] as const

type PatientFieldName = (typeof patientFieldNames)[number]

/** Dados do paciente com os nomes dos campos das fichas. */
export type PatientFormData = Record<PatientFieldName, string>

export const emptyPatientFormData: PatientFormData = {
  patient_name: "",
  patient_cpf: "",
  patient_birth_date: "",
  sus_card_number: "",
}

export function toPatientFormData(patient: PatientSource): PatientFormData {
  return {
    patient_name: patient.name.trim(),
    // O cadastro guarda só os dígitos, mesmo se digitados com pontuação.
    patient_cpf: patient.cpf.replace(/\D/g, ""),
    patient_birth_date: patient.birthDate,
    sus_card_number: patient.susCard.replace(/\D/g, ""),
  }
}

/**
 * Campos da ficha que devem mudar quando o paciente passa de `previous` para
 * `next`. Ignora os que a ficha não tem e os que foram editados à mão.
 */
export function getPatientFieldUpdates(
  formData: Record<string, unknown>,
  previous: PatientFormData,
  next: PatientFormData
) {
  return patientFieldNames
    .filter((name) => {
      const value = formData[name]

      return (
        name in formData &&
        value !== next[name] &&
        (isFieldEmpty(value) || value === previous[name])
      )
    })
    .map((name) => ({ name, value: next[name] }))
}

/** Leva os dados do paciente da ficha atual para os campos de outra ficha. */
export function carryPatientFields(
  defaults: Record<string, unknown>,
  currentFormData: Record<string, unknown>,
  patient: PatientFormData
) {
  const nextFormData = { ...defaults }

  patientFieldNames.forEach((name) => {
    if (name in defaults) {
      nextFormData[name] = isFieldEmpty(currentFormData[name])
        ? patient[name]
        : currentFormData[name]
    }
  })

  return nextFormData
}
