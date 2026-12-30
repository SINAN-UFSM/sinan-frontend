"use client"

import { Bell, CheckCircle2, ClipboardList, Search } from "lucide-react"

import { DashboardLoadingState } from "@/app/(dashboard)/dashboard/dashboard-loading"
import { BarChart } from "@/components/charts/bar-chart"
import { LineChart } from "@/components/charts/line-chart"
import { ErrorAlert } from "@/components/feedback/error-alert"
import { PageTitle } from "@/components/layout/page-title"
import { DiseaseMap } from "@/components/maps/disease-map"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { useDashboard } from "@/hooks/use-dashboard"
import { useNotifications } from "@/hooks/use-notifications"
import { useUnits } from "@/hooks/use-units"
import { getNotificationStatusLabel } from "@/lib/notification-types"

const numberFormatter = new Intl.NumberFormat("pt-BR")

export default function DashboardPage() {
  const dashboardQuery = useDashboard()
  const notificationsQuery = useNotifications()
  const unitsQuery = useUnits()
  const summary = dashboardQuery.data
  const failedMapQueries = [notificationsQuery, unitsQuery].filter(
    (query) => query.isError
  )

  if (dashboardQuery.isPending && !summary) {
    return <DashboardLoadingState />
  }

  return (
    <>
      <PageTitle title="Dashboard" description="Resumo operacional do sistema." />

      {dashboardQuery.isError ? (
        <ErrorAlert
          error={dashboardQuery.error}
          onRetry={() => dashboardQuery.refetch()}
          isRetrying={dashboardQuery.isFetching}
        />
      ) : null}

      {summary ? (
        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <MetricCard
            title="Notificações"
            value={summary.totalNotifications}
            icon={Bell}
          />
          <MetricCard
            title={getNotificationStatusLabel("pending")}
            value={summary.pendingNotifications}
            icon={ClipboardList}
          />
          <MetricCard
            title={getNotificationStatusLabel("in_review")}
            value={summary.inReviewNotifications}
            icon={Search}
          />
          <MetricCard
            title={getNotificationStatusLabel("resolved")}
            value={summary.resolvedNotifications}
            icon={CheckCircle2}
          />
        </section>
      ) : null}

      <DiseaseMap
        notifications={notificationsQuery.data?.data}
        units={unitsQuery.data?.data}
        error={failedMapQueries[0]?.error}
        onRetry={() => failedMapQueries.forEach((query) => query.refetch())}
        isRetrying={failedMapQueries.some((query) => query.isFetching)}
      />

      {summary ? (
        <section className="grid gap-4 xl:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Evolução mensal</CardTitle>
              <CardDescription>Notificações registradas por mês.</CardDescription>
            </CardHeader>
            <CardContent>
              <LineChart
                data={summary.monthly}
                xKey="month"
                className="h-72 w-full"
                lines={[
                  {
                    key: "notifications",
                    label: "Notificações",
                    color: "var(--chart-1)",
                  },
                  {
                    key: "resolved",
                    label: getNotificationStatusLabel("resolved"),
                    color: "var(--chart-2)",
                  },
                ]}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Status</CardTitle>
              <CardDescription>Distribuição das notificações.</CardDescription>
            </CardHeader>
            <CardContent>
              <BarChart
                data={summary.byStatus.map(({ status, total }) => ({
                  status: getNotificationStatusLabel(status),
                  total,
                }))}
                xKey="status"
                valueKey="total"
                label="Total"
                color="var(--chart-3)"
                className="h-72 w-full"
              />
            </CardContent>
          </Card>
        </section>
      ) : null}
    </>
  )
}

function MetricCard({
  title,
  value,
  icon: Icon,
}: {
  title: string
  value: number
  icon: React.ComponentType<React.SVGProps<SVGSVGElement>>
}) {
  return (
    <Card>
      <CardHeader>
        <CardDescription>{title}</CardDescription>
        <CardAction>
          <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Icon className="size-4" />
          </div>
        </CardAction>
      </CardHeader>
      <CardContent>
        <p className="text-3xl font-semibold tracking-tight">
          {numberFormatter.format(value)}
        </p>
      </CardContent>
    </Card>
  )
}
