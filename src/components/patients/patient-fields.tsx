import type { Control, FieldPath, FieldValues } from "react-hook-form"

import { DateField } from "@/components/forms/date-field"
import { FieldGrid } from "@/components/forms/field-grid"
import { InputField } from "@/components/forms/input-field"
import { SelectField } from "@/components/forms/select-field"
import {
  educationLevelOptions,
  genderOptions,
  raceColorOptions,
} from "@/lib/patient-options"
import type { PatientSchema } from "@/schemas/patient.schema"

type PatientFieldsProps<TFieldValues extends FieldValues> = {
  control: Control<TFieldValues>
  /** Caminho do paciente no formulário, como "new_patient". */
  parentName?: string
}

/** Campos do cadastro de paciente, usados em `/patients/new` e na notificação. */
export function PatientFields<TFieldValues extends FieldValues>({
  control,
  parentName,
}: PatientFieldsProps<TFieldValues>) {
  const getName = (name: keyof PatientSchema) =>
    (parentName ? `${parentName}.${name}` : name) as FieldPath<TFieldValues>

  return (
    <FieldGrid className="sm:grid-cols-2 xl:grid-cols-3">
      <InputField
        control={control}
        name={getName("name")}
        label="Nome *"
        placeholder="Nome completo"
      />
      <InputField
        control={control}
        name={getName("cpf")}
        label="CPF *"
        placeholder="000.000.000-00"
      />
      <InputField
        control={control}
        name={getName("susCard")}
        label="Cartão SUS *"
        placeholder="000 0000 0000 0000"
      />
      <DateField
        control={control}
        name={getName("birthDate")}
        label="Nascimento *"
      />
      <InputField
        control={control}
        name={getName("birthCity")}
        label="Cidade de nascimento *"
      />
      <InputField
        control={control}
        name={getName("phone")}
        label="Telefone *"
        placeholder="(00) 00000-0000"
      />
      <SelectField
        control={control}
        name={getName("gender")}
        label="Gênero *"
        options={genderOptions}
      />
      <SelectField
        control={control}
        name={getName("raceColor")}
        label="Raça/cor *"
        options={raceColorOptions}
      />
      <SelectField
        control={control}
        name={getName("educationLevel")}
        label="Escolaridade *"
        options={educationLevelOptions}
      />
      <InputField
        control={control}
        name={getName("currentAddress")}
        label="Endereço atual *"
        placeholder="Rua, número, bairro, cidade - UF"
      />
    </FieldGrid>
  )
}
