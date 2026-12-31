import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Editar unidade | SINAN",
}

export default function EditUnitLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return children
}
