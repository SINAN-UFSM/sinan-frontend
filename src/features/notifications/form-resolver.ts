import { zodResolver } from "@hookform/resolvers/zod"
import type { FieldErrors, Resolver } from "react-hook-form"

import { getFormDataErrors } from "@/features/notifications/validation"
import { getNotificationTypeDefinition } from "@/lib/notification-types"
import {
  notificationFormSchema,
  type NotificationFormSchema,
} from "@/schemas/notification.schema"

const baseResolver = zodResolver(
  notificationFormSchema
) as unknown as Resolver<NotificationFormSchema>

/** Valida juntos os dados da notificação e os campos da ficha do agravo escolhido. */
export const notificationFormResolver: Resolver<
  NotificationFormSchema
> = async (values, context, options) => {
  const formDataErrors = getFormDataErrors(
    getNotificationTypeDefinition(values.notification_type_slug),
    values.form_data
  )
  const result = await baseResolver(values, context, options)

  if (formDataErrors.length === 0) {
    return result
  }

  return {
    values: {},
    errors: {
      ...result.errors,
      form_data: Object.fromEntries(
        formDataErrors.map(({ name, type, message }) => [
          name,
          { type, message },
        ])
      ),
    } as FieldErrors<NotificationFormSchema>,
  }
}
