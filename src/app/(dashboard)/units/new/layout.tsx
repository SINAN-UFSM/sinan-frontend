import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Nova unidade | SINAN",
}

export default function NewUnitLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return children
}
