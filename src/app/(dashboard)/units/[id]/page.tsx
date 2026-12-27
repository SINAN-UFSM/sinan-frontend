"use client"

import { useParams } from "next/navigation"

import { ErrorAlert } from "@/components/feedback/error-alert"
import { PageTitle } from "@/components/layout/page-title"
import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { useUnit } from "@/hooks/use-units"

export default function UnitDetailsPage() {
  const params = useParams<{ id: string }>()
  const unitQuery = useUnit(params.id)
  const unit = unitQuery.data

  if (unitQuery.isPending) {
    return (
      <>
        <PageTitle title="Unidade" />
        <Skeleton className="h-32 w-full" />
      </>
    )
  }

  if (unitQuery.isError) {
    return (
      <>
        <PageTitle title="Unidade" />
        <ErrorAlert
          error={unitQuery.error}
          onRetry={() => unitQuery.refetch()}
          isRetrying={unitQuery.isFetching}
        />
      </>
    )
  }

  if (!unit) {
    return (
      <>
        <PageTitle title="Unidade não encontrada" />
        <Card>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Não localizamos uma unidade com esse identificador.
            </p>
          </CardContent>
        </Card>
      </>
    )
  }

  return (
    <>
      <PageTitle title={unit.name} />
      <Card>
        <CardContent>
          <dl className="grid gap-4 text-sm sm:grid-cols-2">
            <div className="grid gap-1">
              <dt className="text-muted-foreground">Nome</dt>
              <dd className="font-medium">{unit.name}</dd>
            </div>
            <div className="grid gap-1">
              <dt className="text-muted-foreground">Cidade</dt>
              <dd className="font-medium">{unit.city}</dd>
            </div>
            <div className="grid gap-1">
              <dt className="text-muted-foreground">UF</dt>
              <dd className="font-medium">{unit.state}</dd>
            </div>
            <div className="grid gap-1">
              <dt className="text-muted-foreground">Situação</dt>
              <dd className="font-medium">
                {unit.isActive ? "Ativa" : "Inativa"}
              </dd>
            </div>
          </dl>
        </CardContent>
      </Card>
    </>
  )
}
