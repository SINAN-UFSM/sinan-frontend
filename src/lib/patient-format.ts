/** `529.982.247-25`. Com outra quantidade de dígitos, devolve o valor como veio. */
export function formatCpf(value: string) {
  const digits = value.replace(/\D/g, "")

  return digits.length === 11
    ? digits.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4")
    : value
}

/** `(55) 99999-1234` ou `(55) 3220-1234`. Com outra quantidade de dígitos, devolve o valor como veio. */
export function formatPhone(value: string) {
  const digits = value.replace(/\D/g, "")

  return digits.length === 10 || digits.length === 11
    ? digits.replace(/(\d{2})(\d{4,5})(\d{4})/, "($1) $2-$3")
    : value
}
