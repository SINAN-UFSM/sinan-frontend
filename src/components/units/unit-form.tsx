"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"

import { FormActions } from "@/components/forms/form-actions"
import { InputField } from "@/components/forms/input-field"
import { SelectField } from "@/components/forms/select-field"
import { Form } from "@/components/ui/form"
import { ufOptions } from "@/lib/uf-options"
import { unitSchema, type UnitSchema } from "@/schemas/unit.schema"
import type { Unit } from "@/types/unit"

type UnitFormProps = {
  /** Unidade em edição. Sem ela, o formulário começa vazio. */
  unit?: Unit
  onSubmit: (values: UnitSchema) => void | Promise<void>
  isSubmitting?: boolean
  /** Quando informado, exibe o botão "Cancelar". */
  cancelHref?: string
}

export function UnitForm({
  unit,
  onSubmit,
  isSubmitting,
  cancelHref,
}: UnitFormProps) {
  const form = useForm<UnitSchema>({
    resolver: zodResolver(unitSchema),
    defaultValues: {
      name: unit?.name ?? "",
      city: unit?.city ?? "",
      state: unit?.state ?? "",
    },
  })

  return (
    <Form {...form}>
      <form className="grid gap-4" onSubmit={form.handleSubmit(onSubmit)}>
        <InputField control={form.control} name="name" label="Nome *" />
        <div className="grid items-start gap-4 sm:grid-cols-[1fr_160px]">
          <InputField control={form.control} name="city" label="Cidade *" />
          <SelectField control={form.control} name="state" label="UF *" options={ufOptions} />
        </div>
        <FormActions isSubmitting={isSubmitting} cancelHref={cancelHref} />
      </form>
    </Form>
  )
}
