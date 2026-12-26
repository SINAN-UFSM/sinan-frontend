import { RequirePermission } from "@/components/auth/require-permission"
import { PageTitle } from "@/components/layout/page-title"
import { Card, CardContent } from "@/components/ui/card"

export default function SettingsPage() {
  return (
    <>
      <PageTitle title="Configurações" />
      <RequirePermission
        permission="settings:read"
        message="Somente administradores podem acessar as configurações."
      >
        <Card>
          <CardContent>Configurações iniciais do sistema.</CardContent>
        </Card>
      </RequirePermission>
    </>
  )
}
