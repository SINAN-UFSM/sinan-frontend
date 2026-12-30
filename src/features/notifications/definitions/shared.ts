import { z } from "zod"

import { isValidCpf, isValidSusCard } from "@/lib/patient-documents"

export type NotificationFieldKind =
  | "text"
  | "textarea"
  | "date"
  | "number"
  | "select"
  | "checkbox"

export type NotificationFieldOption = {
  label: string
  value: string
}

export type NotificationFieldCondition = {
  field: string
  values: readonly string[]
  // Condições que também precisam ser atendidas.
  and?: readonly Omit<NotificationFieldCondition, "and">[]
}

export type NotificationFieldDefinition<
  TName extends string = string,
  TSchema extends z.ZodTypeAny = z.ZodTypeAny,
> = {
  name: TName
  label: string
  kind: NotificationFieldKind
  schema: TSchema
  defaultValue: z.input<TSchema>
  placeholder?: string
  fullWidth?: boolean
  options?: NotificationFieldOption[]
  // Torna obrigatório um campo opcional quando qualquer uma das condições é atendida.
  requiredWhen?: readonly NotificationFieldCondition[]
}

export type NotificationSectionDefinition<
  TFields extends readonly NotificationFieldDefinition[] = readonly NotificationFieldDefinition[],
> = {
  id: string
  title: string
  description: string
  columns?: 1 | 2 | 3
  fields: TFields
}

type Simplify<T> = {
  [Key in keyof T]: T[Key]
} & {}

type UnionToIntersection<T> = (
  T extends unknown ? (value: T) => void : never
) extends (value: infer Result) => void
  ? Result
  : never

type SectionFieldShape<TSection extends NotificationSectionDefinition> = {
  [Field in TSection["fields"][number]as Field["name"]]: Field["schema"]
}

export type NotificationSectionShape<
  TSections extends readonly NotificationSectionDefinition[],
> = Simplify<
  UnionToIntersection<SectionFieldShape<TSections[number]>> & z.ZodRawShape
>

export type NotificationFormDefaults<
  TSections extends readonly NotificationSectionDefinition[],
> = {
    [Key in keyof NotificationSectionShape<TSections>]: z.input<
      NotificationSectionShape<TSections>[Key]
    >
  }

export type NotificationTypeDefinition<
  TSlug extends string = string,
  TSections extends readonly NotificationSectionDefinition[] = readonly NotificationSectionDefinition[],
  TFormSchema extends z.ZodTypeAny = z.ZodTypeAny,
  TDraftFormSchema extends z.ZodTypeAny = TFormSchema,
> = {
  id: number
  slug: TSlug
  label: string
  description: string
  sections: TSections
  defaultValues: NotificationFormDefaults<TSections>
  formSchema: TFormSchema
  draftFormSchema: TDraftFormSchema
}

// Vale para toda ficha que usa estes nomes, com as regras do cadastro de paciente.
const documentRules = new Map<
  string,
  { label: string; isValid: (digits: string) => boolean }
>([
  ["patient_cpf", { label: "CPF", isValid: isValidCpf }],
  ["sus_card_number", { label: "Cartão SUS", isValid: isValidSusCard }],
])

/** O schema do campo continua decidindo se ele pode ficar em branco. */
function withDocumentRule(field: NotificationFieldDefinition): z.ZodTypeAny {
  const rule = documentRules.get(field.name)

  if (!rule) {
    return field.schema
  }

  // O valor é salvo como foi digitado, então só pode ter dígitos e pontuação.
  const isValidDocument = (value: string) =>
    /^[\d.\-\s]+$/.test(value) && rule.isValid(value.replace(/\D/g, ""))

  return z.unknown().superRefine((value, ctx) => {
    if (isFieldEmpty(value)) {
      field.schema
        .safeParse(value)
        .error?.issues.forEach(({ message }) =>
          ctx.addIssue({ code: "custom", message })
        )
    } else if (!isValidDocument(String(value))) {
      ctx.addIssue({ code: "custom", message: `${rule.label} inválido` })
    }
  })
}

function buildSectionShape<TSections extends readonly NotificationSectionDefinition[]>(
  sections: TSections
) {
  const shape: Record<string, z.ZodTypeAny> = {}

  sections.forEach((section) => {
    section.fields.forEach((field) => {
      shape[field.name] = withDocumentRule(field)
    })
  })

  return shape as unknown as NotificationSectionShape<TSections>
}

export function buildNotificationFormSchema<
  TSections extends readonly NotificationSectionDefinition[],
>(sections: TSections) {
  return z.object(buildSectionShape(sections))
}

export function isFieldEmpty(value: unknown) {
  return (
    value === undefined ||
    value === null ||
    Number.isNaN(value) ||
    String(value).trim() === ""
  )
}

