import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Acessar sistema | SINAN",
}

export default function LoginLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return children
}
