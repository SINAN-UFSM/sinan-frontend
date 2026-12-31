"use client"

import { CheckCircle2 } from "lucide-react"

import { RequirePermission } from "@/components/auth/require-permission"
import { ErrorAlert } from "@/components/feedback/error-alert"
import { PageTitle } from "@/components/layout/page-title"
import { UserForm } from "@/components/users/user-form"
import { Card, CardContent } from "@/components/ui/card"
import { useCreateUser } from "@/hooks/use-users"
import type { UserSchema } from "@/schemas/user.schema"

export default function NewUserPage() {
  const createUser = useCreateUser()

  async function handleSubmit(values: UserSchema) {
    try {
      await createUser.mutateAsync(values)
      return true
    } catch {
      // A mensagem é exibida a partir de createUser.error.
      return false
    }
  }

  return (
    <>
      <PageTitle title="Novo usuário" />
      <RequirePermission
        permission="users:manage"
        message="Somente administradores podem criar usuários."
      >
        <Card>
          <CardContent className="grid gap-4">
            {createUser.isSuccess ? (
              <div
                className="flex items-start gap-3 rounded-xl border border-border bg-muted/50 px-4 py-3 text-sm"
                role="status"
              >
                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-secondary" />
                <span>Usuário {createUser.data.name} criado com sucesso.</span>
              </div>
            ) : null}
            {createUser.isError ? <ErrorAlert error={createUser.error} /> : null}
            <UserForm
              onSubmit={handleSubmit}
              // Descarta a mensagem do envio anterior.
              onInvalidSubmit={createUser.reset}
              isSubmitting={createUser.isPending}
            />
          </CardContent>
        </Card>
      </RequirePermission>
    </>
  )
}
