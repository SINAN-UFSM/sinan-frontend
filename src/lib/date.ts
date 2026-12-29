/** Formata como `AAAA-MM-DD` no fuso local. `toISOString()` usaria o dia em UTC. */
export function toLocalDateString(date: Date) {
  const year = String(date.getFullYear()).padStart(4, "0")
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")

  return `${year}-${month}-${day}`
}

/** Compara datas `AAAA-MM-DD`. O `<input type="date">` aceita anos com mais de 4 dígitos. */
export function isDateAfter(date: string, reference: string) {
  return date.length === reference.length
    ? date > reference
    : date.length > reference.length
}
