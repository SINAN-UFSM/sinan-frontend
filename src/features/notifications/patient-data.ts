import type { Patient } from "@/types/patient"

type PatientSource = Pick<Patient, "name" | "cpf" | "susCard" | "birthDate">

/** Dados do paciente com os nomes dos campos das fichas. */
export type PatientFormData = {
  patient_name: string
  patient_cpf: string
  patient_birth_date: string
  sus_card_number: string
}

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
