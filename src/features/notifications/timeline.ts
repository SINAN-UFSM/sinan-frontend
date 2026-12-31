/**
 * Indica se uma data da ficha só repete a do cadastro do paciente ou a do registro
 * da notificação, que já têm um item próprio na cronologia.
 */
export function isRepeatedRecordDate(
  fieldName: string,
  value: string,
  recordDates: { birthDate?: string; notificationDate?: string }
) {
  return (
    (fieldName === "patient_birth_date" && value === recordDates.birthDate) ||
    (fieldName === "dt_notification" && value === recordDates.notificationDate)
  )
}
