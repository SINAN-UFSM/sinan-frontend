"use client"

import { useRouter } from "next/navigation"

import { PageTitle } from "@/components/layout/page-title"
import { NotificationForm } from "@/components/notifications/notification-form"
import { Card, CardContent } from "@/components/ui/card"
import { ROUTES } from "@/lib/constants"
import { useCreateNotification } from "@/hooks/use-notifications"
import type { NotificationSchema } from "@/schemas/notification.schema"

export default function NewNotificationPage() {
  const router = useRouter()
  const createNotification = useCreateNotification()

  async function handleSubmit(values: NotificationSchema) {
    await createNotification.mutateAsync(values, {
      // Só roda com a página aberta: quem saiu durante o envio não é redirecionado.
      // `replace` ocupa a entrada criada pelo aviso de alterações não salvas.
      onSuccess: () => router.replace(ROUTES.notifications),
    })
  }

  return (
    <>
      <PageTitle
        title="Nova notificação"
        description="Escolha o formulário epidemiológico e preencha os blocos dinâmicos do agravo."
      />
      <Card>
        <CardContent>
          <NotificationForm
            onSubmit={handleSubmit}
            isSubmitting={createNotification.isPending}
          />
        </CardContent>
      </Card>
    </>
  )
}
