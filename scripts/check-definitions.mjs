// Falha quando o defaultValue de um campo select não está entre as options do campo.
// Use "" para deixar o select sem valor inicial.
// Falha também quando:
// - dois campos do mesmo agravo têm o mesmo name (compartilhariam o valor);
// - o name de um campo não está em snake_case;
// - um requiredWhen aponta para um campo ou uma opção inexistente;
// - o schema recusa uma option do select, ou qualquer número em um campo number.
import { fileURLToPath } from "node:url"

import { createJiti } from "jiti"

const srcDir = fileURLToPath(new URL("../src", import.meta.url))
const jiti = createJiti(import.meta.url, {
  alias: { "@": srcDir },
  fsCache: false,
})

const { notificationTypeDefinitions } = await jiti.import(
  "@/features/notifications/definitions/index.ts"
)

const definitions = Object.values(notificationTypeDefinitions)
const errors = []

for (const definition of definitions) {
  const fieldsByName = new Map(
    definition.sections
      .flatMap((section) => section.fields)
      .map((field) => [field.name, field])
  )

  for (const section of definition.sections) {
    for (const field of section.fields) {
      const fieldPath = `${definition.slug} > ${section.id} > ${field.name}`

      if (fieldsByName.get(field.name) !== field) {
        errors.push(`${fieldPath}: name repetido`)
      }

      if (!/^[a-z][a-z0-9]*(_[a-z0-9]+)*$/.test(field.name)) {
        errors.push(
          `${fieldPath}: name ${JSON.stringify(field.name)} fora de snake_case`
        )
      }

      const rejectedOptions = (field.options ?? []).filter(
        (option) => !field.schema.safeParse(option.value).success
      )

      if (rejectedOptions.length > 0) {
        errors.push(
          `${fieldPath}: o schema recusa as options ` +
            rejectedOptions.map((option) => option.value).join(", ")
        )
      }

      if (field.kind === "number" && !field.schema.safeParse(1).success) {
        errors.push(`${fieldPath}: o schema de um campo number recusa números`)
      }

      const conditions = (field.requiredWhen ?? []).flatMap((condition) => [
        condition,
        ...(condition.and ?? []),
      ])

      for (const condition of conditions) {
        const options = fieldsByName.get(condition.field)?.options ?? []
        const unknownValues = condition.values.filter(
          (value) => !options.some((option) => option.value === value)
        )

        if (options.length === 0 || unknownValues.length > 0) {
          errors.push(
            `${fieldPath}: ` +
              `requiredWhen inválido: ${JSON.stringify(condition)}`
          )
        }
      }

      if (field.kind !== "select" || field.defaultValue === "") {
        continue
      }

      const values = (field.options ?? []).map((option) => option.value)

      if (!values.includes(field.defaultValue)) {
        errors.push(
          `${fieldPath}: ` +
            `defaultValue ${JSON.stringify(field.defaultValue)} ` +
            `não está nas options (${values.join(", ")})`
        )
      }
    }
  }
}

if (errors.length > 0) {
  console.error(`${errors.length} problema(s) nas definições:\n`)
  console.error(errors.join("\n"))
  process.exit(1)
}

console.log(`${definitions.length} definições verificadas.`)
