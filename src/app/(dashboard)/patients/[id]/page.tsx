"use client"

import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import { CalendarDays, FileText, Pencil, User } from "lucide-react"

import { DeactivateButton } from "@/components/feedback/deactivate-button"
import { ErrorAlert } from "@/components/feedback/error-alert"
import { PageTitle } from "@/components/layout/page-title"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { isRepeatedRecordDate } from "@/features/notifications/timeline"
import { ROUTES } from "@/lib/constants"
import { toLocalDateString } from "@/lib/date"
import {
  formatNotificationDate,
  getNotificationTypeDefinition,
} from "@/lib/notification-types"
import { formatCpf, formatPhone } from "@/lib/patient-format"
import {
  educationLevelLabels,
  genderLabels,
  raceColorLabels,
} from "@/lib/patient-options"
import { useNotifications } from "@/hooks/use-notifications"
import { useDeactivatePatient, usePatient } from "@/hooks/use-patients"
import { usePermission } from "@/hooks/use-permission"
import type {
  NotificationTypeSlug,
  NotificationWithRelations,
} from "@/types/notification"
import type { Patient } from "@/types/patient"

type PatientTimelineItem = {
  date: string
  title: string
  description: string
  href?: string
}

function normalizeDate(value?: string) {
  if (!value) {
    return undefined
  }

  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return value
  }

  const parsedDate = new Date(value)

  if (Number.isNaN(parsedDate.getTime())) {
    return undefined
  }

  return toLocalDateString(parsedDate)
}

function addTimelineItem(
  items: PatientTimelineItem[],
  item: Omit<PatientTimelineItem, "date"> & { date?: string }
) {
  const date = normalizeDate(item.date)

  if (!date) {
    return
  }

  items.push({
    date,
    title: item.title,
    description: item.description,
    href: item.href,
  })
}

function getNotificationDateItems(
  notification: NotificationWithRelations,
  birthDate?: string
) {
  const items: PatientTimelineItem[] = []
  const definition = getNotificationTypeDefinition(
    notification.notification_type_slug as NotificationTypeSlug
  )
  const formData = notification.form_data ?? {}
  const recordDates = {
    birthDate: normalizeDate(birthDate),
    notificationDate: normalizeDate(notification.notification_date),
  }

  addTimelineItem(items, {
    date: notification.occurrence_date,
    title: "Ocorrência do agravo",
    description: notification.notification_type,
    href: `${ROUTES.notifications}/${notification.id}`,
  })

  definition.sections.forEach((section) => {
    section.fields.forEach((field) => {
      const value = formData[field.name]

      if (
        field.kind !== "date" ||
        typeof value !== "string" ||
        isRepeatedRecordDate(field.name, value, recordDates)
      ) {
        return
      }

      addTimelineItem(items, {
        date: value,
        title: field.label,
        description: `${notification.notification_type} · ${section.title}`,
        href: `${ROUTES.notifications}/${notification.id}`,
      })
    })
  })

  addTimelineItem(items, {
    date: notification.notification_date,
    title: "Notificação registrada",
    description: notification.notification_type,
    href: `${ROUTES.notifications}/${notification.id}`,
  })

  addTimelineItem(items, {
    date: notification.created_at,
    title: "Registro criado no sistema",
    description: notification.notification_type,
    href: `${ROUTES.notifications}/${notification.id}`,
  })

  return items
}

function buildPatientTimeline(
  patient: Patient,
  notifications: NotificationWithRelations[]
) {
  const items: PatientTimelineItem[] = []

  addTimelineItem(items, {
    date: patient.birthDate,
    title: "Nascimento",
    description: "Cadastro do paciente",
  })

  notifications.forEach((notification) => {
    items.push(...getNotificationDateItems(notification, patient.birthDate))
  })

  return items
    .filter(
      (item, index, list) =>
        list.findIndex(
          (current) =>
            current.date === item.date &&
            current.title === item.title &&
            current.description === item.description &&
            current.href === item.href
        ) === index
    )
    .sort((left, right) => left.date.localeCompare(right.date))
}

