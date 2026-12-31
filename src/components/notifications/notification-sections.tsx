import type { Control } from "react-hook-form"

import { CheckboxField } from "@/components/forms/checkbox-field"
import { DateField } from "@/components/forms/date-field"
import { FieldGrid } from "@/components/forms/field-grid"
import { InputField } from "@/components/forms/input-field"
import { SelectField } from "@/components/forms/select-field"
import { TextareaField } from "@/components/forms/textarea-field"
import {
  getFieldSpanClass,
  getSectionGridClass,
} from "@/features/notifications/section-layout"
import { isFieldRequired } from "@/features/notifications/validation"
import type {
  NotificationFieldDefinition,
  NotificationSectionDefinition,
} from "@/lib/notification-types"
import { ufOptions } from "@/lib/uf-options"
import type { NotificationFormSchema } from "@/schemas/notification.schema"

type NotificationSectionsProps = {
  control: Control<NotificationFormSchema>
  sections: readonly NotificationSectionDefinition[]
  /** Respostas atuais, das quais depende a obrigatoriedade de alguns campos. */
  formData: Record<string, unknown>
}

/** Seções da ficha do agravo escolhido. */
export function NotificationSections({
  control,
  sections,
  formData,
}: NotificationSectionsProps) {
  return sections.map((section) => (
    <section
      key={section.id}
      className="grid gap-4 rounded-2xl border border-border bg-card p-5"
    >
      <div className="grid gap-1">
        <h3 className="text-base font-semibold">{section.title}</h3>
        <p className="text-sm text-muted-foreground">{section.description}</p>
      </div>

      <FieldGrid className={getSectionGridClass(section.columns)}>
        {section.fields.map((field) => (
          <div
            key={field.name}
            className={field.fullWidth ? getFieldSpanClass(section.columns) : ""}
          >
            <SectionField
              control={control}
              field={field}
              isRequired={isFieldRequired(field, formData)}
            />
          </div>
        ))}
      </FieldGrid>
    </section>
  ))
}

type SectionFieldProps = {
  control: Control<NotificationFormSchema>
  field: NotificationFieldDefinition
  isRequired: boolean
}

function SectionField({ control, field, isRequired }: SectionFieldProps) {
  const commonProps = {
    control,
    name: `form_data.${field.name}` as const,
    label: isRequired ? `${field.label} *` : field.label,
  }

  if (field.kind === "select" || isUfTextField(field)) {
    return (
      <SelectField
        {...commonProps}
        placeholder={field.placeholder}
        options={field.options ?? ufOptions}
        clearable={!isRequired}
      />
    )
  }

  switch (field.kind) {
    case "textarea":
      return <TextareaField {...commonProps} placeholder={field.placeholder} />
    case "date":
      return <DateField {...commonProps} />
    case "checkbox":
      return <CheckboxField {...commonProps} />
    default:
      return (
        <InputField
          {...commonProps}
          placeholder={field.placeholder}
          type={field.kind === "number" ? "number" : "text"}
        />
      )
  }
}

function isUfTextField(field: NotificationFieldDefinition) {
  return field.kind === "text" && /\bUF\b/i.test(field.label)
}
