import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Detalhe da notificação | SINAN",
}

export default function NotificationDetailsLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return children
}
