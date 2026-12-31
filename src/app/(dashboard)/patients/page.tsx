"use client"

import Link from "next/link"
import { useState } from "react"
import { Plus } from "lucide-react"

import { ErrorAlert } from "@/components/feedback/error-alert"
import { PageTitle } from "@/components/layout/page-title"
import { DataTable, type DataTableColumn } from "@/components/tables/data-table"
import { TablePagination } from "@/components/tables/table-pagination"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { ROUTES } from "@/lib/constants"
import { formatCpf, formatPhone } from "@/lib/patient-format"
import { usePermission } from "@/hooks/use-permission"
import { usePatients } from "@/hooks/use-patients"
import type { Patient } from "@/types/patient"

const columns: DataTableColumn<Patient>[] = [
  {
    key: "name",
    header: "Nome",
    cell: (row) => (
      <Link
        className="font-medium text-brand transition-colors hover:text-brand-hover"
        href={`${ROUTES.patients}/${row.id}`}
      >
        {row.name}
      </Link>
    ),
  },
  {
    key: "cpf",
    header: "CPF",
    cell: (row) => formatCpf(row.cpf),
  },
  {
    key: "phone",
    header: "Telefone",
    cell: (row) => formatPhone(row.phone),
  },
  {
    key: "actions",
    header: "Ações",
    cell: (row) => (
      <Button variant="outline" size="sm" asChild>
        <Link href={`${ROUTES.patients}/${row.id}`}>Ver cronologia</Link>
      </Button>
    ),
    className: "text-right",
  },
]

export default function PatientsPage() {
  const canManage = usePermission("patients:manage")
  const [page, setPage] = useState(1)
  const patientsQuery = usePatients(page)

  return (
    <>
      <PageTitle
        title="Pacientes"
        action={
          canManage ? (
            <Button asChild>
              <Link href={`${ROUTES.patients}/new`}>
                <Plus data-icon="inline-start" />
                Novo
              </Link>
            </Button>
          ) : null
        }
      />
      <Card>
        <CardContent className="grid gap-4">
          {patientsQuery.isError ? (
            <ErrorAlert
              error={patientsQuery.error}
              onRetry={() => patientsQuery.refetch()}
              isRetrying={patientsQuery.isFetching}
            />
          ) : null}
          {patientsQuery.isPending ? (
            <Skeleton className="h-32 w-full" />
          ) : patientsQuery.data ? (
            <>
              <DataTable
                data={patientsQuery.data.data}
                columns={columns}
                getRowKey={(row) => row.id}
              />
              <TablePagination
                page={patientsQuery.data.page}
                totalPages={patientsQuery.data.totalPages}
                total={patientsQuery.data.total}
                onPageChange={setPage}
                disabled={patientsQuery.isPlaceholderData}
              />
            </>
          ) : null}
        </CardContent>
      </Card>
    </>
  )
}
