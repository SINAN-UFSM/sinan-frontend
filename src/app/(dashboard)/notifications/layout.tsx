import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Notificações | SINAN",
}

export default function NotificationsLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return children
}
