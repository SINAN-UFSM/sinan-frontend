"use client"

import { ClipboardList, Save, Search, UserPlus } from "lucide-react"
import * as React from "react"
import { useForm, useWatch } from "react-hook-form"

import { ErrorAlert } from "@/components/feedback/error-alert"
import { DateField } from "@/components/forms/date-field"
import { FieldGrid } from "@/components/forms/field-grid"
import { InputField } from "@/components/forms/input-field"
import { SelectField } from "@/components/forms/select-field"
import { TextareaField } from "@/components/forms/textarea-field"
import { PatientFields } from "@/components/patients/patient-fields"
import { Button } from "@/components/ui/button"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { useDebouncedValue } from "@/hooks/use-debounced-value"
import { useCreatePatient, usePatientSearch } from "@/hooks/use-patients"
import { useUnits } from "@/hooks/use-units"
import { ufOptions } from "@/features/notifications/definitions/shared"
import { notificationFormResolver } from "@/features/notifications/form-resolver"
import {
  emptyPatientFormData,
  toPatientFormData,
} from "@/features/notifications/patient-data"
import {
  toRecordFormData,
  withEquivalentFields,
} from "@/features/notifications/record-data"
import {
  carrySyncedFields,
  getSyncedFieldUpdates,
} from "@/features/notifications/synced-fields"
import { isRepeatedRecordDate } from "@/features/notifications/timeline"
import { hasUnsavedChanges } from "@/features/notifications/unsaved-changes"
import {
  getOutdatedErrorFields,
  isFieldRequired,
  type FormDataError,
} from "@/features/notifications/validation"
import { toLocalDateString } from "@/lib/date"
import {
  getNotificationTypeDefinition,
  notificationStatusOptions,
  notificationTypeOptions,
  type NotificationFieldDefinition,
  type NotificationSectionDefinition,
} from "@/lib/notification-types"
import { formatCpf } from "@/lib/patient-format"
import {
  notificationFormSchema,
  notificationSchema,
  type NotificationFormSchema,
  type NotificationSchema,
} from "@/schemas/notification.schema"
import { patientSchema } from "@/schemas/patient.schema"
import { useUnsavedChanges } from "@/providers/unsaved-changes-provider"
import { getApiErrorMessage } from "@/services/api"
import type {
  NotificationTypeSlug,
} from "@/types/notification"
import type { Patient } from "@/types/patient"

const defaultNotificationType = "aids" satisfies NotificationTypeSlug
const emptyNewPatient: NotificationFormSchema["new_patient"] = {
  name: "",
  cpf: "",
  susCard: "",
  birthDate: "",
  birthCity: "",
  phone: "",
  gender: "",
  raceColor: "",
  educationLevel: "",
  currentAddress: "",
}

type TimelineItem = {
  date: string
  label: string
  source: string
}

type NotificationFormProps = {
  onSubmit: (values: NotificationSchema) => void | Promise<void>
  isSubmitting?: boolean
}

function getSectionGridClass(columns: 1 | 2 | 3 = 2) {
  if (columns === 1) {
    return "grid-cols-1"
  }

  if (columns === 3) {
    return "grid-cols-1 md:grid-cols-2 xl:grid-cols-3"
  }

  return "grid-cols-1 md:grid-cols-2"
}

function getFieldSpanClass(columns: 1 | 2 | 3 = 2) {
  if (columns === 3) {
    return "md:col-span-2 xl:col-span-3"
  }

  if (columns === 2) {
    return "md:col-span-2"
  }

  return "col-span-1"
}

function isUfTextField(field: NotificationFieldDefinition) {
  return field.kind === "text" && /\bUF\b/i.test(field.label)
}

function buildFormDataErrorMessage(
  errors: Pick<FormDataError, "label" | "type">[]
) {
  const listLabels = (type: FormDataError["type"]) => {
    const labels = errors
      .filter((error) => error.type === type)
      .map((error) => error.label)

    return `${labels.slice(0, 5).join(", ")}${labels.length > 5 ? "..." : ""}`
  }
  const required = listLabels("required")
  const invalid = listLabels("invalid")

  return [
    required &&
      `Preencha todos os campos obrigatórios da ficha. Pendentes: ${required}`,
    invalid && `Corrija os campos com valor inválido: ${invalid}`,
  ]
    .filter(Boolean)
    .join("\n")
}

