import type { Unit } from "@/types/unit"

/** Opções de um seletor de unidade. As inativas ficam de fora. */
export function getActiveUnitOptions(units: Unit[] = []) {
  return units
    .filter((unit) => unit.isActive)
    .map((unit) => ({
      label: `${unit.name} (${unit.city}/${unit.state})`,
      value: unit.id,
    }))
}
