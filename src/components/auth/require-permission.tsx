"use client"

import type { ReactNode } from "react"

import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { useAuth } from "@/hooks/use-auth"
import { hasPermission, type Permission } from "@/lib/permissions"

type RequirePermissionProps = {
  permission: Permission
  /** Aviso exibido a quem não tem a permissão. */
  message: string
  children: ReactNode
}

/**
 * Exibe o conteúdo só para quem tem a permissão. Sem ela, `children` não é
 * montado: consultas à API feitas dentro dele não chegam a rodar.
 */
export function RequirePermission({
  permission,
  message,
  children,
}: RequirePermissionProps) {
  const { user, isLoading } = useAuth()

  if (!isLoading && hasPermission(user, permission)) {
    return children
  }

  return (
    <Card>
      <CardContent>
        {isLoading ? (
          <Skeleton className="h-48 w-full" />
        ) : (
          <p className="text-sm text-muted-foreground">{message}</p>
        )}
      </CardContent>
    </Card>
  )
}
