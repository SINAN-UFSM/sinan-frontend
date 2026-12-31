"use client"

import { useParams, useRouter } from "next/navigation"

import { RequirePermission } from "@/components/auth/require-permission"
import { ErrorAlert } from "@/components/feedback/error-alert"
import { PageTitle } from "@/components/layout/page-title"
import { PatientForm } from "@/components/patients/patient-form"
import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { usePatient, useUpdatePatient } from "@/hooks/use-patients"
import { ROUTES } from "@/lib/constants"
import type { PatientSchema } from "@/schemas/patient.schema"

function EditPatient({ id }: { id: string }) {
  const router = useRouter()
  const patientQuery = usePatient(id)
  const updatePatient = useUpdatePatient(id)
  const patient = patientQuery.data
  const detailsPath = `${ROUTES.patients}/${id}`

  function handleSubmit(values: PatientSchema) {
    updatePatient.mutate(values, {
      // Tira o formulário do histórico: o Voltar não deve reabri-lo.
      onSuccess: () => router.replace(detailsPath),
    })
  }

  if (patientQuery.isPending) {
    return <Skeleton className="h-72 w-full" />
  }

  if (!patient) {
    return patientQuery.isError ? (
      <ErrorAlert
        error={patientQuery.error}
        onRetry={() => patientQuery.refetch()}
        isRetrying={patientQuery.isFetching}
      />
    ) : (
      <Card>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Não localizamos um paciente com esse identificador.
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardContent className="grid gap-4">
        {updatePatient.isError ? (
          <ErrorAlert error={updatePatient.error} />
        ) : null}
        <PatientForm
          patient={patient}
          onSubmit={handleSubmit}
          isSubmitting={updatePatient.isPending}
          cancelHref={detailsPath}
        />
      </CardContent>
    </Card>
  )
}

export default function EditPatientPage() {
  const params = useParams<{ id: string }>()

  return (
    <>
      <PageTitle
        title="Editar paciente"
        description="As notificações já registradas mantêm os dados que o paciente tinha quando foram criadas."
      />
      <RequirePermission
        permission="patients:manage"
        message="Somente administradores podem editar pacientes."
      >
        <EditPatient id={params.id} />
      </RequirePermission>
    </>
  )
}
