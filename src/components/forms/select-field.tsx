"use client"

import type { Control, FieldPath, FieldValues } from "react-hook-form"

import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

// O Radix não aceita um item com valor vazio.
const CLEAR_VALUE = "__clear__"

type SelectFieldProps<TFieldValues extends FieldValues> = {
  control: Control<TFieldValues>
  name: FieldPath<TFieldValues>
  label: string
  placeholder?: string
  description?: string
  disabled?: boolean
  /** Com uma resposta escolhida, oferece um item que deixa o campo em branco. */
  clearable?: boolean
  options: ReadonlyArray<{
    label: string
    value: string
  }>
  parseValue?: (value: string) => unknown
  onValueChange?: (value: string) => void
}

export function SelectField<TFieldValues extends FieldValues>({
  control,
  name,
  label,
  placeholder = "Selecione",
  description,
  disabled,
  clearable,
  options,
  parseValue,
  onValueChange,
}: SelectFieldProps<TFieldValues>) {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel className="self-end">{label}</FormLabel>
          <div className="grid min-w-0 gap-2 self-start">
            <Select
              onValueChange={(selected) => {
                const value = selected === CLEAR_VALUE ? "" : selected

                field.onChange(parseValue ? parseValue(value) : value)
                onValueChange?.(value)
              }}
              value={field.value ? String(field.value) : ""}
              disabled={disabled}
            >
              <FormControl>
                <SelectTrigger className="w-full min-w-0 text-left whitespace-normal data-[size=default]:h-auto data-[size=default]:min-h-8 data-[size=default]:py-1 *:data-[slot=select-value]:line-clamp-none">
                  <SelectValue placeholder={placeholder} />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                {clearable && field.value ? (
                  <SelectItem
                    value={CLEAR_VALUE}
                    // Fora da busca por digitação: "L" não pode apagar a resposta.
                    textValue={CLEAR_VALUE}
                    className="text-muted-foreground"
                  >
                    Limpar resposta
                  </SelectItem>
                ) : null}
                {options.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {description ? <FormDescription>{description}</FormDescription> : null}
            <FormMessage />
          </div>
        </FormItem>
      )}
    />
  )
}
