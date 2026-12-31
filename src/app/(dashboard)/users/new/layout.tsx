import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Novo usuário | SINAN",
}

export default function NewUserLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return children
}
