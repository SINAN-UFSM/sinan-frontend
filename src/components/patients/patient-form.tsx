"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { Save } from "lucide-react"
import { useForm } from "react-hook-form"

import { PatientFields } from "@/components/patients/patient-fields"
import { Button } from "@/components/ui/button"
import { Form } from "@/components/ui/form"
import { patientSchema, type PatientSchema } from "@/schemas/patient.schema"

type PatientFormProps = {
  onSubmit: (values: PatientSchema) => void | Promise<void>
  isSubmitting?: boolean
}

export function PatientForm({ onSubmit, isSubmitting }: PatientFormProps) {
  const form = useForm<PatientSchema>({
    resolver: zodResolver(patientSchema),
    defaultValues: {
      name: "",
      cpf: "",
      susCard: "",
      birthDate: "",
      birthCity: "",
      phone: "",
      currentAddress: "",
    },
  })

  return (
    <Form {...form}>
      <form className="grid gap-4" onSubmit={form.handleSubmit(onSubmit)}>
        <PatientFields control={form.control} />
        <Button type="submit" className="w-fit" disabled={isSubmitting}>
          <Save data-icon="inline-start" />
          Salvar
        </Button>
      </form>
    </Form>
  )
}
