"use client"

import type { Control, FieldPath, FieldValues } from "react-hook-form"

import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"

type InputFieldProps<TFieldValues extends FieldValues> = {
  control: Control<TFieldValues>
  name: FieldPath<TFieldValues>
  label: string
  type?: string
  placeholder?: string
  autoComplete?: string
}

export function InputField<TFieldValues extends FieldValues>({
  control,
  name,
  label,
  type = "text",
  placeholder,
  autoComplete,
}: InputFieldProps<TFieldValues>) {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel className="self-end">{label}</FormLabel>
          <div className="grid min-w-0 gap-2 self-start">
            <FormControl>
              <Input
                type={type}
                placeholder={placeholder}
                autoComplete={autoComplete}
                {...field}
                value={field.value ?? ""}
                onChange={(event) => {
                  field.onChange(
                    type === "number"
                      ? event.currentTarget.value === ""
                        ? undefined
                        : event.currentTarget.valueAsNumber
                      : event.currentTarget.value
                  )
                }}
              />
            </FormControl>
            <FormMessage />
          </div>
        </FormItem>
      )}
    />
  )
}