function formatDateForTimeline(value: string) {
  const [year, month, day] = value.split("-").map(Number)

  if (!year || !month || !day) {
    return value
  }

  return new Intl.DateTimeFormat("pt-BR").format(
    new Date(year, month - 1, day)
  )
}

function isDateValue(value: unknown): value is string {
  return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)
}

function buildTimelineItems({
  selectedPatient,
  newPatientBirthDate,
  notificationDate,
  occurrenceDate,
  sections,
  formData,
}: {
  selectedPatient?: Patient
  newPatientBirthDate: string
  notificationDate?: string
  occurrenceDate?: string
  sections: readonly NotificationSectionDefinition[]
  formData: Record<string, unknown>
}) {
  const items: TimelineItem[] = []
  const patientBirthDate = selectedPatient?.birthDate ?? newPatientBirthDate

  if (isDateValue(patientBirthDate)) {
    items.push({
      date: patientBirthDate,
      label: "Nascimento do paciente",
      source: "Cadastro do paciente",
    })
  }

  if (isDateValue(occurrenceDate)) {
    items.push({
      date: occurrenceDate,
      label: "Ocorrência do agravo",
      source: "Notificação",
    })
  }

  sections.forEach((section) => {
    section.fields.forEach((field) => {
      const value = formData[field.name]

      if (
        field.kind === "date" &&
        isDateValue(value) &&
        !isRepeatedRecordDate(field.name, value, {
          birthDate: patientBirthDate,
          notificationDate,
        })
      ) {
        items.push({
          date: value,
          label: field.label,
          source: section.title,
        })
      }
    })
  })

  if (isDateValue(notificationDate)) {
    items.push({
      date: notificationDate,
      label: "Registro da notificação",
      source: "Sistema",
    })
  }

  return items
    .filter(
      (item, index, list) =>
        list.findIndex(
          (current) =>
            current.date === item.date &&
            current.label === item.label &&
            current.source === item.source
        ) === index
    )
    .sort((left, right) => left.date.localeCompare(right.date))
}

