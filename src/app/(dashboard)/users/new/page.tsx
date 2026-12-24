"use client"

import { AlertCircle, CheckCircle2 } from "lucide-react"

import { PageTitle } from "@/components/layout/page-title"
import { UserForm } from "@/components/users/user-form"
import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { useAuth } from "@/hooks/use-auth"
import { usePermission } from "@/hooks/use-permission"
import { useCreateUser } from "@/hooks/use-users"
import type { UserSchema } from "@/schemas/user.schema"
import { getApiErrorMessage } from "@/services/api"

export default function NewUserPage() {
  const { isLoading } = useAuth()
  const canManageUsers = usePermission("users:manage")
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

  function renderContent() {
    if (isLoading) {
      return <Skeleton className="h-48 w-full" />
    }

    if (!canManageUsers) {
      return (
        <p className="text-sm text-muted-foreground">
          Somente administradores podem criar usuários.
        </p>
      )
    }

    return (
      <div className="grid gap-4">
        {createUser.isSuccess ? (
          <div
            className="flex items-start gap-3 rounded-xl border border-border bg-muted/50 px-4 py-3 text-sm"
            role="status"
          >
            <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-secondary" />
            <span>Usuário {createUser.data.name} criado com sucesso.</span>
          </div>
        ) : null}
        {createUser.isError ? (
          <div
            className="flex items-start gap-3 rounded-xl border border-destructive/20 bg-danger-soft px-4 py-3 text-sm text-destructive"
            role="alert"
          >
            <AlertCircle className="mt-0.5 size-4 shrink-0" />
            <span>{getApiErrorMessage(createUser.error)}</span>
          </div>
        ) : null}
        <UserForm onSubmit={handleSubmit} isSubmitting={createUser.isPending} />
      </div>
    )
  }

  return (
    <>
      <PageTitle title="Novo usuário" />
      <Card>
        <CardContent>{renderContent()}</CardContent>
      </Card>
    </>
  )
}
