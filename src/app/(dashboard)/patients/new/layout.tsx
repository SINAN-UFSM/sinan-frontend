import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Novo paciente | SINAN",
}

export default function NewPatientLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return children
}
