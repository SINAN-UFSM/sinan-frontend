export type ApiListResponse<T> = {
  data: T[]
  meta?: {
    current_page: number
    last_page: number
    per_page: number
    total: number
  }
}

// Formato das listas paginadas do backend (GET /units, por exemplo).
export type ApiPaginatedResponse<T> = {
  data: T[]
  page: number
  limit: number
  total: number
  totalPages: number
}

export type ApiMessageResponse = {
  message: string
}

export type ApiErrorResponse = {
  error?: string
  message?: string
  errors?: Record<string, string[]>
}
