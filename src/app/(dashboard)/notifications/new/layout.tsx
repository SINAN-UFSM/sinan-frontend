import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Nova notificação | SINAN",
}

export default function NewNotificationLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return children
}
