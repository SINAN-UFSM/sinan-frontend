import {
  isFieldEmpty,
  isRequiredByCondition,
  type NotificationFieldDefinition,
  type NotificationTypeDefinition,
} from "@/features/notifications/definitions/shared"

export type FormDataError = {
  name: string
  label: string
  type: "required" | "invalid"
  message: string
}

// Um campo de texto vazio chega como "", que schemas opcionais com formato (ex.: enum)
// recusariam. Se o campo aceita ausência, "" vale como não preenchido.
function normalizeFieldValue(field: NotificationFieldDefinition, value: unknown) {
  if (!isFieldEmpty(value)) {
    return value
  }

  if (field.kind === "number" || field.schema.safeParse(undefined).success) {
    return undefined
  }

  return field.kind === "checkbox" ? false : ""
}

export function isFieldRequired(
  field: NotificationFieldDefinition,
  formData: Record<string, unknown>
) {
  return (
    isRequiredByCondition(field, formData) ||
    !field.schema.safeParse(normalizeFieldValue(field, undefined)).success
  )
}

export function getFormDataErrors(
  definition: Pick<NotificationTypeDefinition, "sections" | "formSchema">,
  formData: Record<string, unknown>
): FormDataError[] {
  const fields = definition.sections.flatMap((section) => section.fields)
  const normalizedFormData = Object.fromEntries(
    fields.map((field) => [
      field.name,
      normalizeFieldValue(field, formData[field.name]),
    ])
  )
  const result = definition.formSchema.safeParse(normalizedFormData, {
    // Só vale para schemas sem mensagem própria, que sairiam em inglês.
    error: () => "Valor inválido",
  })

  if (result.success) {
    return []
  }

  const messages = new Map<string, string>()

  result.error.issues.forEach((issue) => {
    const name = String(issue.path[0])

    if (!messages.has(name)) {
      messages.set(name, issue.message)
    }
  })

  return fields.flatMap((field): FormDataError[] => {
    const message = messages.get(field.name)

    if (message === undefined) {
      return []
    }

    const isEmpty = isFieldEmpty(formData[field.name])

    return [
      {
        name: field.name,
        label: field.label,
        type: isEmpty ? "required" : "invalid",
        message: isEmpty ? "Campo obrigatório" : message,
      },
    ]
  })
}

/**
 * Campos cujo erro exibido não corresponde mais às respostas, porque a regra ou o
 * valor deles depende de outro campo (`requiredWhen` ou os dados do paciente, por
 * exemplo). Erros novos só contam se `includeNewErrors`: antes de tentar salvar, a
 * ficha não acusa o que falta preencher.
 */
export function getOutdatedErrorFields(
  definition: Pick<NotificationTypeDefinition, "sections" | "formSchema">,
  formData: Record<string, unknown>,
  shownErrors: Record<
    string,
    { type?: unknown; message?: unknown } | undefined
  >,
  includeNewErrors: boolean
) {
  const currentErrors = new Map(
    getFormDataErrors(definition, formData).map((error) => [error.name, error])
  )

  return definition.sections
    .flatMap((section) => section.fields.map((field) => field.name))
    .filter((name) => {
      const shown = shownErrors[name]
      const current = currentErrors.get(name)

      if (!shown) {
        return includeNewErrors && current !== undefined
      }

      return shown.type !== current?.type || shown.message !== current?.message
    })
}
