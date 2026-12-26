import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query"

import type { PatientSchema } from "@/schemas/patient.schema"
import { patientService } from "@/services/patient.service"

const SEARCH_RESULTS_LIMIT = 8

export function usePatients(page: number) {
  return useQuery({
    queryKey: ["patients", "list", page],
    queryFn: () => patientService.list({ page }),
    placeholderData: keepPreviousData,
  })
}

/** Só consulta quando há um termo de busca. */
export function usePatientSearch(search: string) {
  return useQuery({
    queryKey: ["patients", "search", search],
    queryFn: () => patientService.list({ search, limit: SEARCH_RESULTS_LIMIT }),
    enabled: search !== "",
  })
}

export function usePatient(id: string) {
  return useQuery({
    queryKey: ["patients", "detail", id],
    queryFn: () => patientService.get(id),
  })
}

export function useCreatePatient() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: PatientSchema) => patientService.create(payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["patients"] }),
  })
}
