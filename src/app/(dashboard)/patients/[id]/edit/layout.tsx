import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Editar paciente | SINAN",
}

export default function EditPatientLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return children
}
