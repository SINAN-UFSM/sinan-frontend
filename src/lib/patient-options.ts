import {
  educationLevels,
  genders,
  raceColors,
  type EducationLevel,
  type Gender,
  type RaceColor,
} from "@/types/patient"

export const genderLabels: Record<Gender, string> = {
  FEMALE: "Feminino",
  MALE: "Masculino",
  OTHER: "Outro",
}

export const raceColorLabels: Record<RaceColor, string> = {
  WHITE: "Branca",
  BLACK: "Preta",
  MIXED: "Parda",
  ASIAN: "Amarela",
  INDIGENOUS: "Indígena",
  IGNORED: "Ignorado",
}

export const educationLevelLabels: Record<EducationLevel, string> = {
  ILLITERATE: "Analfabeto",
  INCOMPLETE_PRIMARY: "Fundamental incompleto",
  COMPLETE_PRIMARY: "Fundamental completo",
  INCOMPLETE_SECONDARY: "Médio incompleto",
  COMPLETE_SECONDARY: "Médio completo",
  INCOMPLETE_HIGHER_EDUCATION: "Superior incompleto",
  COMPLETE_HIGHER_EDUCATION: "Superior completo",
  NOT_APPLICABLE: "Não se aplica",
  IGNORED: "Ignorado",
}

export const genderOptions = genders.map((value) => ({
  value,
  label: genderLabels[value],
}))

export const raceColorOptions = raceColors.map((value) => ({
  value,
  label: raceColorLabels[value],
}))

export const educationLevelOptions = educationLevels.map((value) => ({
  value,
  label: educationLevelLabels[value],
}))