export function isRequiredByCondition(
  field: NotificationFieldDefinition,
  formData: Record<string, unknown>
) {
  return (field.requiredWhen ?? []).some((condition) =>
    [condition, ...(condition.and ?? [])].every(({ field: name, values }) =>
      values.includes(String(formData[name] ?? ""))
    )
  )
}

function addConditionalRules<TSchema extends z.ZodTypeAny>(
  schema: TSchema,
  sections: readonly NotificationSectionDefinition[]
) {
  return sections
    .flatMap((section) => section.fields)
    .filter((field) => field.requiredWhen)
    .reduce(
      (currentSchema, field) =>
        currentSchema.refine(
          (values) => {
            const formData = values as Record<string, unknown>

            return (
              !isRequiredByCondition(field, formData) ||
              !isFieldEmpty(formData[field.name])
            )
          },
          {
            path: [field.name],
            message: "Campo obrigatório",
            // Sem isto, o Zod só avaliaria a regra com todos os outros campos válidos.
            when: () => true,
          }
        ) as TSchema,
      schema
    )
}

export function buildNotificationFormDefaults<
  TSections extends readonly NotificationSectionDefinition[],
>(sections: TSections) {
  const defaults: Record<string, unknown> = {}

  sections.forEach((section) => {
    section.fields.forEach((field) => {
      defaults[field.name] = field.defaultValue
    })
  })

  return defaults as NotificationFormDefaults<TSections>
}

export function defineNotificationType<
  const TSlug extends string,
  const TSections extends readonly NotificationSectionDefinition[],
  TFormSchema extends z.ZodTypeAny = z.ZodObject<
    NotificationSectionShape<TSections>
  >,
  TDraftFormSchema extends z.ZodTypeAny = TFormSchema,
>({
  id,
  slug,
  label,
  description,
  sections,
  buildFormSchema,
  buildDraftFormSchema,
}: {
  id: number
  slug: TSlug
  label: string
  description: string
  sections: TSections
  buildFormSchema?: (
    baseSchema: z.ZodObject<NotificationSectionShape<TSections>>
  ) => TFormSchema
  buildDraftFormSchema?: (
    baseSchema: z.ZodObject<NotificationSectionShape<TSections>>
  ) => TDraftFormSchema
}) {
  const baseSchema = buildNotificationFormSchema(sections)
  const draftFormSchema = buildDraftFormSchema
    ? buildDraftFormSchema(baseSchema)
    : (baseSchema as unknown as TDraftFormSchema)
  const formSchema = buildFormSchema
    ? buildFormSchema(baseSchema)
    : (draftFormSchema as unknown as TFormSchema)

  return {
    id,
    slug,
    label,
    description,
    sections,
    defaultValues: buildNotificationFormDefaults(sections),
    formSchema: addConditionalRules(formSchema, sections),
    draftFormSchema,
  } satisfies NotificationTypeDefinition<
    TSlug,
    TSections,
    TFormSchema,
    TDraftFormSchema
  >
}

export const yesNoUnknownOptions = [
  { label: "Sim", value: "yes" },
  { label: "Não", value: "no" },
  { label: "Ignorado", value: "unknown" },
] satisfies NotificationFieldOption[]

export const yesNoOptions = [
  { label: "Sim", value: "yes" },
  { label: "Não", value: "no" },
] satisfies NotificationFieldOption[];

export const sexOptions = [
  { label: "Feminino", value: "female" },
  { label: "Masculino", value: "male" },
  { label: "Outro", value: "other" },
  { label: "Ignorado", value: "unknown" },
] satisfies NotificationFieldOption[]

export const raceColorOptions = [
  { label: "Branca", value: "white" },
  { label: "Preta", value: "black" },
  { label: "Parda", value: "brown" },
  { label: "Amarela", value: "yellow" },
  { label: "Indígena", value: "indigenous" },
  { label: "Ignorado", value: "unknown" },
] satisfies NotificationFieldOption[]

export const educationLevelOptions = [
  { label: "Sem escolaridade", value: "none" },
  { label: "Fundamental incompleto", value: "elementary_incomplete" },
  { label: "Fundamental completo", value: "elementary_complete" },
  { label: "Médio completo", value: "high_school_complete" },
  { label: "Superior completo", value: "college_complete" },
  { label: "Ignorado", value: "unknown" },
] satisfies NotificationFieldOption[]

export const screeningTestOptions = [
  { label: "Positivo", value: "positive" },
  { label: "Negativo", value: "negative" },
  { label: "Inconclusivo", value: "inconclusive" },
] satisfies NotificationFieldOption[]

export const ministryProtocolOptions = [
  { label: "Confirmado", value: "confirmed" },
  { label: "Em investigação", value: "under_investigation" },
  { label: "Não confirmado", value: "not_confirmed" },
] satisfies NotificationFieldOption[]

