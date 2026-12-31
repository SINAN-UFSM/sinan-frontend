import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Pacientes | SINAN",
}

export default function PatientsLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return children
}
