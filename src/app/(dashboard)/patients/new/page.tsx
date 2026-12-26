"use client"

import { useRouter } from "next/navigation"

import { RequirePermission } from "@/components/auth/require-permission"
import { ErrorAlert } from "@/components/feedback/error-alert"
import { PageTitle } from "@/components/layout/page-title"
import { PatientForm } from "@/components/patients/patient-form"
import { Card, CardContent } from "@/components/ui/card"
import { ROUTES } from "@/lib/constants"
import { useCreatePatient } from "@/hooks/use-patients"
import type { PatientSchema } from "@/schemas/patient.schema"

export default function NewPatientPage() {
  const router = useRouter()
  const createPatient = useCreatePatient()

  function handleSubmit(values: PatientSchema) {
    createPatient.mutate(values, {
      onSuccess: () => router.push(ROUTES.patients),
    })
  }

  return (
    <>
      <PageTitle title="Novo paciente" />
      <RequirePermission
        permission="patients:manage"
        message="Somente administradores podem cadastrar pacientes."
      >
        <Card>
          <CardContent className="grid gap-4">
            {createPatient.isError ? (
              <ErrorAlert error={createPatient.error} />
            ) : null}
            <PatientForm
              onSubmit={handleSubmit}
              isSubmitting={createPatient.isPending}
            />
          </CardContent>
        </Card>
      </RequirePermission>
    </>
  )
}