export const healthOutcomeOptions = [
  { label: "Estável", value: "stable" },
  { label: "Com complicações", value: "complications" },
  { label: "Óbito", value: "death" },
] satisfies NotificationFieldOption[]

export const accidentTypeOptions = [
  { label: "Serpente", value: "snake" },
  { label: "Aranha", value: "spider" },
  { label: "Escorpião", value: "scorpion" },
  { label: "Lagarta", value: "caterpillar" },
  { label: "Abelha", value: "bee" },
  { label: "Outro", value: "other" },
] satisfies NotificationFieldOption[]

export const caseClassificationOptions = [
  { label: "Leve", value: "mild" },
  { label: "Moderado", value: "moderate" },
  { label: "Grave", value: "severe" },
] satisfies NotificationFieldOption[]

export const finalDiagnosisOptions = [
  { label: "Curado", value: "cured" },
  { label: "Óbito pelo agravo", value: "death_from_event" },
  { label: "Óbito por outra causa", value: "death_other_cause" },
  { label: "Outro desfecho", value: "other" },
] satisfies NotificationFieldOption[]

/// Opções adicionadas para a ficha Anti-rábica

export const woundsOptions = [
  { label: "Único", value: "unique" },
  { label: "Múltiplo", value: "multiple" },
  { label: "Sem ferimento", value: "without_wound" },
  { label: "Ignorado", value: "unknown" },
] satisfies NotificationFieldOption[]

export const animalSpeciesOptions = [
  { value: "canina", label: "Canina" },
  { value: "felina", label: "Felina" },
  { value: "quiroptera", label: "Quiróptera (Morcego)" },
  { value: "primata", label: "Primata (Macaco)" },
  { value: "raposa", label: "Raposa" },
  { value: "herbivoro", label: "Herbívoro doméstico" },
  { value: "outra", label: "Outra" },
]

export const animalConditionOptions = [
  { value: "sadio", label: "Sadio" },
  { value: "suspeito", label: "Suspeito" },
  { value: "raivoso", label: "Raivoso" },
  { value: "morto_desaparecido", label: "Morto/Desaparecido" },
]

///

export const timeUnitOptions = [
  { label: "Hora", value: "hour" },
  { label: "Dia", value: "day" },
  { label: "Mês", value: "month" },
  { label: "Ano", value: "year" },
] satisfies NotificationFieldOption[];

export const labResultOptions = [
  { value: "1", label: "Positivo/reagente" },
  { value: "2", label: "Negativo/não reagente" },
  { value: "3", label: "Inconclusivo" },
  { value: "4", label: "Não realizado" },
  { value: "5", label: "Indeterminado" },
  { value: "6", label: "Detectável" },
  { value: "7", label: "Indetectável" },
  { value: "9", label: "Ignorado" },
] satisfies NotificationFieldOption[];

export const resultOptions = [
  { label: "Reagente", value: "reactive" },
  { label: "Não Reagente", value: "non_reactive" },
  { label: "Inconclusivo", value: "inconclusive" },
  { label: "Não Realizado", value: "not_performed" },
] satisfies NotificationFieldOption[];

export const smokingHabitOptions = [
  { label: "Sim", value: "1" },
  { label: "Não", value: "2" },
  { label: "Ex-fumante", value: "3" },
  { label: "Ignorado", value: "unknown" },
] satisfies NotificationFieldOption[];

export const examResultOptions = [
  { label: "1 - Positivo", value: "1" },
  { label: "2 - Negativo", value: "2" },
  { label: "3 - Inconclusivo", value: "3" },
  { label: "4 - Não realizado", value: "4" },
  { label: "9 - Ignorado", value: "9" },
] satisfies NotificationFieldOption[];

export const ufOptions = [
  { label: "AC", value: "AC" },
  { label: "AL", value: "AL" },
  { label: "AP", value: "AP" },
  { label: "AM", value: "AM" },
  { label: "BA", value: "BA" },
  { label: "CE", value: "CE" },
  { label: "DF", value: "DF" },
  { label: "ES", value: "ES" },
  { label: "GO", value: "GO" },
  { label: "MA", value: "MA" },
  { label: "MT", value: "MT" },
  { label: "MS", value: "MS" },
  { label: "MG", value: "MG" },
  { label: "PA", value: "PA" },
  { label: "PB", value: "PB" },
  { label: "PR", value: "PR" },
  { label: "PE", value: "PE" },
  { label: "PI", value: "PI" },
  { label: "RJ", value: "RJ" },
  { label: "RN", value: "RN" },
  { label: "RS", value: "RS" },
  { label: "RO", value: "RO" },
  { label: "RR", value: "RR" },
  { label: "SC", value: "SC" },
  { label: "SP", value: "SP" },
  { label: "SE", value: "SE" },
  { label: "TO", value: "TO" },
] satisfies NotificationFieldOption[];
