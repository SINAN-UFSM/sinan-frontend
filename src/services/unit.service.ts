import axios from "axios"

import { USE_MOCKS } from "@/lib/constants"
import { api } from "@/services/api"
import type { UnitSchema } from "@/schemas/unit.schema"
import type { ApiListResponse, ApiPaginatedResponse } from "@/types/api"
import type { Unit } from "@/types/unit"

// Maior limite por página aceito pela API.
const UNITS_PAGE_SIZE = 100

const mockUnits: Unit[] = [
  {
    id: "00000000-0000-4000-8000-000000000001",
    name: "UBS Centro",
    city: "São Paulo",
    state: "SP",
    isActive: true,
    latitude: -23.55052,
    longitude: -46.63331,
  },
  {
    id: "00000000-0000-4000-8000-000000000002",
    name: "UPA Norte",
    city: "São Paulo",
    state: "SP",
    isActive: true,
    latitude: -23.4801,
    longitude: -46.6179,
  },
]

function updateMockUnit(id: string, changes: Partial<Unit>) {
  const index = mockUnits.findIndex((unit) => unit.id === id)

  if (index === -1) {
    throw new Error("Unidade não encontrada")
  }

  mockUnits[index] = { ...mockUnits[index], ...changes }
}

export const unitService = {
  async list() {
    if (USE_MOCKS) {
      // Devolve uma cópia: com a mesma referência, o TanStack Query não percebe a mudança.
      return { data: [...mockUnits] } satisfies ApiListResponse<Unit>
    }

    // As telas usam a lista completa (selects e mapa), então busca todas as páginas.
    const units: Unit[] = []
    let page = 1
    let totalPages = 1

    do {
      const { data } = await api.get<ApiPaginatedResponse<Unit>>("/units", {
        params: { page, limit: UNITS_PAGE_SIZE },
      })

      units.push(...data.data)
      totalPages = data.totalPages
      page += 1
    } while (page <= totalPages)

    return { data: units } satisfies ApiListResponse<Unit>
  },

  /** Devolve `null` se a unidade não existe. */
  async get(id: string): Promise<Unit | null> {
    if (USE_MOCKS) {
      return mockUnits.find((unit) => unit.id === id) ?? null
    }

    try {
      const { data } = await api.get<Unit>(`/units/${encodeURIComponent(id)}`)
      return data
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

  async create(payload: UnitSchema) {
    if (USE_MOCKS) {
      const createdUnit = {
        ...payload,
        id: `00000000-0000-4000-8000-${String(mockUnits.length + 1).padStart(12, "0")}`,
        isActive: true,
      } satisfies Unit

      mockUnits.unshift(createdUnit)

      return createdUnit
    }

    const response = await api.post<Unit>("/units", payload)
    return response.data
  },

  /** Não devolve a unidade: a API responde só com uma mensagem. */
  async update(id: string, payload: UnitSchema): Promise<void> {
    if (USE_MOCKS) {
      updateMockUnit(id, payload)
      return
    }

    await api.patch(`/units/${encodeURIComponent(id)}`, payload)
  },

  /** A API não tem como reativar a unidade. */
  async deactivate(id: string): Promise<void> {
    if (USE_MOCKS) {
      updateMockUnit(id, { isActive: false })
      return
    }

    await api.delete(`/units/${encodeURIComponent(id)}`)
  },
}
