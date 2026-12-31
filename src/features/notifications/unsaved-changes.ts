import { isFieldEmpty } from "@/features/notifications/definitions/shared"

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}

function isBlank(value: unknown) {
  return value === false || isFieldEmpty(value)
}

/**
 * Compara as respostas da ficha com os valores iniciais. As várias formas de
 * campo vazio (`""`, `undefined`, caixa desmarcada) são equivalentes: apagar o
 * que foi digitado desfaz a alteração.
 */
export function hasUnsavedChanges(value: unknown, initial: unknown): boolean {
  if (isPlainObject(value) || isPlainObject(initial)) {
    const current = isPlainObject(value) ? value : {}
    const reference = isPlainObject(initial) ? initial : {}

    return [
      ...new Set([...Object.keys(current), ...Object.keys(reference)]),
    ].some((key) => hasUnsavedChanges(current[key], reference[key]))
  }

  if (isBlank(value) && isBlank(initial)) {
    return false
  }

  return !Object.is(value, initial)
}
