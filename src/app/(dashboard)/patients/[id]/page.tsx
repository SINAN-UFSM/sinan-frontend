"use client"

import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import { CalendarDays, FileText, Pencil, User } from "lucide-react"

import { DeactivateButton } from "@/components/feedback/deactivate-button"
import { EmptyState } from "@/components/feedback/empty-state"
import { ErrorAlert } from "@/components/feedback/error-alert"
import { NotFoundCard } from "@/components/feedback/not-found-card"
import { DescriptionList } from "@/components/layout/description-list"
import { PageTitle } from "@/components/layout/page-title"
import { Timeline } from "@/components/patients/timeline"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { buildTimeline } from "@/features/notifications/timeline"
import { ROUTES } from "@/lib/constants"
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
    ? buildTimeline(
        patient.birthDate,
        patientNotifications.map((notification) => ({
          label: notification.notification_type,
          href: `${ROUTES.notifications}/${notification.id}`,
          occurrenceDate: notification.occurrence_date,
          notificationDate: notification.notification_date,
          createdAt: notification.created_at,
          sections: getNotificationTypeDefinition(
            notification.notification_type_slug
          ).sections,
          formData: notification.form_data ?? {},
        }))
      )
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
        <NotFoundCard record="um paciente" />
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
            <DescriptionList
              items={[
                { label: "CPF", value: formatCpf(patient.cpf) },
                { label: "Cartão SUS", value: patient.susCard },
                {
                  label: "Nascimento",
                  value: formatNotificationDate(patient.birthDate),
                },
                { label: "Cidade de nascimento", value: patient.birthCity },
                { label: "Telefone", value: formatPhone(patient.phone) },
                { label: "Endereço", value: patient.currentAddress },
                { label: "Gênero", value: genderLabels[patient.gender] },
                { label: "Raça/cor", value: raceColorLabels[patient.raceColor] },
                {
                  label: "Escolaridade",
                  value: educationLevelLabels[patient.educationLevel],
                },
                {
                  label: "Notificações",
                  value: notificationsQuery.isError
                    ? "-"
                    : patientNotifications.length,
                },
              ]}
            />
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
            <Timeline
              items={timelineItems}
              emptyMessage="Ainda não há datas suficientes para montar a cronologia."
            />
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
            <EmptyState>
              Nenhuma notificação vinculada a este paciente.
            </EmptyState>
          )}
        </CardContent>
      </Card>
    </>
  )
}
