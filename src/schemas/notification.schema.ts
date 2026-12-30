import { z } from "zod"

import { isDateAfter, toLocalDateString } from "@/lib/date"
import { patientSchema } from "@/schemas/patient.schema"
import {
  notificationStatuses,
  notificationTypeSlugs,
  type NotificationTypeSlug,
} from "@/types/notification"

const optionalTextSchema = z.string().optional()
const formDataSchema = z.record(z.string(), z.unknown())
const notificationTypeSlugSchema = z.custom<NotificationTypeSlug>(
  (value) =>
    typeof value === "string" &&
    notificationTypeSlugs.includes(value as NotificationTypeSlug),
  "Tipo de notificação inválido"
)

// "Hoje" é calculado a cada validação: a página pode ficar aberta de um dia para o outro.
function isNotFutureDate(value: string) {
  return !isDateAfter(value, toLocalDateString(new Date()))
}

const notificationBaseSchema = z.object({
  patient_id: z.string().min(1, "Paciente obrigatório"),
  unit_id: z.string().min(1, "Unidade obrigatória"),
  status: z.enum(notificationStatuses),
  notification_date: z
    .string()
    .min(1, "Data da notificação obrigatória")
    .refine(isNotFutureDate, "A data da notificação não pode ser futura"),
  occurrence_date: z
    .string()
    .min(1, "Data da ocorrência obrigatória")
    .refine(isNotFutureDate, "A data da ocorrência não pode ser futura"),
  notes: optionalTextSchema,
})

// Sem regras de preenchimento: new_patient fica vazio quando se usa um paciente
// existente. A validação com patientSchema é feita no superRefine, só no modo "new".
const notificationDraftPatientSchema = z.object({
  name: z.string(),
  cpf: z.string(),
  susCard: z.string(),
  birthDate: z.string(),
  birthCity: z.string(),
  phone: z.string(),
  gender: z.string(),
  raceColor: z.string(),
  educationLevel: z.string(),
  currentAddress: z.string(),
})

const notificationFormBaseSchema = notificationBaseSchema.extend({
  patient_id: z.string().optional(),
  patient_mode: z.enum(["existing", "new"]),
  new_patient: notificationDraftPatientSchema,
})

export const notificationSchema = notificationBaseSchema.extend({
  notification_type_slug: notificationTypeSlugSchema,
  form_data: formDataSchema,
})

export const notificationFormSchema = notificationFormBaseSchema
  .extend({
    notification_type_slug: notificationTypeSlugSchema,
    form_data: formDataSchema,
  })
  .superRefine((values, ctx) => {
    if (
      values.notification_date &&
      isDateAfter(values.occurrence_date, values.notification_date)
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["occurrence_date"],
        message:
          "A data da ocorrência não pode ser posterior à data da notificação",
      })
    }

    if (values.patient_mode === "existing") {
      if (!values.patient_id) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["patient_id"],
          message: "Selecione um paciente para continuar",
        })
      }

      return
    }

    const parsedPatient = patientSchema.safeParse(values.new_patient)

    if (parsedPatient.success) {
      return
    }

    parsedPatient.error.issues.forEach((issue) => {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["new_patient", ...issue.path],
        message: issue.message,
      })
    })
  })

export type NotificationSchema = z.infer<typeof notificationSchema>
export type NotificationFormSchema = z.infer<typeof notificationFormSchema>
