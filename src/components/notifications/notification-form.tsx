"use client"

import { ClipboardList, Save } from "lucide-react"
import * as React from "react"
import { useForm, useWatch } from "react-hook-form"

import { Alert } from "@/components/feedback/alert"
import { ErrorAlert } from "@/components/feedback/error-alert"
import { DateField } from "@/components/forms/date-field"
import { FieldGrid } from "@/components/forms/field-grid"
import { SelectField } from "@/components/forms/select-field"
import { TextareaField } from "@/components/forms/textarea-field"
import { NotificationSections } from "@/components/notifications/notification-sections"
import { PatientSection } from "@/components/notifications/patient-section"
import { Timeline } from "@/components/patients/timeline"
import { Button } from "@/components/ui/button"
import { Form } from "@/components/ui/form"
import { useCreatePatient } from "@/hooks/use-patients"
import { useUnits } from "@/hooks/use-units"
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
import { buildTimeline } from "@/features/notifications/timeline"
import { hasUnsavedChanges } from "@/features/notifications/unsaved-changes"
import {
  getOutdatedErrorFields,
  type FormDataError,
} from "@/features/notifications/validation"
import { toLocalDateString } from "@/lib/date"
import {
  getNotificationTypeDefinition,
  notificationStatusOptions,
  notificationTypeOptions,
  type NotificationFieldDefinition,
} from "@/lib/notification-types"
import { getActiveUnitOptions } from "@/lib/unit-options"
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

type NotificationFormProps = {
  onSubmit: (values: NotificationSchema) => void | Promise<void>
  isSubmitting?: boolean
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

export function NotificationForm({
  onSubmit,
  isSubmitting,
}: NotificationFormProps) {
  const createPatient = useCreatePatient()
  const unitsQuery = useUnits()
  const unitOptions = React.useMemo(
    () => getActiveUnitOptions(unitsQuery.data?.data),
    [unitsQuery.data]
  )
  const [submitErrorMessage, setSubmitErrorMessage] = React.useState<
    string | null
  >(null)
  const [pickedPatient, setPickedPatient] = React.useState<Patient | null>(
    null
  )
  const syncedPatientRef = React.useRef(emptyPatientFormData)
  const syncedRecordRef = React.useRef(toRecordFormData(""))
  const formRef = React.useRef<HTMLFormElement>(null)

  // Inclui o que o sistema preenche depois, que não conta como alteração.
  const [initialValues, setInitialValues] =
    React.useState<NotificationFormSchema>(() => ({
      patient_id: undefined,
      patient_mode: "existing",
      new_patient: emptyNewPatient,
      unit_id: unitOptions[0]?.value ?? "",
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

  const selectedUnit = unitsQuery.data?.data.find(
    (unit) => unit.isActive && unit.id === selectedUnitId
  )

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
  const timelineItems = buildTimeline(
    patientMode === "new" ? newPatientBirthDate : selectedPatient?.birthDate,
    [
      {
        label: definition.label,
        occurrenceDate,
        notificationDate,
        sections: definition.sections,
        formData,
      },
    ]
  )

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
      if (unitOptions.length > 0) {
        setSystemValue("unit_id", unitOptions[0].value)
        form.clearErrors("unit_id")
      }

      return
    }

    // A unidade escolhida foi desativada: limpa o campo em vez de trocá-la sem avisar.
    if (!unitOptions.some((unit) => unit.value === selectedUnitId)) {
      setSystemValue("unit_id", "")
      void form.trigger("unit_id")
    }
  }, [form, setSystemValue, unitOptions])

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

  const hasNoActiveUnits = unitsQuery.isSuccess && unitOptions.length === 0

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

          <PatientSection
            selectedPatient={selectedPatient}
            onSelect={(patient) => {
              setSubmitErrorMessage(null)
              setPickedPatient(patient)
            }}
            onModeChange={() => setSubmitErrorMessage(null)}
          />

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

          <Timeline
            items={timelineItems}
            emptyMessage="Preencha datas da ficha para montar a cronologia."
          />
        </section>

        <NotificationSections
          control={form.control}
          sections={definition.sections}
          formData={formData}
        />

        <section className="grid gap-4 rounded-2xl border border-border bg-card p-5">
          <TextareaField
            control={form.control}
            name="notes"
            label="Observações gerais"
            placeholder="Registre complementos relevantes sobre a notificação."
          />
        </section>

        {errorSummary ? (
          // A cada envio, um aviso novo: com os mesmos erros, o anterior não seria anunciado.
          <Alert key={submitCount} className="whitespace-pre-line">
            {errorSummary}
          </Alert>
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
