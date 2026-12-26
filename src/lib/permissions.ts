import type { User, UserRole } from "@/types/user"

export type Permission =
  | "dashboard:read"
  | "notifications:read"
  | "notifications:create"
  | "notifications:update"
  | "patients:read"
  // Cadastro avulso (/patients/new). Quem cria notificações pode cadastrar um
  // paciente novo no próprio formulário, sem esta permissão.
  | "patients:manage"
  | "units:read"
  | "units:manage"
  | "users:manage"
  | "reports:read"
  | "settings:read"

const rolePermissions: Record<UserRole, Permission[]> = {
  admin: [
    "dashboard:read",
    "notifications:read",
    "notifications:create",
    "notifications:update",
    "patients:read",
    "patients:manage",
    "units:read",
    "units:manage",
    "users:manage",
    "reports:read",
    "settings:read",
  ],
  user: [
    "dashboard:read",
    "notifications:read",
    "notifications:create",
    "patients:read",
    "units:read",
  ],
}

export function hasPermission(user: User | null, permission: Permission) {
  if (!user) {
    return false
  }

  return rolePermissions[user.role]?.includes(permission) ?? false
}