export function NotificationForm({
  onSubmit,
  isSubmitting,
}: NotificationFormProps) {
  const createPatient = useCreatePatient()
  const unitsQuery = useUnits()
  const activeUnits = React.useMemo(
    () => (unitsQuery.data?.data ?? []).filter((unit) => unit.isActive),
    [unitsQuery.data]
  )
  const [patientSearch, setPatientSearch] = React.useState("")
  const [submitErrorMessage, setSubmitErrorMessage] = React.useState<
    string | null
  >(null)
  const [pickedPatient, setPickedPatient] = React.useState<Patient | null>(
    null
  )
  const patientSearchTerm = patientSearch.trim()
  const debouncedPatientSearch = useDebouncedValue(patientSearchTerm)
  const patientSearchQuery = usePatientSearch(debouncedPatientSearch)
  const isSearchingPatients =
    patientSearchTerm !== debouncedPatientSearch || patientSearchQuery.isPending
  const syncedPatientRef = React.useRef(emptyPatientFormData)
  const syncedRecordRef = React.useRef(toRecordFormData(""))
  const formRef = React.useRef<HTMLFormElement>(null)

  // Inclui o que o sistema preenche depois, que não conta como alteração.
  const [initialValues, setInitialValues] =
    React.useState<NotificationFormSchema>(() => ({
      patient_id: undefined,
      patient_mode: "existing",
      new_patient: emptyNewPatient,
      unit_id: activeUnits[0]?.id ?? "",
      notification_type_slug: defaultNotificationType,
      status: "pending",
      // Preenchida no navegador: a página é gerada no build, com a data daquele dia.
      notification_date: "",
      occurrence_date: "",
      notes: "",
      form_data: {
        ...getNotificationTypeDefinition(defaultNotificationType).defaultValues,
      },
    }))
  const [isSaved, setIsSaved] = React.useState(false)
  const isOpenRef = React.useRef(false)

  const form = useForm<NotificationFormSchema>({
    resolver: notificationFormResolver,
    // O foco padrão segue a ordem de registro dos campos, que não é a da tela.
    shouldFocusError: false,
    defaultValues: initialValues,
  })

  const values = useWatch({ control: form.control })

  React.useEffect(() => {
    isOpenRef.current = true

    return () => {
      isOpenRef.current = false
    }
  }, [])

  useUnsavedChanges(
    !isSaved &&
      hasUnsavedChanges(
        // Alternar entre pesquisar e cadastrar o paciente não preenche nada.
        { ...values, patient_mode: undefined },
        { ...initialValues, patient_mode: undefined }
      ),
    form.formState.isSubmitting
  )

  const setSystemValue = React.useCallback(
    (name: "unit_id" | "notification_date", value: string) => {
      form.setValue(name, value)
      setInitialValues((current) => ({ ...current, [name]: value }))
    },
    [form]
  )

  const syncFormData = React.useCallback(
    <Values extends Record<string, string>>(previous: Values, next: Values) => {
      getSyncedFieldUpdates(
        form.getValues("form_data"),
        previous,
        next
      ).forEach(({ name, value }) => {
        form.setValue(`form_data.${name}`, value, { shouldDirty: true })

        if (value) {
          form.clearErrors(`form_data.${name}`)
        }
      })
    },
    [form]
  )

  const selectedType = useWatch({
    control: form.control,
    name: "notification_type_slug",
  })
  const selectedPatientId = useWatch({
    control: form.control,
    name: "patient_id",
  })
  const patientMode = useWatch({
    control: form.control,
    name: "patient_mode",
  })
  const newPatient = useWatch({
    control: form.control,
    name: "new_patient",
  })
  const status = useWatch({
    control: form.control,
    name: "status",
  })
  const selectedUnitId = useWatch({
    control: form.control,
    name: "unit_id",
  })
  const notificationDate = useWatch({
    control: form.control,
    name: "notification_date",
  })
  const occurrenceDate = useWatch({
    control: form.control,
    name: "occurrence_date",
  })
  const formData = useWatch({
    control: form.control,
    name: "form_data",
  })
  const { errors, submitCount } = form.formState
  // Vale só para a ficha atual: trocar de agravo recomeça as tentativas. O
  // `submitCount` não serve para isso porque só aumenta quando o envio termina.
  const [hasTriedToSubmitForm, setHasTriedToSubmitForm] = React.useState(false)
  const newPatientName = newPatient?.name ?? ""
  const newPatientCpf = newPatient?.cpf ?? ""
  const newPatientSusCard = newPatient?.susCard ?? ""
  const newPatientBirthDate = newPatient?.birthDate ?? ""

  const selectedPatient =
    pickedPatient && pickedPatient.id === selectedPatientId
      ? pickedPatient
      : undefined

  const selectedUnit = activeUnits.find((unit) => unit.id === selectedUnitId)

  const definition = getNotificationTypeDefinition(
    selectedType ?? defaultNotificationType
  )
  const formDataErrorMessage = buildFormDataErrorMessage(
    definition.sections
      .flatMap((section): readonly NotificationFieldDefinition[] => section.fields)
      .flatMap(({ name, label }) => {
        const error = errors.form_data?.[name]

        return error
          ? [{ label, type: error.type === "required" ? "required" : "invalid" }]
          : []
      })
  )
  const errorSummary = [formDataErrorMessage, submitErrorMessage]
    .filter(Boolean)
    .join("\n")
  const foundPatients = patientSearchQuery.data?.data ?? []
  const timelineItems = buildTimelineItems({
    selectedPatient,
    newPatientBirthDate,
    notificationDate,
    occurrenceDate,
    sections: definition.sections,
    formData,
  })

  React.useEffect(() => {
    if (!form.getValues("notification_date")) {
      setSystemValue("notification_date", toLocalDateString(new Date()))
    }
  }, [form, setSystemValue])

  const { isSubmitted } = form.formState

  // O erro da ocorrência também depende da data da notificação.
  React.useEffect(() => {
    if (isSubmitted) {
      void form.trigger("occurrence_date")
    }
  }, [form, isSubmitted, notificationDate])

  React.useEffect(() => {
    const selectedUnitId = form.getValues("unit_id")

    if (!selectedUnitId) {
      if (activeUnits.length > 0) {
        setSystemValue("unit_id", activeUnits[0].id)
        form.clearErrors("unit_id")
      }

      return
    }

    // A unidade escolhida foi desativada: limpa o campo em vez de trocá-la sem avisar.
    if (!activeUnits.some((unit) => unit.id === selectedUnitId)) {
      setSystemValue("unit_id", "")
      void form.trigger("unit_id")
    }
  }, [activeUnits, form, setSystemValue])

  React.useEffect(() => {
    let nextPatient = emptyPatientFormData

    if (patientMode === "new") {
      nextPatient = toPatientFormData({
        name: newPatientName,
        cpf: newPatientCpf,
        susCard: newPatientSusCard,
        birthDate: newPatientBirthDate,
      })
    } else if (selectedPatient) {
      nextPatient = toPatientFormData(selectedPatient)
    }

    syncFormData(syncedPatientRef.current, nextPatient)
    syncedPatientRef.current = nextPatient
  }, [
    selectedPatient,
    patientMode,
    newPatientBirthDate,
    newPatientCpf,
    newPatientName,
    newPatientSusCard,
    syncFormData,
  ])

  React.useEffect(() => {
    const nextRecord = toRecordFormData(notificationDate, selectedUnit)

    syncFormData(syncedRecordRef.current, nextRecord)
    syncedRecordRef.current = nextRecord
  }, [notificationDate, selectedUnit, syncFormData])

  // O React Hook Form só revalida o campo editado.
  React.useEffect(() => {
    if (submitCount === 0) {
      return
    }

    const outdatedFields = getOutdatedErrorFields(
      definition,
      formData,
      form.formState.errors.form_data ?? {},
      hasTriedToSubmitForm
    )

    if (outdatedFields.length > 0) {
      void form.trigger(
        outdatedFields.map((name) => `form_data.${name}` as const)
      )
    }
  }, [definition, form, formData, hasTriedToSubmitForm, submitCount])

  React.useEffect(() => {
    if (submitCount === 0) {
      return
    }

    const firstInvalidField = formRef.current?.querySelector<HTMLElement>(
      '[aria-invalid="true"]'
    )

    firstInvalidField?.scrollIntoView({ block: "center" })
    firstInvalidField?.focus({ preventScroll: true })
  }, [submitCount])

  const unitOptions = activeUnits.map((unit) => ({
    label: `${unit.name} - ${unit.city}/${unit.state}`,
    value: unit.id,
  }))
  const hasNoActiveUnits = unitsQuery.isSuccess && activeUnits.length === 0

  const submitLabel =
    createPatient.isPending
      ? "Cadastrando paciente..."
      : isSubmitting
        ? "Salvando notificação..."
        : status === "resolved"
          ? "Finalizar notificação"
          : status === "in_review"
            ? "Salvar e enviar para análise"
            : "Salvar pendente"

  function handlePatientModeChange(mode: NotificationFormSchema["patient_mode"]) {
    setSubmitErrorMessage(null)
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
    setSubmitErrorMessage(null)
    setPickedPatient(patient)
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

  async function handleSubmit(values: NotificationFormSchema) {
    setSubmitErrorMessage(null)

    try {
      const parsedValues = notificationFormSchema.parse(values)
      let patientId = parsedValues.patient_id

      if (parsedValues.patient_mode === "new") {
        const createdPatient = await createPatient.mutateAsync(
          patientSchema.parse(parsedValues.new_patient)
        )

        // A pessoa saiu durante o cadastro do paciente e desistiu da notificação.
        if (!isOpenRef.current) {
          return
        }

        patientId = createdPatient.id
        setPickedPatient(createdPatient)
        form.setValue("patient_id", createdPatient.id, {
          shouldDirty: true,
          shouldValidate: false,
        })
        form.setValue("patient_mode", "existing", {
          shouldDirty: true,
          shouldValidate: false,
        })
        form.clearErrors("patient_id")
      }

      const notificationPayload = notificationSchema.parse({
        patient_id: patientId,
        unit_id: parsedValues.unit_id,
        status: parsedValues.status,
        notification_date: parsedValues.notification_date,
        occurrence_date: parsedValues.occurrence_date,
        notes: parsedValues.notes,
        notification_type_slug: parsedValues.notification_type_slug,
        form_data: parsedValues.form_data,
      })

      await onSubmit(notificationPayload)
      setIsSaved(true)
    } catch (error) {
      setSubmitErrorMessage(getApiErrorMessage(error))
    }
  }

  return (
    <Form {...form}>
      <form
        ref={formRef}
        className="grid gap-6"
        onSubmit={(event) => {
          setHasTriedToSubmitForm(true)
          void form.handleSubmit(handleSubmit, () =>
            setSubmitErrorMessage(null)
          )(event)
        }}
      >
        <section className="grid gap-4 rounded-2xl border border-border bg-muted/30 p-5">
          <div className="flex items-start gap-3">
            <div className="rounded-2xl bg-brand-soft p-2 text-brand">
              <ClipboardList className="size-5" />
            </div>
            <div className="grid gap-1">
              <h2 className="text-lg font-semibold">Identificação da notificação</h2>
              <p className="text-sm text-muted-foreground">
                Escolha o formulário, vincule a unidade e selecione um paciente
                existente ou cadastre um novo sem sair da notificação.
              </p>
            </div>
          </div>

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
                      Nascimento: {formatDateForTimeline(selectedPatient.birthDate)}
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
                    <div className="rounded-xl border border-dashed border-border px-4 py-3 text-sm text-muted-foreground">
                      Nenhum paciente encontrado com esse filtro.
                      <button
                        type="button"
                        className="ml-1 font-medium text-brand transition-colors hover:text-brand-hover"
                        onClick={() => handlePatientModeChange("new")}
                      >
                        Cadastre um novo paciente.
                      </button>
                    </div>
                  )
                ) : !selectedPatient ? (
                  <div className="rounded-xl border border-dashed border-border px-4 py-3 text-sm text-muted-foreground">
                    Digite nome ou CPF para pesquisar um paciente cadastrado.
                  </div>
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

          <div className="grid items-start gap-4 md:grid-cols-2 xl:grid-cols-3">
            <div className="grid gap-2">
              <SelectField
                control={form.control}
                name="unit_id"
                label="Unidade notificadora *"
                placeholder="Selecione uma unidade"
                options={unitOptions}
                disabled={unitOptions.length === 0}
                description={
                  unitsQuery.isPending
                    ? "Carregando unidades..."
                    : hasNoActiveUnits
                      ? "Nenhuma unidade ativa. Cadastre uma unidade antes de notificar."
                      : undefined
                }
              />
              {unitsQuery.isLoadingError ? (
                <ErrorAlert
                  error={unitsQuery.error}
                  onRetry={() => unitsQuery.refetch()}
                  isRetrying={unitsQuery.isFetching}
                />
              ) : null}
            </div>
            <SelectField
              control={form.control}
              name="notification_type_slug"
              label="Tipo de formulário *"
              options={notificationTypeOptions}
              onValueChange={(value) => {
                setHasTriedToSubmitForm(false)
                form.clearErrors("form_data")
                form.setValue(
                  "form_data",
                  carrySyncedFields(
                    getNotificationTypeDefinition(value as NotificationTypeSlug)
                      .defaultValues,
                    withEquivalentFields(form.getValues("form_data")),
                    { ...syncedPatientRef.current, ...syncedRecordRef.current }
                  ),
                  {
                    shouldDirty: true,
                    shouldValidate: false,
                  }
                )
              }}
            />
            <SelectField
              control={form.control}
              name="status"
              label="Status do fluxo *"
              options={notificationStatusOptions}
            />
          </div>

          <FieldGrid className="md:grid-cols-2">
            <DateField
              control={form.control}
              name="notification_date"
              label="Data da notificação *"
            />
            <DateField
              control={form.control}
              name="occurrence_date"
              label="Data da ocorrência *"
            />
          </FieldGrid>

          <div className="rounded-2xl border border-brand/20 bg-card p-4">
            <p className="text-sm font-medium text-brand">{definition.label}</p>
            <p className="mt-1 whitespace-pre-line text-sm text-muted-foreground">
              {definition.description}
            </p>
            <p className="mt-3 text-xs text-muted-foreground">
              Os campos marcados com * são obrigatórios, e alguns só passam a ser
              conforme as respostas da ficha. Campos com valor padrão já vêm
              preenchidos automaticamente e podem ser ajustados antes do envio.
            </p>
          </div>
        </section>

        <section className="grid gap-4 rounded-2xl border border-border bg-card p-5">
          <div className="grid gap-1">
            <h3 className="text-base font-semibold">Cronologia do paciente</h3>
            <p className="text-sm text-muted-foreground">
              Linha do tempo consolidada a partir do cadastro do paciente, da
              ocorrência, da notificação e das datas preenchidas nesta ficha.
            </p>
          </div>

          {timelineItems.length > 0 ? (
            <ol className="grid gap-3">
              {timelineItems.map((item) => (
                <li
                  className="grid grid-cols-[8rem_1fr] gap-3 rounded-xl border border-border px-4 py-3 text-sm"
                  key={`${item.date}-${item.label}-${item.source}`}
                >
                  <time className="font-medium text-foreground">
                    {formatDateForTimeline(item.date)}
                  </time>
                  <div className="grid gap-0.5">
                    <span className="font-medium text-foreground">
                      {item.label}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {item.source}
                    </span>
                  </div>
                </li>
              ))}
            </ol>
          ) : (
            <div className="rounded-xl border border-dashed border-border px-4 py-3 text-sm text-muted-foreground">
              Preencha datas da ficha para montar a cronologia.
            </div>
          )}
        </section>

        {definition.sections.map((section: NotificationSectionDefinition) => (
          <section
            key={section.id}
            className="grid gap-4 rounded-2xl border border-border bg-card p-5"
          >
            <div className="grid gap-1">
              <h3 className="text-base font-semibold">{section.title}</h3>
              <p className="text-sm text-muted-foreground">
                {section.description}
              </p>
            </div>

            <FieldGrid className={getSectionGridClass(section.columns)}>
              {section.fields.map((field: NotificationFieldDefinition) => {
                const name = `form_data.${field.name}` as never
                const shouldRenderUfSelect = isUfTextField(field)
                const isRequired = isFieldRequired(field, formData)
                const label = isRequired ? `${field.label} *` : field.label

                return (
                  <div
                    key={field.name}
                    className={field.fullWidth ? getFieldSpanClass(section.columns) : ""}
                  >
                    {field.kind === "select" || shouldRenderUfSelect ? (
                      <SelectField
                        control={form.control}
                        name={name}
                        label={label}
                        placeholder={field.placeholder}
                        options={field.options ?? ufOptions}
                        clearable={!isRequired}
                      />
                    ) : field.kind === "textarea" ? (
                      <TextareaField
                        control={form.control}
                        name={name}
                        label={label}
                        placeholder={field.placeholder}
                      />
                    ) : field.kind === "date" ? (
                      <DateField
                        control={form.control}
                        name={name}
                        label={label}
                      />
                    ) : field.kind === "checkbox" ? (
                      <FormField
                        control={form.control}
                        name={name}
                        render={({ field: checkboxField }) => (
                          <FormItem className="flex min-h-8 items-center gap-3 rounded-lg border border-border px-3 py-2">
                            <FormControl>
                              <input
                                className="size-4 rounded border-border accent-brand"
                                type="checkbox"
                                checked={!!checkboxField.value}
                                onChange={(event) =>
                                  checkboxField.onChange(event.target.checked)
                                }
                              />
                            </FormControl>
                            <FormLabel className="text-sm font-normal">
                              {label}
                            </FormLabel>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    ) : (
                      <InputField
                        control={form.control}
                        name={name}
                        label={label}
                        placeholder={field.placeholder}
                        type={field.kind === "number" ? "number" : "text"}
                      />
                    )}
                  </div>
                )
              })}
            </FieldGrid>
          </section>
        ))}

        <section className="grid gap-4 rounded-2xl border border-border bg-card p-5">
          <TextareaField
            control={form.control}
            name="notes"
            label="Observações gerais"
            placeholder="Registre complementos relevantes sobre a notificação."
          />
        </section>

        {errorSummary ? (
          <div className="whitespace-pre-line rounded-2xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive">
            {errorSummary}
          </div>
        ) : null}

        <Button
          type="submit"
          className="w-fit"
          disabled={
            isSubmitting ||
            createPatient.isPending ||
            unitsQuery.isPending
          }
        >
          <Save data-icon="inline-start" />
          {submitLabel}
        </Button>
      </form>
    </Form>
  )
}
