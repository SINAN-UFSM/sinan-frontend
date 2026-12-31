"use client"

import Link from "next/link"
import { zodResolver } from "@hookform/resolvers/zod"
import { Save } from "lucide-react"
import { useForm } from "react-hook-form"

import { PatientFields } from "@/components/patients/patient-fields"
import { Button } from "@/components/ui/button"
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
        <div className="flex flex-wrap gap-2">
          <Button type="submit" disabled={isSubmitting}>
            <Save data-icon="inline-start" />
            Salvar
          </Button>
          {cancelHref ? (
            <Button variant="outline" asChild>
              <Link href={cancelHref}>Cancelar</Link>
            </Button>
          ) : null}
        </div>
      </form>
    </Form>
  )
}
