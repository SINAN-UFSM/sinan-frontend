const numberFormatter = new Intl.NumberFormat("pt-BR")

/** `1.234,5` */
export function formatNumber(value: number) {
  return numberFormatter.format(value)
}
