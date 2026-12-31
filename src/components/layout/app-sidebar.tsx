"use client"

import Image from "next/image"
import { usePathname } from "next/navigation"
import {
  Bell,
  Building2,
  FileText,
  LayoutDashboard,
  Settings,
  UserPlus,
  Users,
  type LucideIcon,
} from "lucide-react"

import { GuardedLink } from "@/components/layout/guarded-link"
import { useAuth } from "@/hooks/use-auth"
import { ROUTES } from "@/lib/constants"
import { hasPermission, type Permission } from "@/lib/permissions"
import { cn } from "@/lib/utils"

type DashboardNavItem = {
  label: string
  href: string
  icon: LucideIcon
  permission?: Permission
}

const dashboardNavItems: DashboardNavItem[] = [
  {
    label: "Dashboard",
    href: ROUTES.dashboard,
    icon: LayoutDashboard,
  },
  {
    label: "Notificações",
    href: ROUTES.notifications,
    icon: Bell,
  },
  {
    label: "Pacientes",
    href: ROUTES.patients,
    icon: Users,
  },
  {
    label: "Unidades",
    href: ROUTES.units,
    icon: Building2,
  },
  {
    label: "Novo usuário",
    href: `${ROUTES.users}/new`,
    icon: UserPlus,
    permission: "users:manage",
  },
  {
    label: "Relatórios",
    href: ROUTES.reports,
    icon: FileText,
  },
  {
    label: "Configurações",
    href: ROUTES.settings,
    icon: Settings,
  },
]

type NavLinksProps = {
  linkClassName?: string
  onLinkClick?: () => void
}

/** Itens do menu que a pessoa pode acessar. */
export function NavLinks({ linkClassName, onLinkClick }: NavLinksProps) {
  const pathname = usePathname()
  const { user } = useAuth()
  const navItems = dashboardNavItems.filter(
    (item) => !item.permission || hasPermission(user, item.permission)
  )

  return (
    <nav className="grid gap-1 p-3">
      {navItems.map((item) => {
        const isActive =
          pathname === item.href || pathname.startsWith(`${item.href}/`)
        const Icon = item.icon

        return (
          <GuardedLink
            key={item.href}
            href={item.href}
            className={cn(
              "flex h-9 items-center gap-2 rounded-lg px-3 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
              isActive && "bg-muted font-medium text-foreground",
              linkClassName
            )}
            onClick={onLinkClick}
          >
            <Icon className="size-4" />
            {item.label}
          </GuardedLink>
        )
      })}
    </nav>
  )
}

export function AppSidebar() {
  return (
    <aside className="hidden min-h-screen w-64 border-r bg-background lg:block">
      <div className="flex h-16 items-center border-b px-5">
        <Image
          src="/SINAN.png"
          alt="SINAN"
          width={1758}
          height={498}
          className="h-12 w-auto object-contain"
          priority
        />
      </div>
      <NavLinks />
    </aside>
  )
}
