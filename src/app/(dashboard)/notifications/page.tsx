"use client"

import Link from "next/link"
import { Plus } from "lucide-react"

import { ErrorAlert } from "@/components/feedback/error-alert"
import { DataTable, type DataTableColumn } from "@/components/tables/data-table"
import { NotificationStatusBadge } from "@/components/notifications/notification-status-badge"
import { PageTitle } from "@/components/layout/page-title"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { ROUTES } from "@/lib/constants"
import { useNotifications } from "@/hooks/use-notifications"
import { formatNotificationDate } from "@/lib/notification-types"
import type { NotificationWithRelations } from "@/types/notification"

const columns: DataTableColumn<NotificationWithRelations>[] = [
  {
    key: "id",
    header: "ID",
    cell: (row) => row.id,
  },
  {
    key: "patient",
    header: "Paciente",
    cell: (row) => (
      <Link
        className="font-medium text-brand transition-colors hover:text-brand-hover"
        href={`${ROUTES.notifications}/${row.id}`}
      >
        {row.patient_name}
      </Link>
    ),
  },
  {
    key: "type",
    header: "Tipo",
    cell: (row) => row.notification_type,
  },
  {
    key: "unit",
    header: "Unidade",
    cell: (row) => row.unit_name,
  },
  {
    key: "status",
    header: "Status",
    cell: (row) => <NotificationStatusBadge status={row.status} />,
  },
  {
    key: "date",
    header: "Data",
    cell: (row) => formatNotificationDate(row.notification_date),
    className: "text-right",
  },
]

export default function NotificationsPage() {
  const notificationsQuery = useNotifications()

  return (
    <>
      <PageTitle
        title="Notificações"
        description="Notificações registradas no sistema. Abra uma delas para ver os detalhes."
        action={
          <Button asChild>
            <Link href={`${ROUTES.notifications}/new`}>
              <Plus data-icon="inline-start" />
              Nova
            </Link>
          </Button>
        }
      />
      <Card>
        <CardContent className="grid gap-4">
          {notificationsQuery.isError ? (
            <ErrorAlert
              error={notificationsQuery.error}
              onRetry={() => notificationsQuery.refetch()}
              isRetrying={notificationsQuery.isFetching}
            />
          ) : null}
          {notificationsQuery.isPending ? (
            <div className="grid gap-3">
              {Array.from({ length: 5 }).map((_, index) => (
                <Skeleton key={index} className="h-10 w-full" />
              ))}
            </div>
          ) : notificationsQuery.data ? (
            <DataTable
              data={notificationsQuery.data.data}
              columns={columns}
              getRowKey={(row) => row.id}
            />
          ) : null}
        </CardContent>
      </Card>
    </>
  )
}
