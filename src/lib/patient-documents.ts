function weightedSum(digits: string, firstWeight: number) {
  return [...digits].reduce(
    (sum, digit, index) => sum + Number(digit) * (firstWeight - index),
    0
  )
}

function getCpfCheckDigit(digits: string) {
  const remainder = weightedSum(digits, digits.length + 1) % 11

  return remainder < 2 ? 0 : 11 - remainder
}

/** Recebe só os dígitos. Mesma regra da API (value object Cpf). */
export function isValidCpf(digits: string) {
  return (
    /^\d{11}$/.test(digits) &&
    !/^(\d)\1+$/.test(digits) &&
    getCpfCheckDigit(digits.slice(0, 9)) === Number(digits[9]) &&
    getCpfCheckDigit(digits.slice(0, 10)) === Number(digits[10])
  )
}

// Cartões definitivos começam com 1 ou 2 e terminam em 000 mais o dígito
// verificador, ou em 0018 quando o dígito seria 10. Os provisórios começam com 7, 8 ou 9.
const susCardFormat = /^(?:[12]\d{10}(?:000\d|0018)|[789]\d{14})$/

/** Recebe só os dígitos. Mesma regra da API (value object SusCard). */
export function isValidSusCard(digits: string) {
  return susCardFormat.test(digits) && weightedSum(digits, 15) % 11 === 0
}
