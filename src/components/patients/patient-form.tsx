"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"

import { FormActions } from "@/components/forms/form-actions"
import { PatientFields } from "@/components/patients/patient-fields"
import { Form } from "@/components/ui/form"
import { formatCpf, formatPhone } from "@/lib/patient-format"
import { patientSchema, type PatientSchema } from "@/schemas/patient.schema"
import type { Patient } from "@/types/patient"

type PatientFormProps = {
  /** Paciente em edição. Sem ele, o formulário começa vazio. */
  patient?: Patient
  onSubmit: (values: PatientSchema) => void | Promise<void>
  isSubmitting?: boolean
  /** Quando informado, exibe o botão "Cancelar". */
  cancelHref?: string
}

export function PatientForm({
  patient,
  onSubmit,
  isSubmitting,
  cancelHref,
}: PatientFormProps) {
  const form = useForm<PatientSchema>({
    resolver: zodResolver(patientSchema),
    defaultValues: {
      name: patient?.name ?? "",
      cpf: formatCpf(patient?.cpf ?? ""),
      susCard: patient?.susCard ?? "",
      birthDate: patient?.birthDate ?? "",
      birthCity: patient?.birthCity ?? "",
      phone: formatPhone(patient?.phone ?? ""),
      gender: patient?.gender,
      raceColor: patient?.raceColor,
      educationLevel: patient?.educationLevel,
      currentAddress: patient?.currentAddress ?? "",
    },
  })

  return (
    <Form {...form}>
      <form className="grid gap-4" onSubmit={form.handleSubmit(onSubmit)}>
        <PatientFields control={form.control} />
        <FormActions isSubmitting={isSubmitting} cancelHref={cancelHref} />
      </form>
    </Form>
  )
}
