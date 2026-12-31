"use client"

import { useRouter } from "next/navigation"

import { RequirePermission } from "@/components/auth/require-permission"
import { ErrorAlert } from "@/components/feedback/error-alert"
import { PageTitle } from "@/components/layout/page-title"
import { UnitForm } from "@/components/units/unit-form"
import { Card, CardContent } from "@/components/ui/card"
import { ROUTES } from "@/lib/constants"
import { useCreateUnit } from "@/hooks/use-units"
import type { UnitSchema } from "@/schemas/unit.schema"

export default function NewUnitPage() {
  const router = useRouter()
  const createUnit = useCreateUnit()

  function handleSubmit(values: UnitSchema) {
    createUnit.mutate(values, {
      onSuccess: () => router.push(ROUTES.units),
    })
  }

  return (
    <>
      <PageTitle title="Nova unidade" />
      <RequirePermission
        permission="units:manage"
        message="Somente administradores podem cadastrar unidades."
      >
        <Card>
          <CardContent className="grid gap-4">
            {createUnit.isError ? <ErrorAlert error={createUnit.error} /> : null}
            <UnitForm onSubmit={handleSubmit} isSubmitting={createUnit.isPending} />
          </CardContent>
        </Card>
      </RequirePermission>
    </>
  )
}
