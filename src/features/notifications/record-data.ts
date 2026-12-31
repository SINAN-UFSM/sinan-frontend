import type { Unit } from "@/types/unit"

type UnitSource = Pick<Unit, "name" | "city" | "state">

// O mesmo dado tem nomes diferentes conforme a ficha.
const equivalentFieldNames = [
  ["uf_notification", "notification_uf"],
  ["city_notification", "notification_city"],
] as const

/** Data e unidade da notificação com os nomes dos campos das fichas. */
export type RecordFormData = {
  dt_notification: string
  health_unit_name: string
  uf_notification: string
  notification_uf: string
  city_notification: string
  notification_city: string
}

export function toRecordFormData(
  notificationDate: string,
  unit?: UnitSource
): RecordFormData {
  const state = unit?.state ?? ""
  const city = unit?.city ?? ""

  return {
    dt_notification: notificationDate,
    health_unit_name: unit?.name ?? "",
    uf_notification: state,
    notification_uf: state,
    city_notification: city,
    notification_city: city,
  }
}

/** Repete cada resposta nos nomes equivalentes, para levá-la a qualquer ficha. */
export function withEquivalentFields(formData: Record<string, unknown>) {
  const nextFormData = { ...formData }

  equivalentFieldNames.forEach(([first, second]) => {
    nextFormData[first] ??= formData[second]
    nextFormData[second] ??= formData[first]
  })

  return nextFormData
}
