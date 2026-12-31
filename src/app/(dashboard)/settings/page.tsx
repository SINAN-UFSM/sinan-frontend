import type { Metadata } from "next"

import { PageTitle } from "@/components/layout/page-title"
import { Card, CardContent } from "@/components/ui/card"

export const metadata: Metadata = {
  title: "Configurações | SINAN",
}

export default function SettingsPage() {
  return (
    <>
      <PageTitle title="Configurações" />
      <Card>
        <CardContent>Configurações iniciais do sistema.</CardContent>
      </Card>
    </>
  )
}