export default function PatientDetailsPage() {
  const params = useParams<{ id: string }>()
  const router = useRouter()
  const canManage = usePermission("patients:manage")
  const patientQuery = usePatient(params.id)
  const deactivatePatient = useDeactivatePatient(params.id)
  const notificationsQuery = useNotifications()
  const notifications = notificationsQuery.data?.data ?? []
  const patient = patientQuery.data
  const patientNotifications = notifications.filter(
    (notification) => notification.patient_id === params.id
  )
  const timelineItems = patient
    ? buildPatientTimeline(patient, patientNotifications)
    : []
  const isLoading = patientQuery.isPending || notificationsQuery.isPending

  async function handleDeactivate() {
    await deactivatePatient.mutateAsync()
    // A API não informa que o paciente está inativo, então a página não fica aberta.
    router.replace(ROUTES.patients)
  }

  if (isLoading) {
    return (
      <>
        <PageTitle title="Paciente" />
        <div className="grid gap-4">
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-72 w-full" />
        </div>
      </>
    )
  }

  if (patientQuery.isError) {
    return (
      <>
        <PageTitle title="Paciente" />
        <ErrorAlert
          error={patientQuery.error}
          onRetry={() => patientQuery.refetch()}
          isRetrying={patientQuery.isFetching}
        />
      </>
    )
  }

  if (!patient) {
    return (
      <>
        <PageTitle title="Paciente não encontrado" />
        <Card>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Não localizamos um paciente com esse identificador.
            </p>
          </CardContent>
        </Card>
      </>
    )
  }

  return (
    <>
      <PageTitle
        title={patient.name}
        description="Cronologia clínica e administrativa consolidada do paciente."
        action={
          canManage ? (
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" asChild>
                <Link href={`${ROUTES.patients}/${patient.id}/edit`}>
                  <Pencil data-icon="inline-start" />
                  Editar
                </Link>
              </Button>
              <DeactivateButton
                title="Desativar este paciente?"
                description="Ele deixará de aparecer na lista e na busca, e novas notificações não poderão usá-lo. As já registradas serão mantidas. O sistema não permite reativá-lo nem cadastrar outro paciente com o mesmo CPF ou cartão SUS."
                onConfirm={handleDeactivate}
              />
            </div>
          ) : null
        }
      />

      <div className="grid gap-4 lg:grid-cols-[0.8fr_1.2fr]">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="size-4 text-brand" />
              Dados do paciente
            </CardTitle>
            <CardDescription>Informações básicas do cadastro.</CardDescription>
          </CardHeader>
          <CardContent>
            <dl className="grid gap-3 text-sm">
              <div className="grid gap-1">
                <dt className="text-muted-foreground">CPF</dt>
                <dd className="font-medium">{formatCpf(patient.cpf)}</dd>
              </div>
              <div className="grid gap-1">
                <dt className="text-muted-foreground">Cartão SUS</dt>
                <dd className="font-medium">{patient.susCard}</dd>
              </div>
              <div className="grid gap-1">
                <dt className="text-muted-foreground">Nascimento</dt>
                <dd className="font-medium">
                  {formatNotificationDate(patient.birthDate)}
                </dd>
              </div>
              <div className="grid gap-1">
                <dt className="text-muted-foreground">Cidade de nascimento</dt>
                <dd className="font-medium">{patient.birthCity}</dd>
              </div>
              <div className="grid gap-1">
                <dt className="text-muted-foreground">Telefone</dt>
                <dd className="font-medium">{formatPhone(patient.phone)}</dd>
              </div>
              <div className="grid gap-1">
                <dt className="text-muted-foreground">Endereço</dt>
                <dd className="font-medium">{patient.currentAddress}</dd>
              </div>
              <div className="grid gap-1">
                <dt className="text-muted-foreground">Gênero</dt>
                <dd className="font-medium">{genderLabels[patient.gender]}</dd>
              </div>
              <div className="grid gap-1">
                <dt className="text-muted-foreground">Raça/cor</dt>
                <dd className="font-medium">{raceColorLabels[patient.raceColor]}</dd>
              </div>
              <div className="grid gap-1">
                <dt className="text-muted-foreground">Escolaridade</dt>
                <dd className="font-medium">
                  {educationLevelLabels[patient.educationLevel]}
                </dd>
              </div>
              <div className="grid gap-1">
                <dt className="text-muted-foreground">Notificações</dt>
                <dd className="font-medium">
                  {notificationsQuery.isError
                    ? "-"
                    : patientNotifications.length}
                </dd>
              </div>
            </dl>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CalendarDays className="size-4 text-brand" />
              Cronologia do paciente
            </CardTitle>
            <CardDescription>
              Eventos ordenados por data a partir das fichas e notificações.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {timelineItems.length > 0 ? (
              <ol className="relative grid gap-4 before:absolute before:bottom-3 before:left-[5.25rem] before:top-3 before:w-px before:bg-border">
                {timelineItems.map((item) => (
                  <li
                    className="relative grid grid-cols-[4.5rem_1fr] gap-4 text-sm"
                    key={`${item.date}-${item.title}-${item.description}-${item.href ?? ""}`}
                  >
                    <time className="pt-1 text-xs font-medium text-muted-foreground">
                      {formatNotificationDate(item.date)}
                    </time>
                    <div className="rounded-xl border border-border bg-background px-4 py-3">
                      <p className="font-medium text-foreground">{item.title}</p>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {item.description}
                      </p>
                      {item.href ? (
                        <Link
                          className="mt-2 inline-flex text-xs font-medium text-brand transition-colors hover:text-brand-hover"
                          href={item.href}
                        >
                          Abrir notificação
                        </Link>
                      ) : null}
                    </div>
                  </li>
                ))}
              </ol>
            ) : (
              <div className="rounded-xl border border-dashed border-border px-4 py-6 text-sm text-muted-foreground">
                Ainda não há datas suficientes para montar a cronologia.
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="size-4 text-brand" />
            Notificações vinculadas
          </CardTitle>
          <CardDescription>Fichas registradas para este paciente.</CardDescription>
        </CardHeader>
        <CardContent>
          {notificationsQuery.isError ? (
            <ErrorAlert
              error={notificationsQuery.error}
              onRetry={() => notificationsQuery.refetch()}
              isRetrying={notificationsQuery.isFetching}
            />
          ) : patientNotifications.length > 0 ? (
            <div className="grid gap-3">
              {patientNotifications.map((notification) => (
                <Link
                  className="grid gap-1 rounded-xl border border-border px-4 py-3 transition-colors hover:border-brand/40 hover:bg-muted/50 sm:grid-cols-[1fr_auto] sm:items-center"
                  href={`${ROUTES.notifications}/${notification.id}`}
                  key={notification.id}
                >
                  <div>
                    <p className="text-sm font-medium text-foreground">
                      {notification.notification_type}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {notification.unit_name}
                    </p>
                  </div>
                  <time className="text-xs font-medium text-muted-foreground">
                    {formatNotificationDate(notification.notification_date)}
                  </time>
                </Link>
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-border px-4 py-6 text-sm text-muted-foreground">
              Nenhuma notificação vinculada a este paciente.
            </div>
          )}
        </CardContent>
      </Card>
    </>
  )
}
