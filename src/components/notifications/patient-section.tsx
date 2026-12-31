import * as React from "react"
import { Search, UserPlus } from "lucide-react"
import { useFormContext, useWatch } from "react-hook-form"

import { EmptyState } from "@/components/feedback/empty-state"
import { ErrorAlert } from "@/components/feedback/error-alert"
import { PatientFields } from "@/components/patients/patient-fields"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useDebouncedValue } from "@/hooks/use-debounced-value"
import { usePatientSearch } from "@/hooks/use-patients"
import { formatNotificationDate } from "@/lib/notification-types"
import { formatCpf } from "@/lib/patient-format"
import type { NotificationFormSchema } from "@/schemas/notification.schema"
import type { Patient } from "@/types/patient"

type PatientSectionProps = {
  selectedPatient?: Patient
  onSelect: (patient: Patient) => void
  /** Chamado ao alternar entre pesquisar e cadastrar o paciente. */
  onModeChange: () => void
}

/** Pesquisa de um paciente cadastrado ou cadastro de um novo. */
export function PatientSection({
  selectedPatient,
  onSelect,
  onModeChange,
}: PatientSectionProps) {
  const form = useFormContext<NotificationFormSchema>()
  const { errors } = form.formState
  const patientMode = useWatch({
    control: form.control,
    name: "patient_mode",
  })
  const [patientSearch, setPatientSearch] = React.useState("")
  const patientSearchTerm = patientSearch.trim()
  const debouncedPatientSearch = useDebouncedValue(patientSearchTerm)
  const patientSearchQuery = usePatientSearch(debouncedPatientSearch)
  const isSearchingPatients =
    patientSearchTerm !== debouncedPatientSearch || patientSearchQuery.isPending
  const foundPatients = patientSearchQuery.data?.data ?? []

  function handlePatientModeChange(mode: NotificationFormSchema["patient_mode"]) {
    onModeChange()
    form.setValue("patient_mode", mode, {
      shouldDirty: true,
      shouldValidate: true,
    })

    if (mode === "new") {
      form.setValue("patient_id", undefined, {
        shouldDirty: true,
        shouldValidate: false,
      })
      form.clearErrors("patient_id")
      setPatientSearch("")
    }
  }

  function handlePatientSelect(patient: Patient) {
    onSelect(patient)
    form.setValue("patient_id", patient.id, {
      shouldDirty: true,
      shouldValidate: true,
    })
    form.setValue("patient_mode", "existing", {
      shouldDirty: true,
      shouldValidate: false,
    })
    form.clearErrors("patient_id")
    setPatientSearch("")
  }

  return (
    <div className="grid gap-4 rounded-2xl border border-border bg-card p-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <div className="grid gap-1">
          <h3 className="text-base font-semibold">Paciente *</h3>
          <p className="text-sm text-muted-foreground">
            Pesquise por nome ou CPF para localizar rapidamente o cadastro
            correto. Se não encontrar, crie o paciente neste fluxo.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            size="sm"
            variant={patientMode === "existing" ? "default" : "outline"}
            onClick={() => handlePatientModeChange("existing")}
          >
            <Search data-icon="inline-start" />
            Pesquisar paciente
          </Button>
          <Button
            type="button"
            size="sm"
            variant={patientMode === "new" ? "default" : "outline"}
            onClick={() => handlePatientModeChange("new")}
          >
            <UserPlus data-icon="inline-start" />
            Cadastrar novo paciente
          </Button>
        </div>
      </div>

      {patientMode === "existing" ? (
        <div className="grid gap-4">
          <div className="grid gap-2">
            <label
              className="text-sm font-medium text-foreground"
              htmlFor="patient-search"
            >
              Buscar por nome ou CPF
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="patient-search"
                value={patientSearch}
                onChange={(event) => setPatientSearch(event.currentTarget.value)}
                // Sem isto, o Enter enviaria a notificação inteira.
                onKeyDown={(event) => {
                  if (
                    event.key === "Enter" &&
                    !event.nativeEvent.isComposing
                  ) {
                    event.preventDefault()
                  }
                }}
                aria-invalid={!!errors.patient_id}
                aria-describedby={
                  errors.patient_id ? "patient-search-error" : undefined
                }
                placeholder="Digite nome ou CPF do paciente"
                className="pl-9"
              />
            </div>
          </div>

          {selectedPatient ? (
            <div className="grid gap-1 rounded-xl border border-brand/20 bg-brand-soft/40 p-4">
              <p className="text-sm font-medium text-brand">
                Paciente selecionado: {selectedPatient.name}
              </p>
              <p className="text-sm text-muted-foreground">
                CPF: {formatCpf(selectedPatient.cpf)}
              </p>
              <p className="text-sm text-muted-foreground">
                Nascimento: {formatNotificationDate(selectedPatient.birthDate)}
              </p>
            </div>
          ) : null}

          {patientSearchTerm ? (
            isSearchingPatients ? (
              <p
                className="text-sm text-muted-foreground"
                role="status"
              >
                Buscando pacientes...
              </p>
            ) : patientSearchQuery.isError ? (
              <ErrorAlert
                error={patientSearchQuery.error}
                onRetry={() => patientSearchQuery.refetch()}
                isRetrying={patientSearchQuery.isFetching}
              />
            ) : foundPatients.length > 0 ? (
              <div className="grid gap-2">
                {foundPatients.map((patient) => (
                  <button
                    key={patient.id}
                    type="button"
                    className="grid gap-1 rounded-xl border border-border px-4 py-3 text-left transition-colors hover:border-brand/40 hover:bg-muted"
                    onClick={() => handlePatientSelect(patient)}
                  >
                    <span className="text-sm font-medium text-foreground">
                      {patient.name}
                    </span>
                    <span className="text-sm text-muted-foreground">
                      CPF: {formatCpf(patient.cpf)}
                    </span>
                  </button>
                ))}
              </div>
            ) : (
              <EmptyState>
                Nenhum paciente encontrado com esse filtro.
                <button
                  type="button"
                  className="ml-1 font-medium text-brand transition-colors hover:text-brand-hover"
                  onClick={() => handlePatientModeChange("new")}
                >
                  Cadastre um novo paciente.
                </button>
              </EmptyState>
            )
          ) : !selectedPatient ? (
            <EmptyState>
              Digite nome ou CPF para pesquisar um paciente cadastrado.
            </EmptyState>
          ) : null}

          {errors.patient_id ? (
            <p
              id="patient-search-error"
              className="text-sm text-destructive"
            >
              {String(errors.patient_id.message ?? "")}
            </p>
          ) : null}
        </div>
      ) : (
        <div className="grid gap-4">
          <p className="text-sm text-muted-foreground">
            Os dados abaixo serão validados e o paciente será criado
            automaticamente antes do envio da notificação.
          </p>

          <PatientFields
            control={form.control}
            parentName="new_patient"
          />
        </div>
      )}
    </div>
  )
}
