"use client"

import Link from "next/link"
import { Plus } from "lucide-react"

import { ErrorAlert } from "@/components/feedback/error-alert"
import { PageTitle } from "@/components/layout/page-title"
import { DataTable, type DataTableColumn } from "@/components/tables/data-table"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { ROUTES } from "@/lib/constants"
import { usePermission } from "@/hooks/use-permission"
import { useUnits } from "@/hooks/use-units"
import type { Unit } from "@/types/unit"

const columns: DataTableColumn<Unit>[] = [
  {
    key: "name",
    header: "Nome",
    cell: (row) => (
      <Link
        className="font-medium text-brand transition-colors hover:text-brand-hover"
        href={`${ROUTES.units}/${row.id}`}
      >
        {row.name}
      </Link>
    ),
  },
  {
    key: "city",
    header: "Cidade",
    cell: (row) => row.city,
  },
  {
    key: "state",
    header: "UF",
    cell: (row) => row.state,
  },
]

export default function UnitsPage() {
  const canManage = usePermission("units:manage")
  const unitsQuery = useUnits()

  return (
    <>
      <PageTitle
        title="Unidades"
        action={
          canManage ? (
            <Button asChild>
              <Link href={`${ROUTES.units}/new`}>
                <Plus data-icon="inline-start" />
                Nova
              </Link>
            </Button>
          ) : null
        }
      />
      <Card>
        <CardContent className="grid gap-4">
          {unitsQuery.isError ? (
            <ErrorAlert
              error={unitsQuery.error}
              onRetry={() => unitsQuery.refetch()}
              isRetrying={unitsQuery.isFetching}
            />
          ) : null}
          {unitsQuery.isPending ? (
            <Skeleton className="h-32 w-full" />
          ) : unitsQuery.data ? (
            <DataTable
              data={unitsQuery.data.data}
              columns={columns}
              getRowKey={(row) => row.id}
            />
          ) : null}
        </CardContent>
      </Card>
    </>
  )
}
