// Falha quando o defaultValue de um campo select não está entre as options do campo.
// Use "" para deixar o select sem valor inicial e obrigar o preenchimento.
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
  for (const section of definition.sections) {
    for (const field of section.fields) {
      if (field.kind !== "select" || field.defaultValue === "") {
        continue
      }

      const values = (field.options ?? []).map((option) => option.value)

      if (!values.includes(field.defaultValue)) {
        errors.push(
          `${definition.slug} > ${section.id} > ${field.name}: ` +
            `defaultValue ${JSON.stringify(field.defaultValue)} ` +
            `não está nas options (${values.join(", ")})`
        )
      }
    }
  }
}

if (errors.length > 0) {
  console.error(`${errors.length} select(s) com defaultValue inválido:\n`)
  console.error(errors.join("\n"))
  process.exit(1)
}

console.log(`${definitions.length} definições verificadas.`)
