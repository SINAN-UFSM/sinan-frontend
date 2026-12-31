"use client"

import { useQuery } from "@tanstack/react-query"

import { RequirePermission } from "@/components/auth/require-permission"
import { ErrorAlert } from "@/components/feedback/error-alert"
import { PageTitle } from "@/components/layout/page-title"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { reportService } from "@/services/report.service"

function ReportSummary() {
  const reportQuery = useQuery({
    queryKey: ["reports", "summary"],
    queryFn: reportService.summary,
  })

  return (
    <Card>
      <CardHeader>
        <CardTitle>Resumo</CardTitle>
      </CardHeader>
      <CardContent className="grid gap-4">
        {reportQuery.isError ? (
          <ErrorAlert
            error={reportQuery.error}
            onRetry={() => reportQuery.refetch()}
            isRetrying={reportQuery.isFetching}
          />
        ) : null}
        {reportQuery.isPending ? (
          <Skeleton className="h-24 w-full" />
        ) : reportQuery.data ? (
          <dl className="grid gap-3 text-sm sm:grid-cols-3">
            <div>
              <dt className="text-muted-foreground">Notificações</dt>
              <dd className="text-2xl font-semibold">
                {reportQuery.data.totalNotifications}
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Pacientes</dt>
              <dd className="text-2xl font-semibold">
                {reportQuery.data.totalPatients}
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Unidades</dt>
              <dd className="text-2xl font-semibold">
                {reportQuery.data.totalUnits}
              </dd>
            </div>
          </dl>
        ) : null}
      </CardContent>
    </Card>
  )
}

export default function ReportsPage() {
  return (
    <>
      <PageTitle title="Relatórios" />
      <RequirePermission
        permission="reports:read"
        message="Somente administradores podem acessar os relatórios."
      >
        <ReportSummary />
      </RequirePermission>
    </>
  )
}
