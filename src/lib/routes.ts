import { ROUTES } from "@/lib/constants"

export const REDIRECT_PARAM = "redirect"

const protectedRoutes = [
  ROUTES.dashboard,
  ROUTES.notifications,
  ROUTES.patients,
  ROUTES.units,
  ROUTES.users,
  ROUTES.reports,
  ROUTES.settings,
]

export function isProtectedRoute(pathname: string) {
  return protectedRoutes.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  )
}

export function getLoginPath(from: string) {
  return `${ROUTES.login}?${new URLSearchParams({ [REDIRECT_PARAM]: from })}`
}

/**
 * Rota para onde ir após o login. O parâmetro vem da URL e pode ser forjado,
 * então só são aceitas rotas protegidas do próprio sistema.
 */
export function getPostLoginPath(search: string) {
  const redirect = new URLSearchParams(search).get(REDIRECT_PARAM)

  if (!redirect?.startsWith("/")) {
    return ROUTES.dashboard
  }

  try {
    // Normaliza "..", "\" e "//" antes de comparar com as rotas permitidas.
    const { origin, pathname } = new URL(redirect, window.location.origin)

    return origin === window.location.origin && isProtectedRoute(pathname)
      ? pathname
      : ROUTES.dashboard
  } catch {
    return ROUTES.dashboard
  }
}
