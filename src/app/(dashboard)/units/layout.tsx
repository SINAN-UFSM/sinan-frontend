import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Unidades | SINAN",
}

export default function UnitsLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return children
}
