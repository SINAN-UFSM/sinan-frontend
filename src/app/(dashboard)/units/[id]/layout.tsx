import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Detalhe da unidade | SINAN",
}

export default function UnitDetailsLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return children
}
