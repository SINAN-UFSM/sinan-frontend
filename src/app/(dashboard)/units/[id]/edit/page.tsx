"use client"

import { useParams, useRouter } from "next/navigation"

import { RequirePermission } from "@/components/auth/require-permission"
import { ErrorAlert } from "@/components/feedback/error-alert"
import { PageTitle } from "@/components/layout/page-title"
import { UnitForm } from "@/components/units/unit-form"
import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { useUnit, useUpdateUnit } from "@/hooks/use-units"
import { ROUTES } from "@/lib/constants"
import type { UnitSchema } from "@/schemas/unit.schema"

function EditUnit({ id }: { id: string }) {
  const router = useRouter()
  const unitQuery = useUnit(id)
  const updateUnit = useUpdateUnit(id)
  const unit = unitQuery.data
  const detailsPath = `${ROUTES.units}/${id}`

  function handleSubmit(values: UnitSchema) {
    updateUnit.mutate(values, {
      // Tira o formulário do histórico: o Voltar não deve reabri-lo.
      onSuccess: () => router.replace(detailsPath),
    })
  }

  if (unitQuery.isPending) {
    return <Skeleton className="h-48 w-full" />
  }

  if (!unit) {
    return unitQuery.isError ? (
      <ErrorAlert
        error={unitQuery.error}
        onRetry={() => unitQuery.refetch()}
        isRetrying={unitQuery.isFetching}
      />
    ) : (
      <Card>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Não localizamos uma unidade com esse identificador.
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardContent className="grid gap-4">
        {updateUnit.isError ? <ErrorAlert error={updateUnit.error} /> : null}
        <UnitForm
          unit={unit}
          onSubmit={handleSubmit}
          isSubmitting={updateUnit.isPending}
          cancelHref={detailsPath}
        />
      </CardContent>
    </Card>
  )
}

export default function EditUnitPage() {
  const params = useParams<{ id: string }>()

  return (
    <>
      <PageTitle title="Editar unidade" />
      <RequirePermission
        permission="units:manage"
        message="Somente administradores podem editar unidades."
      >
        <EditUnit id={params.id} />
      </RequirePermission>
    </>
  )
}
