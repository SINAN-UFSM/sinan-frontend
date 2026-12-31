import axios from "axios"

import { USE_MOCKS } from "@/lib/constants"
import { api } from "@/services/api"
import type { PatientSchema } from "@/schemas/patient.schema"
import type { ApiErrorResponse, ApiPaginatedResponse } from "@/types/api"
import type { Patient } from "@/types/patient"

export type PatientListParams = {
  page?: number
  limit?: number
  /** Nome, CPF ou cartão SUS. */
  search?: string
}

const DEFAULT_PAGE_SIZE = 10

const saveErrorMessages: Record<string, string> = {
  "Invalid CPF": "CPF inválido",
  "Invalid SUS Card": "Cartão SUS inválido",
  "Invalid birth date": "Data de nascimento inválida",
  "Invalid phone number": "Telefone inválido",
}

const mockPatients: Patient[] = [
  {
    id: "00000000-0000-4000-8000-000000000001",
    name: "Maria Oliveira",
    cpf: "12345678909",
    susCard: "898001234567891",
    birthDate: "1990-02-12",
    birthCity: "São Paulo",
    phone: "11999990000",
    gender: "FEMALE",
    raceColor: "MIXED",
    educationLevel: "COMPLETE_SECONDARY",
    currentAddress: "Rua das Flores, 123, São Paulo - SP",
  },
  {
    id: "00000000-0000-4000-8000-000000000002",
    name: "João Santos",
    cpf: "98765432100",
    susCard: "898009876543212",
    birthDate: "1984-07-21",
    birthCity: "Campinas",
    phone: "11988880000",
    gender: "MALE",
    raceColor: "WHITE",
    educationLevel: "COMPLETE_HIGHER_EDUCATION",
    currentAddress: "Avenida Norte, 456, São Paulo - SP",
  },
  {
    id: "00000000-0000-4000-8000-000000000003",
    name: "Ana Souza",
    cpf: "45678912364",
    susCard: "898004567891238",
    birthDate: "1978-11-03",
    birthCity: "Santos",
    phone: "11977770000",
    gender: "FEMALE",
    raceColor: "BLACK",
    educationLevel: "COMPLETE_PRIMARY",
    currentAddress: "Estrada Rural, km 7, São Paulo - SP",
  },
]

// Como na API, o paciente desativado sai das listas, mas ainda abre pelo id.
const inactiveMockPatientIds = new Set<string>()

// A API guarda CPF e cartão SUS só com dígitos.
function normalizeSearch(search = "") {
  const term = search.trim()

  return /^[\d.\-\s]+$/.test(term) ? term.replace(/\D/g, "") : term
}

// A API devolve a data de nascimento com horário (1990-05-15T00:00:00.000Z).
function toPatient(patient: Patient): Patient {
  return { ...patient, birthDate: patient.birthDate.slice(0, 10) }
}

function toSaveError(error: unknown) {
  const message = axios.isAxiosError<ApiErrorResponse>(error)
    ? saveErrorMessages[error.response?.data?.error ?? ""]
    : undefined

  return message ? new Error(message) : error
}

function toSearchable(value: string) {
  return value.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase()
}

function listMockPatients(
  page: number,
  limit: number,
  search: string
): ApiPaginatedResponse<Patient> {
  const term = toSearchable(search)
  const matches = mockPatients
    .filter(
      (patient) =>
        !inactiveMockPatientIds.has(patient.id) &&
        [patient.name, patient.cpf, patient.susCard].some((value) =>
          toSearchable(value).includes(term)
        )
    )
    .sort((left, right) => left.name.localeCompare(right.name))

  return {
    data: matches.slice((page - 1) * limit, page * limit),
    page,
    limit,
    total: matches.length,
    totalPages: Math.ceil(matches.length / limit),
  }
}

export const patientService = {
  async list({
    page = 1,
    limit = DEFAULT_PAGE_SIZE,
    search,
  }: PatientListParams = {}): Promise<ApiPaginatedResponse<Patient>> {
    const normalizedSearch = normalizeSearch(search)

    if (USE_MOCKS) {
      return listMockPatients(page, limit, normalizedSearch)
    }

    const { data } = await api.get<ApiPaginatedResponse<Patient>>("/patients", {
      params: {
        page,
        limit,
        search: normalizedSearch || undefined,
        // Sem o filtro, a API inclui os pacientes excluídos.
        isActive: true,
      },
    })

    return { ...data, data: data.data.map(toPatient) }
  },

  /** Devolve `null` se o paciente não existe. */
  async get(id: string): Promise<Patient | null> {
    if (USE_MOCKS) {
      return mockPatients.find((patient) => patient.id === id) ?? null
    }

    try {
      const { data } = await api.get<Patient>(
        `/patients/${encodeURIComponent(id)}`
      )
      return toPatient(data)
    } catch (error) {
      // A API responde 400 quando o id não é um UUID.
      if (
        axios.isAxiosError(error) &&
        (error.response?.status === 404 || error.response?.status === 400)
      ) {
        return null
      }

      throw error
    }
  },

  async create(payload: PatientSchema): Promise<Patient> {
    if (USE_MOCKS) {
      const createdPatient = {
        ...payload,
        id: `00000000-0000-4000-8000-${String(mockPatients.length + 1).padStart(12, "0")}`,
      } satisfies Patient

      mockPatients.push(createdPatient)

      return createdPatient
    }

    try {
      const { data } = await api.post<Patient>("/patients", payload)
      return toPatient(data)
    } catch (error) {
      throw toSaveError(error)
    }
  },

  async update(id: string, payload: PatientSchema): Promise<Patient> {
    if (USE_MOCKS) {
      const index = mockPatients.findIndex((patient) => patient.id === id)

      if (index === -1) {
        throw new Error("Paciente não encontrado")
      }

      mockPatients[index] = { ...mockPatients[index], ...payload }

      return mockPatients[index]
    }

    try {
      const { data } = await api.patch<Patient>(
        `/patients/${encodeURIComponent(id)}`,
        payload
      )
      return toPatient(data)
    } catch (error) {
      throw toSaveError(error)
    }
  },

  /** A API não tem como reativar o paciente. */
  async deactivate(id: string): Promise<void> {
    if (USE_MOCKS) {
      inactiveMockPatientIds.add(id)
      return
    }

    await api.delete(`/patients/${encodeURIComponent(id)}`)
  },
}
