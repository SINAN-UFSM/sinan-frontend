"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { Save } from "lucide-react"
import { useForm } from "react-hook-form"

import { InputField } from "@/components/forms/input-field"
import { SelectField } from "@/components/forms/select-field"
import { Button } from "@/components/ui/button"
import { Form } from "@/components/ui/form"
import { useUnits } from "@/hooks/use-units"
import { userSchema, type UserSchema } from "@/schemas/user.schema"

const roleOptions = [
  { label: "Usuário", value: "user" },
  { label: "Administrador", value: "admin" },
]

type UserFormProps = {
  /** Retorna `true` quando o usuário foi criado, para limpar o formulário. */
  onSubmit: (values: UserSchema) => Promise<boolean>
  /** Chamado quando a pessoa tenta salvar e o formulário tem erros. */
  onInvalidSubmit?: () => void
  isSubmitting?: boolean
}

export function UserForm({
  onSubmit,
  onInvalidSubmit,
  isSubmitting,
}: UserFormProps) {
  const unitsQuery = useUnits()
  const unitOptions = (unitsQuery.data?.data ?? [])
    .filter((unit) => unit.isActive)
    .map((unit) => ({
      label: `${unit.name} (${unit.city}/${unit.state})`,
      value: unit.id,
    }))

  const form = useForm<UserSchema>({
    resolver: zodResolver(userSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      passwordConfirmation: "",
      role: "user",
      unitId: "",
    },
  })

  async function handleSubmit(values: UserSchema) {
    if (await onSubmit(values)) {
      form.reset()
    }
  }

  function getUnitDescription() {
    if (unitsQuery.isPending) {
      return "Carregando unidades..."
    }

    if (unitsQuery.isError) {
      return "Não foi possível carregar as unidades. Recarregue a página."
    }

    return unitOptions.length === 0
      ? "Nenhuma unidade ativa. Cadastre uma unidade antes de criar o usuário."
      : undefined
  }

  return (
    <Form {...form}>
      <form
        className="grid gap-4"
        onSubmit={form.handleSubmit(handleSubmit, onInvalidSubmit)}
        noValidate
      >
        <div className="grid items-start gap-4 sm:grid-cols-2">
          <InputField
            control={form.control}
            name="name"
            label="Nome completo *"
            autoComplete="off"
          />
          <InputField
            control={form.control}
            name="email"
            label="E-mail *"
            type="email"
            placeholder="nome@instituicao.gov.br"
            autoComplete="off"
          />
          <InputField
            control={form.control}
            name="password"
            label="Senha *"
            type="password"
            placeholder="Mínimo de 8 caracteres"
            autoComplete="new-password"
          />
          <InputField
            control={form.control}
            name="passwordConfirmation"
            label="Confirmar senha *"
            type="password"
            autoComplete="new-password"
          />
          <SelectField
            control={form.control}
            name="role"
            label="Papel *"
            options={roleOptions}
          />
          <SelectField
            control={form.control}
            name="unitId"
            label="Unidade *"
            placeholder="Selecione uma unidade"
            options={unitOptions}
            disabled={unitOptions.length === 0}
            description={getUnitDescription()}
          />
        </div>
        <Button type="submit" className="w-fit" disabled={isSubmitting}>
          <Save data-icon="inline-start" />
          {isSubmitting ? "Salvando..." : "Salvar"}
        </Button>
      </form>
    </Form>
  )
}
