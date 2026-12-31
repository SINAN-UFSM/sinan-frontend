import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Cronologia do paciente | SINAN",
}

export default function PatientDetailsLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return children
}
