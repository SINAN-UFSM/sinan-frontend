"use client"

import type { Control, FieldPath, FieldValues } from "react-hook-form"

import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"

type CheckboxFieldProps<TFieldValues extends FieldValues> = {
  control: Control<TFieldValues>
  name: FieldPath<TFieldValues>
  label: string
}

export function CheckboxField<TFieldValues extends FieldValues>({
  control,
  name,
  label,
}: CheckboxFieldProps<TFieldValues>) {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem className="flex min-h-8 items-center gap-3 rounded-lg border border-border px-3 py-2">
          <FormControl>
            <input
              className="size-4 rounded border-border accent-brand"
              type="checkbox"
              checked={!!field.value}
              onChange={(event) => field.onChange(event.target.checked)}
            />
          </FormControl>
          <FormLabel className="text-sm font-normal">{label}</FormLabel>
          <FormMessage />
        </FormItem>
      )}
    />
  )
}
