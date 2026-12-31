import { toLocalDateString } from "@/lib/date"
import type { NotificationSectionDefinition } from "@/lib/notification-types"

export type TimelineItem = {
  date: string
  title: string
  description: string
  href?: string
}

type TimelineNotification = {
  /** Nome do agravo. */
  label: string
  /** Página da notificação, se ela já foi registrada. */
  href?: string
  occurrenceDate?: string
  notificationDate?: string
  createdAt?: string
  sections: readonly NotificationSectionDefinition[]
  formData: Record<string, unknown>
}

/** Aceita `AAAA-MM-DD` ou data e hora ISO, que viram o dia no fuso local. */
function toTimelineDate(value: unknown) {
  if (typeof value !== "string") {
    return undefined
  }

  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return value
  }

  const date = new Date(value)

  return /^\d{4}-\d{2}-\d{2}T/.test(value) && !Number.isNaN(date.getTime())
    ? toLocalDateString(date)
    : undefined
}

/**
 * Indica se uma data da ficha só repete a do cadastro do paciente ou a do registro
 * da notificação, que já têm um item próprio na cronologia.
 */
function isRepeatedRecordDate(
  fieldName: string,
  date: string | undefined,
  recordDates: { birthDate?: string; notificationDate?: string }
) {
  return (
    (fieldName === "patient_birth_date" && date === recordDates.birthDate) ||
    (fieldName === "dt_notification" && date === recordDates.notificationDate)
  )
}

export function getTimelineItemKey(item: TimelineItem) {
  return [item.date, item.title, item.description, item.href].join("|")
}

/** Eventos do paciente e das notificações, sem repetição e em ordem de data. */
export function buildTimeline(
  patientBirthDate: string | undefined,
  notifications: TimelineNotification[]
) {
  const items = new Map<string, TimelineItem>()
  const birthDate = toTimelineDate(patientBirthDate)

  function addItem(
    date: string | undefined,
    title: string,
    description: string,
    href?: string
  ) {
    if (date) {
      const item = { date, title, description, href }

      items.set(getTimelineItemKey(item), item)
    }
  }

  addItem(birthDate, "Nascimento", "Cadastro do paciente")

  notifications.forEach(({ label, href, sections, formData, ...dates }) => {
    const notificationDate = toTimelineDate(dates.notificationDate)

    addItem(
      toTimelineDate(dates.occurrenceDate),
      "Ocorrência do agravo",
      label,
      href
    )

    sections.forEach((section) => {
      section.fields.forEach((field) => {
        const date = toTimelineDate(formData[field.name])

        if (
          field.kind === "date" &&
          !isRepeatedRecordDate(field.name, date, {
            birthDate,
            notificationDate,
          })
        ) {
          addItem(date, field.label, `${label} · ${section.title}`, href)
        }
      })
    })

    addItem(notificationDate, "Notificação registrada", label, href)
    addItem(
      toTimelineDate(dates.createdAt),
      "Registro criado no sistema",
      label,
      href
    )
  })

  return [...items.values()].sort((left, right) =>
    left.date.localeCompare(right.date)
  )
}
