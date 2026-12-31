import { isFieldEmpty } from "@/features/notifications/definitions/shared"

/** Valores informados fora da ficha, com os nomes dos campos que os repetem nela. */
type SyncedValues = Record<string, string>

/**
 * Campos da ficha que devem mudar quando os dados de fora dela passam de
 * `previous` para `next`. Ignora os que a ficha não tem e os que foram editados
 * à mão.
 */
export function getSyncedFieldUpdates<Values extends SyncedValues>(
  formData: Record<string, unknown>,
  previous: Values,
  next: Values
) {
  return Object.keys(next)
    .filter((name) => {
      const value = formData[name]

      return (
        name in formData &&
        value !== next[name] &&
        (isFieldEmpty(value) || value === previous[name])
      )
    })
    .map((name) => ({ name, value: next[name] }))
}

/** Leva os dados repetidos da ficha atual para os campos de outra ficha. */
export function carrySyncedFields(
  defaults: Record<string, unknown>,
  currentFormData: Record<string, unknown>,
  values: SyncedValues
) {
  const nextFormData = { ...defaults }

  Object.keys(values).forEach((name) => {
    if (name in defaults) {
      nextFormData[name] = isFieldEmpty(currentFormData[name])
        ? values[name]
        : currentFormData[name]
    }
  })

  return nextFormData
}
